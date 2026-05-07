// backend/src/modules/notifications/push.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const NOTIFICATION_TEMPLATES = {
  new_message: (senderName: string, preview: string) => ({
    title: `New message from ${senderName}`,
    title_ur: `${senderName} کا نیا پیغام`,
    body: preview.slice(0, 100),
    body_ur: preview.slice(0, 100),
  }),
  offer_received: (amount: number, carName: string) => ({
    title: `New offer on your ${carName}`,
    title_ur: `آپ کی گاڑی پر نئی پیشکش`,
    body: `PKR ${amount.toLocaleString()} offer received`,
    body_ur: `PKR ${amount.toLocaleString()} کی پیشکش موصول ہوئی`,
  }),
  offer_accepted: (carName: string) => ({
    title: `Offer accepted! 🎉`,
    title_ur: `پیشکش قبول ہو گئی! 🎉`,
    body: `Your offer on ${carName} was accepted`,
    body_ur: `${carName} پر آپ کی پیشکش قبول ہو گئی`,
  }),
  listing_approved: (carName: string) => ({
    title: `Your listing is live! 🚗`,
    title_ur: `آپ کی لسٹنگ لائیو ہو گئی! 🚗`,
    body: `${carName} is now visible to buyers`,
    body_ur: `${carName} اب خریداروں کو نظر آ رہی ہے`,
  }),
  listing_rejected: (carName: string, reason: string) => ({
    title: `Listing needs revision`,
    title_ur: `لسٹنگ میں ترمیم درکار ہے`,
    body: `${carName}: ${reason}`,
    body_ur: `${carName}: ${reason}`,
  }),
  price_drop: (carName: string, newPrice: number, drop: number) => ({
    title: `Price drop on saved car! 📉`,
    title_ur: `محفوظ گاڑی کی قیمت کم ہوئی! 📉`,
    body: `${carName} dropped by PKR ${drop.toLocaleString()}`,
    body_ur: `${carName} کی قیمت PKR ${drop.toLocaleString()} کم ہوئی`,
  }),
  search_alert: (count: number, searchName: string) => ({
    title: `${count} new listings for "${searchName}"`,
    title_ur: `"${searchName}" کے لیے ${count} نئی لسٹنگز`,
    body: `Check out the latest matches`,
    body_ur: `نئی گاڑیاں دیکھیں`,
  }),
  auction_outbid: (carName: string, newBid: number) => ({
    title: `You've been outbid! ⚡`,
    title_ur: `آپ کی بولی پیچھے رہ گئی! ⚡`,
    body: `${carName} — new bid: PKR ${newBid.toLocaleString()}`,
    body_ur: `${carName} — نئی بولی: PKR ${newBid.toLocaleString()}`,
  }),
  auction_won: (carName: string, amount: number) => ({
    title: `You won the auction! 🏆`,
    title_ur: `آپ نے نیلامی جیت لی! 🏆`,
    body: `${carName} — PKR ${amount.toLocaleString()}`,
    body_ur: `${carName} — PKR ${amount.toLocaleString()}`,
  }),
};

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);

  constructor(private readonly config: ConfigService) {}

  async sendToUser(
    pushToken: string,
    notification: { title: string; title_ur?: string; body?: string; body_ur?: string },
    data: Record<string, any>,
    language: 'en' | 'ur' = 'en',
  ): Promise<void> {
    if (!pushToken) return;

    const title = language === 'ur' && notification.title_ur ? notification.title_ur : notification.title;
    const body = language === 'ur' && notification.body_ur ? notification.body_ur : notification.body;

    try {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.get('EXPO_ACCESS_TOKEN')}`,
        },
        body: JSON.stringify({
          to: pushToken,
          title,
          body,
          data,
          sound: 'default',
          priority: 'high',
        }),
      });

      if (!response.ok) {
        this.logger.warn(`Push notification failed: ${response.status}`);
      }
    } catch (error) {
      this.logger.error('Push notification error:', error);
    }
  }

  async sendCampaign(tokens: string[], title: string, body: string, data?: any): Promise<{ sent: number }> {
    const chunks = [];
    for (let i = 0; i < tokens.length; i += 100) {
      chunks.push(tokens.slice(i, i + 100));
    }

    let sent = 0;
    for (const chunk of chunks) {
      try {
        const messages = chunk.map(token => ({ to: token, title, body, data, sound: 'default' }));
        await fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.get('EXPO_ACCESS_TOKEN')}`,
          },
          body: JSON.stringify(messages),
        });
        sent += chunk.length;
      } catch (error) {
        this.logger.error('Campaign chunk failed:', error);
      }
    }

    return { sent };
  }
}
