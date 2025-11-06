import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { smsService } from '@/lib/sms';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { phoneNumber, message } = await request.json();

    if (!phoneNumber || !message) {
      return NextResponse.json(
        { error: 'Phone number and message are required' },
        { status: 400 }
      );
    }

    // Validate Twilio configuration
    const isConfigValid = await smsService.validateConfiguration();
    if (!isConfigValid) {
      return NextResponse.json(
        { error: 'Twilio configuration is invalid. Check your environment variables.' },
        { status: 500 }
      );
    }

    const result = await smsService.sendTestSMS(phoneNumber, message);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Test SMS sent successfully',
        sid: result.sid,
      });
    } else {
      return NextResponse.json(
        { error: result.error || 'Failed to send test SMS' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Test SMS error:', error);
    return NextResponse.json(
      { error: 'Failed to send test SMS' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check Twilio configuration
    const isConfigValid = await smsService.validateConfiguration();

    return NextResponse.json({
      configured: isConfigValid,
      hasCredentials: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER),
      message: isConfigValid
        ? 'Twilio is properly configured'
        : 'Twilio configuration is invalid or missing'
    });

  } catch (error) {
    console.error('SMS config check error:', error);
    return NextResponse.json(
      { error: 'Failed to check SMS configuration' },
      { status: 500 }
    );
  }
}