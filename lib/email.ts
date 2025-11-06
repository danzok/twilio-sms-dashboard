import nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail({ to, subject, html }: EmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        html,
      });
    } catch (error) {
      console.error('Failed to send email:', error);
      throw new Error('Failed to send email');
    }
  }

  async sendMagicLink(email: string, token: string): Promise<void> {
    const baseUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || 'http://localhost:3000';
    const magicLink = `${baseUrl}/api/auth/callback/email?token=${token}&email=${encodeURIComponent(email)}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Sign In to SMS Dashboard</h2>
        <p>Click the button below to sign in to your SMS marketing dashboard:</p>
        <a href="${magicLink}" style="display: inline-block; background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">
          Sign In
        </a>
        <p style="color: #666; font-size: 14px;">
          This link will expire in 15 minutes. If you didn't request this email, you can safely ignore it.
        </p>
        <p style="color: #666; font-size: 12px;">
          Alternatively, copy and paste this link into your browser:<br>
          <span style="word-break: break-all;">${magicLink}</span>
        </p>
      </div>
    `;

    await this.sendEmail({
      to: email,
      subject: 'Sign In to SMS Dashboard',
      html,
    });
  }
}