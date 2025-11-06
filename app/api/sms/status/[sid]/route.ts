import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { smsService } from '@/lib/sms';

export async function GET(
  request: NextRequest,
  { params }: { params: { sid: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { sid } = params;

    const status = await smsService.getMessageStatus(sid);

    return NextResponse.json({
      success: true,
      status,
    });

  } catch (error) {
    console.error('Get message status error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch message status' },
      { status: 500 }
    );
  }
}