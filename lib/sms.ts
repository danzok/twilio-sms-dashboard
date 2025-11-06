import { Twilio } from 'twilio';
import { db } from '@/db';
import { customer } from '@/db/schema/customers';
import { eq } from 'drizzle-orm';

export interface SMSResult {
  success: boolean;
  sid?: string;
  error?: string;
  customerId?: string;
  phoneNumber?: string;
}

export interface SMSCampaignResult {
  totalSent: number;
  totalFailed: number;
  results: SMSResult[];
  campaignId?: string;
}

export class SMSService {
  private client: Twilio;

  constructor() {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      throw new Error('Twilio credentials are not configured');
    }

    this.client = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }

  /**
   * Send a single SMS message
   */
  async sendSMS(phoneNumber: string, message: string): Promise<SMSResult> {
    try {
      // Format phone number to E.164 format
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      const result = await this.client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedPhone,
      });

      return {
        success: true,
        sid: result.sid,
        phoneNumber: formattedPhone,
      };
    } catch (error) {
      console.error('SMS sending error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        phoneNumber,
      };
    }
  }

  /**
   * Send SMS to multiple customers with rate limiting
   */
  async sendBulkSMS(
    customerIds: string[],
    message: string,
    options: {
      rateLimitMs?: number;
      testMode?: boolean;
    } = {}
  ): Promise<SMSCampaignResult> {
    const { rateLimitMs = 1000, testMode = false } = options;
    const results: SMSResult[] = [];
    let totalSent = 0;
    let totalFailed = 0;

    console.log(`Starting bulk SMS campaign to ${customerIds.length} customers`);

    for (let i = 0; i < customerIds.length; i++) {
      const customerId = customerIds[i];

      try {
        // Get customer details
        const customerRecord = await db.select()
          .from(customer)
          .where(eq(customer.id, customerId))
          .limit(1);

        if (customerRecord.length === 0) {
          results.push({
            success: false,
            error: 'Customer not found',
            customerId,
          });
          totalFailed++;
          continue;
        }

        const customerData = customerRecord[0];
        const personalizedMessage = this personalizeMessage(message, customerData);

        if (testMode) {
          // Test mode - don't actually send SMS
          results.push({
            success: true,
            customerId,
            phoneNumber: customerData.phone,
          });
          totalSent++;
        } else {
          // Send actual SMS
          const result = await this.sendSMS(customerData.phone, personalizedMessage);
          result.customerId = customerId;
          results.push(result);

          if (result.success) {
            totalSent++;
            // Update last contacted date
            await db.update(customer)
              .set({ lastContacted: new Date() })
              .where(eq(customer.id, customerId));
          } else {
            totalFailed++;
          }
        }

        // Rate limiting between messages
        if (i < customerIds.length - 1 && !testMode) {
          await new Promise(resolve => setTimeout(resolve, rateLimitMs));
        }

      } catch (error) {
        console.error(`Error processing customer ${customerId}:`, error);
        results.push({
          success: false,
          error: error instanceof Error ? error.message : 'Processing error',
          customerId,
        });
        totalFailed++;
      }
    }

    console.log(`Bulk SMS campaign completed. Sent: ${totalSent}, Failed: ${totalFailed}`);

    return {
      totalSent,
      totalFailed,
      results,
    };
  }

  /**
   * Send test SMS to a single phone number
   */
  async sendTestSMS(phoneNumber: string, message: string): Promise<SMSResult> {
    return this.sendSMS(phoneNumber, `[TEST MESSAGE] ${message}`);
  }

  /**
   * Get message delivery status
   */
  async getMessageStatus(messageSid: string) {
    try {
      const message = await this.client.messages(messageSid).fetch();
      return {
        status: message.status,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage,
        dateCreated: message.dateCreated,
        dateSent: message.dateSent,
        dateUpdated: message.dateUpdated,
      };
    } catch (error) {
      console.error('Error fetching message status:', error);
      throw new Error('Failed to fetch message status');
    }
  }

  /**
   * Format phone number to E.164 format
   */
  private formatPhoneNumber(phoneNumber: string): string {
    // Remove all non-digit characters
    const cleaned = phoneNumber.replace(/\D/g, '');

    // If number starts with country code, return as is
    if (cleaned.startsWith('1') && cleaned.length === 11) {
      return `+${cleaned}`;
    }

    // If 10-digit number, add US country code
    if (cleaned.length === 10) {
      return `+1${cleaned}`;
    }

    // If already in E.164 format, return as is
    if (phoneNumber.startsWith('+')) {
      return phoneNumber;
    }

    throw new Error(`Invalid phone number format: ${phoneNumber}`);
  }

  /**
   * Personalize message with customer data
   */
  private personalizeMessage(message: string, customerData: any): string {
    return message
      .replace(/\{name\}/g, customerData.name || 'there')
      .replace(/\{email\}/g, customerData.email || '')
      .replace(/\{state\}/g, customerData.state || '');
  }

  /**
   * Validate Twilio configuration
   */
  async validateConfiguration(): Promise<boolean> {
    try {
      const account = await this.client.api.accounts(this.client.processCredentials.accountSid).fetch();
      return account.status === 'active';
    } catch (error) {
      console.error('Twilio configuration validation failed:', error);
      return false;
    }
  }
}

// Singleton instance
export const smsService = new SMSService();