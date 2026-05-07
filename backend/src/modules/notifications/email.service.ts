// backend/src/modules/notifications/email.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    this.resend = new Resend(config.get('RESEND_API_KEY'));
    this.from = config.get('EMAIL_FROM', 'wheels.com.pk <noreply@wheels.com.pk>');
  }

  async sendWelcome(to: string, name: string): Promise<void> {
    await this.send(to, 'Welcome to wheels.com.pk 🚗', `<h1>Welcome, ${name}!</h1><p>You've joined Pakistan's most advanced automotive marketplace.</p>`);
  }

  async sendListingApproved(to: string, name: string, carName: string, listingUrl: string): Promise<void> {
    await this.send(to, `✅ Your listing is live — ${carName}`, `<h1>Hi ${name}, your ${carName} is now live!</h1><a href="${listingUrl}">View Listing</a>`);
  }

  async sendLeadToProvider(providerEmail: string, leadData: { name: string; phone: string; city: string; carName: string; amount: number; type: string }): Promise<void> {
    await this.send(providerEmail, `🔥 New ${leadData.type} Lead — ${leadData.carName}`, `<p>Name: ${leadData.name}</p><p>Phone: ${leadData.phone}</p><p>City: ${leadData.city}</p><p>Car: ${leadData.carName}</p><p>Amount: PKR ${(leadData.amount / 100000).toFixed(1)} Lac</p>`);
  }

  private async send(to: string, subject: string, html: string): Promise<void> {
    try {
      const { error } = await this.resend.emails.send({ from: this.from, to, subject, html });
      if (error) throw new Error(error.message);
      this.logger.log(`Email sent: "${subject}" → ${to}`);
    } catch (err) {
      this.logger.error(`Email failed to ${to}: ${err.message}`);
    }
  }
}
