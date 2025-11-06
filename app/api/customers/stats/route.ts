import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { customer } from '@/db/schema/customers';
import { count, eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get total customers count
    const totalCustomers = await db.select({ count: count() }).from(customer);

    // Get customers by state
    const stateStats = await db
      .select({
        state: customer.state,
        count: count(),
      })
      .from(customer)
      .groupBy(customer.state)
      .orderBy(customer.state);

    // Get recently contacted (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentlyContacted = await db
      .select({ count: count() })
      .from(customer)
      .where(
        customer.lastContacted !== null
      );

    return NextResponse.json({
      totalCustomers: totalCustomers[0].count,
      stateStats,
      recentlyContacted: recentlyContacted[0].count,
    });

  } catch (error) {
    console.error('Get customer stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customer statistics' },
      { status: 500 }
    );
  }
}