// backend/src/modules/notifications/email.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly config: ConfigService) {}

  async sendLeadToProvider(
    providerEmail: string,
    lead: {
      name: string;
      phone: string;
      city: string;
      carName: string;
      amount: number;
      type: string;
    },
  ): Promise<void> {
    const apiKey = this.config.get('RESEND_API_KEY');
    if (!apiKey) {
      this.logger.warn('Resend API key not configured, skipping email');
      return;
    }

    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: this.config.get('EMAIL_FROM', 'wheels.com.pk <noreply@wheels.com.pk>'),
          to: [providerEmail],
          subject: `New ${lead.type} Lead from wheels.com.pk`,
          html: `
            <h2>New ${lead.type} Lead</h2>
            <p><strong>Name:</strong> ${lead.name}</p>
            <p><strong>Phone:</strong> ${lead.phone}</p>
            <p><strong>City:</strong> ${lead.city}</p>
            <p><strong>Vehicle:</strong> ${lead.carName}</p>
            <p><strong>Amount:</strong> PKR ${lead.amount.toLocaleString()}</p>
          `,
        }),
      });
    } catch (error) {
      this.logger.error('Email send failed:', error);
    }
  }
}
