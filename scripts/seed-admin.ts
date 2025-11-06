import 'dotenv/config';
import { db } from '../db';
import { approvedUser } from '../db/schema/approved-users';
import { nanoid } from 'nanoid';
import { eq } from 'drizzle-orm';

async function seedAdmin() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminName = process.env.ADMIN_NAME || 'Admin User';

    console.log('Seeding admin user...');
    console.log(`Email: ${adminEmail}`);
    console.log(`Name: ${adminName}`);

    // Check if admin already exists
    const existingAdmin = await db.select()
      .from(approvedUser)
      .where(eq(approvedUser.email, adminEmail))
      .limit(1);

    if (existingAdmin.length > 0) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user
    const admin = await db.insert(approvedUser)
      .values({
        id: nanoid(),
        email: adminEmail,
        name: adminName,
        role: 'admin',
        isActive: true,
      })
      .returning();

    console.log('Admin user created successfully:', admin[0]);
  } catch (error) {
    console.error('Error seeding admin:', error);
  }
}

// Run the seed function
seedAdmin();