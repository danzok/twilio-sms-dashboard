import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { campaign, campaignMessage, customer } from '@/db/schema';
import { eq, inArray, desc } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { smsService } from '@/lib/sms';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const offset = (page - 1) * limit;

    // Build query conditions
    const conditions = [];
    if (status) {
      conditions.push(eq(campaign.status, status));
    }

    let query = db.select({
      id: campaign.id,
      name: campaign.name,
      message: campaign.message,
      targetStates: campaign.targetStates,
      totalRecipients: campaign.totalRecipients,
      sentCount: campaign.sentCount,
      failedCount: campaign.failedCount,
      status: campaign.status,
      scheduledAt: campaign.scheduledAt,
      sentAt: campaign.sentAt,
      completedAt: campaign.completedAt,
      createdBy: campaign.createdBy,
      createdAt: campaign.createdAt,
      updatedAt: campaign.updatedAt,
    }).from(campaign);

    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(...conditions);
    }

    const campaigns = await query
      .orderBy(desc(campaign.createdAt))
      .limit(limit)
      .offset(offset);

    // Get total count
    let countQuery = db.select({ count: campaign.id }).from(campaign);
    if (conditions.length > 0) {
      // @ts-ignore
      countQuery = countQuery.where(...conditions);
    }
    const totalCount = await countQuery;

    return NextResponse.json({
      campaigns,
      pagination: {
        page,
        limit,
        total: totalCount.length,
        pages: Math.ceil(totalCount.length / limit)
      }
    });

  } catch (error) {
    console.error('Get campaigns error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaigns' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, message, targetStates, sendNow, scheduledAt, testMode } = await request.json();

    if (!name || !message || !targetStates || !Array.isArray(targetStates) || targetStates.length === 0) {
      return NextResponse.json(
        { error: 'Name, message, and target states are required' },
        { status: 400 }
      );
    }

    // Validate Twilio configuration if sending now
    if (sendNow) {
      const isConfigValid = await smsService.validateConfiguration();
      if (!isConfigValid) {
        return NextResponse.json(
          { error: 'Twilio is not properly configured. Cannot send campaign.' },
          { status: 500 }
        );
      }
    }

    // Get customers in target states
    const targetCustomers = await db.select({ id: customer.id })
      .from(customer)
      .where(inArray(customer.state, targetStates));

    if (targetCustomers.length === 0) {
      return NextResponse.json(
        { error: 'No customers found in the selected states' },
        { status: 400 }
      );
    }

    const customerIds = targetCustomers.map(c => c.id);

    // Create campaign
    const newCampaign = await db.insert(campaign)
      .values({
        id: nanoid(),
        name,
        message,
        targetStates: JSON.stringify(targetStates),
        totalRecipients: customerIds.length,
        sentCount: 0,
        failedCount: 0,
        status: sendNow ? 'sending' : 'draft',
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        sentAt: sendNow ? new Date() : null,
        createdBy: session.user.email,
      })
      .returning();

    const campaignData = newCampaign[0];

    // Create campaign messages
    const campaignMessages = customerIds.map(customerId => ({
      id: nanoid(),
      campaignId: campaignData.id,
      customerId,
      phoneNumber: '', // Will be filled when sending
      message, // Will be personalized when sending
      status: 'pending',
    }));

    await db.insert(campaignMessage).values(campaignMessages);

    // Send campaign if requested
    if (sendNow) {
      try {
        const result = await smsService.sendBulkSMS(customerIds, message, { testMode: !!testMode });

        // Update campaign with results
        await db.update(campaign)
          .set({
            sentCount: result.totalSent,
            failedCount: result.totalFailed,
            status: result.totalFailed === 0 ? 'completed' : 'completed', // Mark as completed even with some failures
            completedAt: new Date(),
            results: JSON.stringify(result),
            updatedAt: new Date(),
          })
          .where(eq(campaign.id, campaignData.id));

        // Update individual message statuses
        for (const messageResult of result.results) {
          if (messageResult.customerId && messageResult.success) {
            await db.update(campaignMessage)
              .set({
                status: 'sent',
                sentAt: new Date(),
                twilioSid: messageResult.sid,
                updatedAt: new Date(),
              })
              .where(eq(campaignMessage.customerId, messageResult.customerId))
              .where(eq(campaignMessage.campaignId, campaignData.id));
          } else if (messageResult.customerId) {
            await db.update(campaignMessage)
              .set({
                status: 'failed',
                errorMessage: messageResult.error,
                updatedAt: new Date(),
              })
              .where(eq(campaignMessage.customerId, messageResult.customerId))
              .where(eq(campaignMessage.campaignId, campaignData.id));
          }
        }

        return NextResponse.json({
          success: true,
          campaign: campaignData,
          results: result,
          message: testMode
            ? `Test campaign created with ${result.totalSent} recipients`
            : `Campaign sent successfully. ${result.totalSent} sent, ${result.totalFailed} failed.`
        });

      } catch (error) {
        // Mark campaign as failed
        await db.update(campaign)
          .set({
            status: 'failed',
            completedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(campaign.id, campaignData.id));

        console.error('Campaign sending error:', error);
        return NextResponse.json(
          { error: 'Failed to send campaign. Please check your Twilio configuration.' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      campaign: campaignData,
      message: 'Campaign created successfully'
    });

  } catch (error) {
    console.error('Create campaign error:', error);
    return NextResponse.json(
      { error: 'Failed to create campaign' },
      { status: 500 }
    );
  }
}