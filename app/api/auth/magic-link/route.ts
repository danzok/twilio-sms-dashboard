import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { approvedUser } from '@/db/schema/approved-users';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Check if user is approved
    const approvedUserRecord = await db.select()
      .from(approvedUser)
      .where(eq(approvedUser.email, email.toLowerCase()))
      .limit(1);

    if (approvedUserRecord.length === 0) {
      return NextResponse.json(
        { error: 'Your email is not approved for access. Please contact the administrator.' },
        { status: 403 }
      );
    }

    if (!approvedUserRecord[0].isActive) {
      return NextResponse.json(
        { error: 'Your account has been deactivated. Please contact the administrator.' },
        { status: 403 }
      );
    }

    // Generate magic link through Better Auth
    const result = await auth.api.signInEmail({
      body: { email },
    });

    return NextResponse.json({
      success: true,
      message: 'Magic link sent to your email'
    });

  } catch (error) {
    console.error('Magic link error:', error);
    return NextResponse.json(
      { error: 'Failed to send magic link' },
      { status: 500 }
    );
  }
}