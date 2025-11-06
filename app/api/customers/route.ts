import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { customer } from '@/db/schema/customers';
import { eq, like, desc } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

interface CustomerRow {
  name?: string;
  email?: string;
  phone: string;
  state?: string;
  tags?: string;
  last_contacted?: string;
}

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
    const search = searchParams.get('search') || '';
    const state = searchParams.get('state');
    const offset = (page - 1) * limit;

    // Build query conditions
    const conditions = [];
    if (search) {
      conditions.push(
        like(customer.name, `%${search}%`)
      );
    }
    if (state) {
      conditions.push(eq(customer.state, state));
    }

    let query = db.select().from(customer);

    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(...conditions);
    }

    const customers = await query
      .orderBy(desc(customer.createdAt))
      .limit(limit)
      .offset(offset);

    // Get total count
    let countQuery = db.select({ count: customer.id }).from(customer);
    if (conditions.length > 0) {
      // @ts-ignore
      countQuery = countQuery.where(...conditions);
    }
    const totalCount = await countQuery;

    return NextResponse.json({
      customers,
      pagination: {
        page,
        limit,
        total: totalCount.length,
        pages: Math.ceil(totalCount.length / limit)
      }
    });

  } catch (error) {
    console.error('Get customers error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customers' },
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

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let data: CustomerRow[] = [];

    if (file.name.endsWith('.csv')) {
      // Parse CSV
      const result = Papa.parse(buffer.toString('utf-8'), {
        header: true,
        skipEmptyLines: true,
      });
      data = result.data as CustomerRow[];
    } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      // Parse Excel
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      data = XLSX.utils.sheet_to_json(worksheet) as CustomerRow[];
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload CSV or Excel file.' },
        { status: 400 }
      );
    }

    // Validate and process data
    const processedCustomers = [];
    const errors = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];

      try {
        // Validate required fields
        if (!row.phone) {
          errors.push(`Row ${i + 1}: Phone number is required`);
          continue;
        }

        // Normalize phone number (basic validation)
        const normalizedPhone = row.phone.replace(/\D/g, '');
        if (normalizedPhone.length < 10) {
          errors.push(`Row ${i + 1}: Invalid phone number format`);
          continue;
        }

        // Validate state (basic US state validation)
        const validStates = [
          'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
          'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
          'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
          'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
          'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
        ];

        const stateCode = row.state?.toUpperCase().trim();
        if (!stateCode || !validStates.includes(stateCode)) {
          errors.push(`Row ${i + 1}: Invalid or missing US state code`);
          continue;
        }

        const processedCustomer = {
          id: nanoid(),
          name: row.name?.trim() || 'Unknown',
          email: row.email?.trim() || null,
          phone: normalizedPhone,
          state: stateCode,
          tags: row.tags ? JSON.stringify(row.tags.split(',').map(t => t.trim())) : null,
          lastContacted: row.last_contacted ? new Date(row.last_contacted) : null,
        };

        processedCustomers.push(processedCustomer);

      } catch (error) {
        errors.push(`Row ${i + 1}: Processing error - ${error}`);
      }
    }

    if (processedCustomers.length === 0) {
      return NextResponse.json(
        { error: 'No valid customer data found', details: errors },
        { status: 400 }
      );
    }

    // Insert customers in batches (upsert by phone)
    const insertedCustomers = [];
    for (const customerData of processedCustomers) {
      try {
        // Check if customer already exists
        const existing = await db.select()
          .from(customer)
          .where(eq(customer.phone, customerData.phone))
          .limit(1);

        if (existing.length > 0) {
          // Update existing customer
          const updated = await db.update(customer)
            .set({
              ...customerData,
              updatedAt: new Date(),
            })
            .where(eq(customer.phone, customerData.phone))
            .returning();
          insertedCustomers.push(updated[0]);
        } else {
          // Insert new customer
          const inserted = await db.insert(customer)
            .values(customerData)
            .returning();
          insertedCustomers.push(inserted[0]);
        }
      } catch (error) {
        errors.push(`Failed to process customer with phone ${customerData.phone}: ${error}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${insertedCustomers.length} customers`,
      inserted: insertedCustomers.length,
      updated: insertedCustomers.filter(c => c.createdAt < c.updatedAt).length,
      errors: errors,
      totalProcessed: data.length
    });

  } catch (error) {
    console.error('Upload customers error:', error);
    return NextResponse.json(
      { error: 'Failed to process customer upload' },
      { status: 500 }
    );
  }
}