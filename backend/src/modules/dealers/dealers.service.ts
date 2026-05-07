// backend/src/modules/dealers/dealers.service.ts
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';

@Injectable()
export class DealersService {
  private readonly logger = new Logger(DealersService.name);

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async getDealerBySlug(slug: string) {
    const [dealer] = await this.dataSource.query(
      `SELECT d.*, u.phone, u.email, u.full_name as owner_name
       FROM dealers d JOIN users u ON u.id = d.user_id
       WHERE d.slug = $1 AND d.is_verified = true`,
      [slug],
    );
    if (!dealer) throw new NotFoundException('Dealer not found');
    return dealer;
  }

  getSubscriptionPackages() {
    return [
      { tier: 'free', price: 0, currency: 'PKR', features: ['5 active listings', 'Basic profile', 'Standard support'] },
      { tier: 'basic', price: 2999, currency: 'PKR', features: ['25 active listings', 'Featured profile', 'Priority support', 'Analytics dashboard'] },
      { tier: 'professional', price: 7999, currency: 'PKR', features: ['100 active listings', 'Featured homepage placement', 'Dedicated account manager', 'Advanced analytics', 'CRM integration'] },
      { tier: 'enterprise', price: 19999, currency: 'PKR', features: ['Unlimited listings', 'Top homepage placement', 'Custom branding', 'API access', 'White-glove support'] },
    ];
  }

  async submitFinancingLead(data: any) {
    const [lead] = await this.dataSource.query(
      `INSERT INTO leads (id, user_id, vehicle_id, lead_type, contact_name, contact_phone, amount_requested, down_payment, tenure_months, notes)
       VALUES (gen_random_uuid(), $1, $2, 'financing', $3, $4, $5, $6, $7, $8) RETURNING id`,
      [data.userId, data.vehicle_id || null, data.name, data.phone, data.amount, data.down_payment, data.tenure_months, data.notes],
    );
    return { success: true, lead_id: lead.id, message: 'Financing request submitted. A representative will contact you within 24 hours.' };
  }

  async submitInsuranceLead(data: any) {
    const [lead] = await this.dataSource.query(
      `INSERT INTO leads (id, user_id, vehicle_id, lead_type, contact_name, contact_phone, notes)
       VALUES (gen_random_uuid(), $1, $2, 'insurance', $3, $4, $5) RETURNING id`,
      [data.userId, data.vehicle_id || null, data.name, data.phone, data.notes],
    );
    return { success: true, lead_id: lead.id, message: 'Insurance quote request submitted.' };
  }

  async bookMechanic(data: any) {
    const [lead] = await this.dataSource.query(
      `INSERT INTO leads (id, user_id, vehicle_id, lead_type, contact_name, contact_phone, notes)
       VALUES (gen_random_uuid(), $1, $2, 'mechanic', $3, $4, $5) RETURNING id`,
      [data.userId, data.vehicle_id || null, data.name, data.phone, data.notes],
    );
    return { success: true, lead_id: lead.id, message: 'Mechanic booking submitted. You will be contacted shortly.' };
  }
}
