import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { campaign, campaignMessage, customer } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { smsService } from '@/lib/sms';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    // Get campaign details
    const campaignRecord = await db.select()
      .from(campaign)
      .where(eq(campaign.id, id))
      .limit(1);

    if (campaignRecord.length === 0) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const campaignData = campaignRecord[0];

    // Get campaign messages with customer details
    const messages = await db.select({
      id: campaignMessage.id,
      customerId: campaignMessage.customerId,
      phoneNumber: campaignMessage.phoneNumber,
      message: campaignMessage.message,
      status: campaignMessage.status,
      twilioSid: campaignMessage.twilioSid,
      errorMessage: campaignMessage.errorMessage,
      sentAt: campaignMessage.sentAt,
      deliveredAt: campaignMessage.deliveredAt,
      createdAt: campaignMessage.createdAt,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerState: customer.state,
    })
      .from(campaignMessage)
      .leftJoin(customer, eq(campaignMessage.customerId, customer.id))
      .where(eq(campaignMessage.campaignId, id))
      .orderBy(campaignMessage.createdAt);

    return NextResponse.json({
      campaign: campaignData,
      messages,
    });

  } catch (error) {
    console.error('Get campaign error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch campaign' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const { testMode } = await request.json();

    // Get campaign details
    const campaignRecord = await db.select()
      .from(campaign)
      .where(eq(campaign.id, id))
      .limit(1);

    if (campaignRecord.length === 0) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const campaignData = campaignRecord[0];

    if (campaignData.status !== 'draft') {
      return NextResponse.json(
        { error: 'Campaign has already been sent' },
        { status: 400 }
      );
    }

    // Validate Twilio configuration
    const isConfigValid = await smsService.validateConfiguration();
    if (!isConfigValid) {
      return NextResponse.json(
        { error: 'Twilio is not properly configured. Cannot send campaign.' },
        { status: 500 }
      );
    }

    // Get pending messages for this campaign
    const pendingMessages = await db.select({ customerId: campaignMessage.customerId })
      .from(campaignMessage)
      .where(and(
        eq(campaignMessage.campaignId, id),
        eq(campaignMessage.status, 'pending')
      ));

    if (pendingMessages.length === 0) {
      return NextResponse.json(
        { error: 'No pending messages found for this campaign' },
        { status: 400 }
      );
    }

    const customerIds = pendingMessages.map(m => m.customerId);

    // Update campaign status to sending
    await db.update(campaign)
      .set({
        status: 'sending',
        sentAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(campaign.id, id));

    try {
      // Send campaign
      const result = await smsService.sendBulkSMS(customerIds, campaignData.message, {
        testMode: !!testMode
      });

      // Update campaign with results
      const finalStatus = result.totalFailed === 0 ? 'completed' : 'completed';
      await db.update(campaign)
        .set({
          sentCount: result.totalSent,
          failedCount: result.totalFailed,
          status: finalStatus,
          completedAt: new Date(),
          results: JSON.stringify(result),
          updatedAt: new Date(),
        })
        .where(eq(campaign.id, id));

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
            .where(and(
              eq(campaignMessage.customerId, messageResult.customerId),
              eq(campaignMessage.campaignId, id)
            ));
        } else if (messageResult.customerId) {
          await db.update(campaignMessage)
            .set({
              status: 'failed',
              errorMessage: messageResult.error,
              updatedAt: new Date(),
            })
            .where(and(
              eq(campaignMessage.customerId, messageResult.customerId),
              eq(campaignMessage.campaignId, id)
            ));
        }
      }

      return NextResponse.json({
        success: true,
        results: result,
        message: testMode
          ? `Test campaign completed with ${result.totalSent} recipients`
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
        .where(eq(campaign.id, id));

      console.error('Campaign sending error:', error);
      return NextResponse.json(
        { error: 'Failed to send campaign. Please check your Twilio configuration.' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Send campaign error:', error);
    return NextResponse.json(
      { error: 'Failed to send campaign' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    // Check if campaign exists and can be deleted
    const campaignRecord = await db.select()
      .from(campaign)
      .where(eq(campaign.id, id))
      .limit(1);

    if (campaignRecord.length === 0) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const campaignData = campaignRecord[0];

    if (campaignData.status === 'sending') {
      return NextResponse.json(
        { error: 'Cannot delete a campaign that is currently sending' },
        { status: 400 }
      );
    }

    // Delete campaign and related messages (cascade delete will handle messages)
    await db.delete(campaign).where(eq(campaign.id, id));

    return NextResponse.json({
      success: true,
      message: 'Campaign deleted successfully'
    });

  } catch (error) {
    console.error('Delete campaign error:', error);
    return NextResponse.json(
      { error: 'Failed to delete campaign' },
      { status: 500 }
    );
  }
}