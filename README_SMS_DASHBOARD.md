# SMS Marketing Dashboard

A secure web-based dashboard for SMS marketing using Twilio. Features email-based admin approval, customer data management, and state-based SMS campaigns.

## Features

### 🔐 Authentication
- **Email-only login** with magic links (no passwords)
- **Admin approval required** for user access
- **Better Auth** integration for secure sessions
- **JWT tokens** with time-limited magic links

### 👥 Customer Management
- **CSV/Excel upload** with automatic phone validation
- **US state grouping** for targeted campaigns
- **Phone number** as unique identifier
- **Customer data**: name, email, phone, state, tags, last contacted
- **Search and pagination** functionality

### 📱 SMS Campaigns
- **State-based targeting** with multi-select
- **Message personalization** with {name}, {email}, {state} variables
- **Campaign scheduling** and immediate sending
- **Real-time status tracking** and delivery monitoring
- **Test SMS functionality** for validation
- **Campaign history** with detailed results

### 🛡️ Admin Controls
- **User management** with role-based access
- **Approve/remove users** via admin panel
- **View campaign logs** and statistics
- **System monitoring** and configuration

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript
- **Backend**: Node.js with Express API routes
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Better Auth with magic links
- **SMS**: Twilio Node.js SDK
- **Email**: Nodemailer for magic links
- **UI**: Tailwind CSS with shadcn/ui components
- **File Processing**: PapaParse (CSV) and XLSX (Excel)

## Setup Instructions

### 1. Environment Setup

1. **Clone and install dependencies**:
   ```bash
   git clone <repository-url>
   cd sms-dashboard
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

3. **Configure the following in your `.env` file**:

   ```env
   # Database
   DATABASE_URL=postgresql://postgres:postgres@localhost:5433/postgres

   # Authentication
   BETTER_AUTH_SECRET=your_long_random_secret_key_here
   BETTER_AUTH_URL=http://localhost:3000
   NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000

   # Email Configuration (for magic links)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password  # Use app password for Gmail
   SMTP_FROM=your_email@gmail.com

   # Twilio Configuration
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_phone_number

   # Admin Configuration
   ADMIN_EMAIL=admin@example.com
   ADMIN_NAME=Admin User
   ```

### 2. Database Setup

1. **Start PostgreSQL** (if using Docker):
   ```bash
   npm run db:up
   ```

2. **Run database migrations**:
   ```bash
   npm run db:push
   ```

3. **Create admin user**:
   ```bash
   npm run db:seed
   ```

### 3. Start the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to access the dashboard.

## Usage Guide

### Initial Setup

1. **Admin Login**: Use the admin email configured in `ADMIN_EMAIL` to sign in
2. **Check Email**: You'll receive a magic link - click it to sign in
3. **Add Users**: Go to Admin panel to approve additional users

### Customer Data Management

1. **Upload Data**: Go to Customer Data → Upload CSV/Excel file
2. **Required Columns**: `name`, `phone`, `state` (US state codes)
3. **Optional Columns**: `email`, `tags`, `last_contacted`
4. **Phone Format**: Any format works (auto-normalized to E.164)
5. **State Codes**: Must be valid US state codes (CA, NY, TX, etc.)

### Creating SMS Campaigns

1. **Navigate**: SMS Campaigns → Create Campaign
2. **Campaign Details**: Name and message content
3. **Personalization**: Use `{name}`, `{email}`, `{state}` in messages
4. **Target States**: Select states to filter customers
5. **Send Options**:
   - Send immediately (or test mode)
   - Save as draft for later

### Admin Management

1. **User Management**: Add/remove approved users
2. **Role Assignment**: User vs Admin access levels
3. **Active Status**: Enable/disable user accounts
4. **System Stats**: View user counts and activity

## API Endpoints

### Authentication
- `POST /api/auth/magic-link` - Send magic link
- `GET /api/auth/callback/email` - Verify magic link

### Customer Management
- `GET /api/customers` - List customers with pagination
- `POST /api/customers` - Upload CSV/Excel file
- `GET /api/customers/:id` - Get customer details
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer
- `GET /api/customers/stats` - Customer statistics

### Campaign Management
- `GET /api/campaigns` - List campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns/:id` - Campaign details
- `POST /api/campaigns/:id` - Send campaign
- `DELETE /api/campaigns/:id` - Delete campaign

### SMS Services
- `POST /api/sms/test` - Send test SMS
- `GET /api/sms/status/:sid` - Get message status

### Admin Functions
- `GET /api/admin/users` - List approved users
- `POST /api/admin/users` - Add approved user
- `PATCH /api/admin/users/:email` - Update user
- `DELETE /api/admin/users/:email` - Remove user

## Security Features

- **Email-only authentication** with magic links
- **Admin approval** required for all users
- **Rate limiting** on SMS sending (1 second delay)
- **Input validation** on all forms and APIs
- **HTTPS recommended** for production
- **Environment variables** for sensitive data

## Deployment Considerations

1. **Environment**: Set all required environment variables
2. **Database**: Use production PostgreSQL instance
3. **Email**: Configure reliable SMTP service
4. **Twilio**: Set up verified phone numbers
5. **Domain**: Configure `BETTER_AUTH_URL` to your domain
6. **HTTPS**: Required for production magic links

## File Format Examples

### CSV Upload Example
```csv
name,email,phone,state,tags
John Doe,john@example.com,555-123-4567,CA,premium,vip
Jane Smith,jane@example.com,(555) 987-6543,NY,regular
```

### Excel Upload Example
Same format as CSV - just save as .xlsx file

## Troubleshooting

### Common Issues

1. **Magic links not working**: Check email configuration and spam folder
2. **SMS not sending**: Verify Twilio credentials and phone numbers
3. **Database connection**: Ensure PostgreSQL is running and accessible
4. **File upload errors**: Validate CSV/Excel format and required columns

### Logs and Monitoring

- Check console logs for detailed error messages
- Use `npm run db:studio` for database inspection
- Monitor Twilio console for SMS delivery status
- Check email provider logs for magic link delivery

## Development

### Database Commands
```bash
npm run db:studio    # Open database UI
npm run db:push      # Push schema changes
npm run db:reset     # Reset database
npm run db:seed      # Create admin user
```

### Testing
- Test SMS functionality with small phone numbers first
- Verify CSV parsing with sample data
- Test magic link flow thoroughly

## License

This project is for educational and demonstration purposes. Ensure compliance with SMS marketing regulations and Twilio terms of service.