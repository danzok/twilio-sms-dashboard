import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { approvedUser } from '@/db/schema/approved-users';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// Install nanoid for generating IDs
async function generateId() {
  const { nanoid } = await import('nanoid');
  return nanoid();
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const adminUser = await db.select()
      .from(approvedUser)
      .where(eq(approvedUser.email, session.user.email))
      .limit(1);

    if (adminUser.length === 0 || adminUser[0].role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const users = await db.select()
      .from(approvedUser)
      .orderBy(approvedUser.createdAt);

    return NextResponse.json({ users });

  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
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

    // Check if user is admin
    const adminUser = await db.select()
      .from(approvedUser)
      .where(eq(approvedUser.email, session.user.email))
      .limit(1);

    if (adminUser.length === 0 || adminUser[0].role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { email, name, role = 'user' } = await request.json();

    if (!email || !name) {
      return NextResponse.json(
        { error: 'Email and name are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.select()
      .from(approvedUser)
      .where(eq(approvedUser.email, email.toLowerCase()))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    const newUser = await db.insert(approvedUser)
      .values({
        id: await generateId(),
        email: email.toLowerCase(),
        name,
        role,
        isActive: true,
      })
      .returning();

    return NextResponse.json({
      success: true,
      user: newUser[0],
      message: 'User approved successfully'
    });

  } catch (error) {
    console.error('Add user error:', error);
    return NextResponse.json(
      { error: 'Failed to add user' },
      { status: 500 }
    );
  }
}