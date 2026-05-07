// backend/src/modules/chat/chat.service.ts
import { Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async getUserChats(userId: string, page = 1, limit = 30) {
    const offset = (page - 1) * limit;
    const chats = await this.dataSource.query(
      `SELECT c.*,
         v.title as vehicle_title, v.make, v.model, v.year,
         vi.thumbnail_url as vehicle_image,
         CASE WHEN c.buyer_id = $1 THEN u_seller.full_name ELSE u_buyer.full_name END as other_user_name,
         CASE WHEN c.buyer_id = $1 THEN u_seller.avatar_url ELSE u_buyer.avatar_url END as other_user_avatar,
         CASE WHEN c.buyer_id = $1 THEN c.buyer_unread ELSE c.seller_unread END as unread_count
       FROM chats c
       LEFT JOIN vehicles v ON v.id = c.vehicle_id
       LEFT JOIN vehicle_images vi ON vi.vehicle_id = v.id AND vi.is_primary = true
       JOIN users u_buyer ON u_buyer.id = c.buyer_id
       JOIN users u_seller ON u_seller.id = c.seller_id
       WHERE (c.buyer_id = $1 OR c.seller_id = $1)
         AND CASE WHEN c.buyer_id = $1 THEN c.is_archived_buyer ELSE c.is_archived_seller END = false
       ORDER BY c.last_message_at DESC NULLS LAST
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    );
    return { data: chats, meta: { page, limit } };
  }

  async getUserChatIds(userId: string): Promise<string[]> {
    const chats = await this.dataSource.query(
      'SELECT id FROM chats WHERE buyer_id = $1 OR seller_id = $1',
      [userId],
    );
    return chats.map((c: any) => c.id);
  }

  async getOrCreateChat(buyerId: string, sellerId: string, vehicleId: string) {
    const [existing] = await this.dataSource.query(
      'SELECT * FROM chats WHERE buyer_id = $1 AND seller_id = $2 AND vehicle_id = $3',
      [buyerId, sellerId, vehicleId],
    );
    if (existing) return existing;

    const [chat] = await this.dataSource.query(
      'INSERT INTO chats (id, vehicle_id, buyer_id, seller_id) VALUES ($1,$2,$3,$4) RETURNING *',
      [uuidv4(), vehicleId, buyerId, sellerId],
    );
    return chat;
  }

  async getMessages(chatId: string, userId: string, before?: string, limit = 50) {
    const chat = await this.dataSource.query('SELECT * FROM chats WHERE id = $1', [chatId]);
    if (!chat.length) throw new NotFoundException('Chat not found');
    if (chat[0].buyer_id !== userId && chat[0].seller_id !== userId) throw new ForbiddenException();

    let query = `SELECT m.*, u.full_name as sender_name, u.avatar_url as sender_avatar
       FROM messages m JOIN users u ON u.id = m.sender_id
       WHERE m.chat_id = $1 AND m.is_deleted = false`;
    const params: any[] = [chatId];

    if (before) { query += ` AND m.created_at < $${params.length + 1}`; params.push(before); }
    query += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const messages = await this.dataSource.query(query, params);

    // Mark as read
    const field = chat[0].buyer_id === userId ? 'buyer_unread' : 'seller_unread';
    await this.dataSource.query(`UPDATE chats SET ${field} = 0 WHERE id = $1`, [chatId]);

    return { data: messages.reverse(), meta: { has_more: messages.length === limit } };
  }

  async createMessage(senderId: string, data: { chat_id: string; content: string; message_type: string; media_url?: string; voice_duration?: number }) {
    const [message] = await this.dataSource.query(
      'INSERT INTO messages (id, chat_id, sender_id, content, message_type, media_url, voice_duration) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [uuidv4(), data.chat_id, senderId, data.content, data.message_type, data.media_url || null, data.voice_duration || null],
    );

    const chat = await this.dataSource.query('SELECT * FROM chats WHERE id = $1', [data.chat_id]);
    if (chat.length) {
      const isbuyer = chat[0].buyer_id === senderId;
      const field = isbuyer ? 'seller_unread' : 'buyer_unread';
      await this.dataSource.query(
        `UPDATE chats SET last_message_at = NOW(), last_message_preview = $1, ${field} = ${field} + 1 WHERE id = $2`,
        [data.content?.slice(0, 100), data.chat_id],
      );
    }

    return message;
  }

  async markMessagesRead(chatId: string, userId: string, messageIds: string[]) {
    await this.dataSource.query(
      'UPDATE messages SET is_read = true, read_at = NOW() WHERE id = ANY($1) AND chat_id = $2',
      [messageIds, chatId],
    );
  }

  async archiveChat(chatId: string, userId: string) {
    const [chat] = await this.dataSource.query('SELECT * FROM chats WHERE id = $1', [chatId]);
    if (!chat) throw new NotFoundException();
    const field = chat.buyer_id === userId ? 'is_archived_buyer' : 'is_archived_seller';
    await this.dataSource.query(`UPDATE chats SET ${field} = true WHERE id = $1`, [chatId]);
    return { success: true };
  }

  async createOffer(buyerId: string, data: { chat_id: string; vehicle_id: string; offered_price: number; message?: string }) {
    const [chat] = await this.dataSource.query('SELECT * FROM chats WHERE id = $1', [data.chat_id]);
    if (!chat) throw new NotFoundException();

    const [offer] = await this.dataSource.query(
      'INSERT INTO offers (id, vehicle_id, chat_id, buyer_id, seller_id, offered_price, message) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [uuidv4(), data.vehicle_id, data.chat_id, buyerId, chat.seller_id, data.offered_price, data.message || null],
    );
    return offer;
  }

  async respondToOffer(offerId: string, sellerId: string, response: 'accept' | 'reject' | 'counter', counterPrice?: number) {
    const statusMap = { accept: 'accepted', reject: 'rejected', counter: 'countered' };
    await this.dataSource.query(
      'UPDATE offers SET status = $1, counter_price = $2, responded_at = NOW() WHERE id = $3 AND seller_id = $4',
      [statusMap[response], counterPrice || null, offerId, sellerId],
    );
    return { success: true };
  }

  async notifyOfflineUsers(chatId: string, senderId: string, message: any) {
    // Push notification to offline users — stub
    this.logger.debug(`Notify offline users in chat ${chatId}`);
  }
}
