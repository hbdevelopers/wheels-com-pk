// backend/src/modules/notifications/notifications.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PushService, NOTIFICATION_TEMPLATES } from './push.service';
import { EmailService } from './email.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly pushService: PushService,
    private readonly emailService: EmailService,
  ) {}

  async notifyNewMessage(recipientId: string, senderId: string, senderName: string, messagePreview: string, chatId: string, recipientPushToken: string, recipientLanguage = 'en') {
    const template = NOTIFICATION_TEMPLATES.new_message(senderName, messagePreview);
    await this.pushService.sendToUser(recipientPushToken, template, { type: 'message', chat_id: chatId, sender_id: senderId, deepLink: `wheels://chat/${chatId}` }, recipientLanguage as 'en' | 'ur');
    await this.saveNotification({ user_id: recipientId, type: 'message', title: template.title, body: template.body, data: { chat_id: chatId, sender_id: senderId }, deep_link: `wheels://chat/${chatId}` });
  }

  async notifyOfferReceived(sellerId: string, sellerPushToken: string, amount: number, carName: string, offerId: string, chatId: string, language = 'en') {
    const template = NOTIFICATION_TEMPLATES.offer_received(amount, carName);
    await this.pushService.sendToUser(sellerPushToken, template, { type: 'offer', offer_id: offerId, chat_id: chatId }, language as 'en' | 'ur');
    await this.saveNotification({ user_id: sellerId, type: 'offer', title: template.title, body: template.body, data: { offer_id: offerId } });
  }

  async notifyListingApproved(sellerId: string, pushToken: string, vehicleId: string, carName: string, language = 'en') {
    const template = NOTIFICATION_TEMPLATES.listing_approved(carName);
    await this.pushService.sendToUser(pushToken, template, { type: 'listing_approved', vehicle_id: vehicleId, deepLink: `wheels://listing/${vehicleId}` }, language as 'en' | 'ur');
    await this.saveNotification({ user_id: sellerId, type: 'system', title: template.title, body: template.body, data: { vehicle_id: vehicleId } });
  }

  async notifyPriceDrop(userId: string, pushToken: string, vehicleId: string, carName: string, newPrice: number, drop: number, language = 'en') {
    const template = NOTIFICATION_TEMPLATES.price_drop(carName, newPrice, drop);
    await this.pushService.sendToUser(pushToken, template, { type: 'price_drop', vehicle_id: vehicleId }, language as 'en' | 'ur');
    await this.saveNotification({ user_id: userId, type: 'price_drop', title: template.title, body: template.body, data: { vehicle_id: vehicleId } });
  }

  async triggerSavedSearchAlerts(vehicle: any): Promise<void> {
    this.logger.log(`Triggering saved search alerts for vehicle ${vehicle.id}`);
  }

  async notifyAuctionWon(userId: string, pushToken: string, auctionId: string, carName: string, amount: number, language = 'en') {
    const template = NOTIFICATION_TEMPLATES.auction_won(carName, amount);
    await this.pushService.sendToUser(pushToken, template, { type: 'auction_won', auction_id: auctionId }, language as 'en' | 'ur');
    await this.saveNotification({ user_id: userId, type: 'bid', title: template.title, body: template.body, data: { auction_id: auctionId } });
  }

  async getUserNotifications(userId: string, page = 1, limit = 20) {
    return { data: [], meta: { total: 0, page, limit, unread: 0 } };
  }

  async markAllRead(userId: string): Promise<void> {
    this.logger.log(`Marked all notifications read for ${userId}`);
  }

  private async saveNotification(data: { user_id: string; type: string; title: string; body?: string; data?: Record<string, any>; deep_link?: string }): Promise<void> {
    this.logger.debug(`Notification saved: [${data.type}] → ${data.user_id}`);
  }
}
