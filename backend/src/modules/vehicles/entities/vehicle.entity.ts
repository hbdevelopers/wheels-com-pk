// backend/src/modules/vehicles/entities/vehicle.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'seller_id', type: 'uuid' })
  seller_id: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'seller_id' })
  seller: User;

  @Column({ nullable: true, name: 'dealer_id', type: 'uuid' })
  dealer_id: string;

  @Column({ name: 'vehicle_type', default: 'car' })
  vehicle_type: string;

  @Column({ default: 'draft' })
  status: string;

  @Column({ length: 500 })
  title: string;

  @Column({ nullable: true, length: 500, name: 'title_urdu' })
  title_urdu: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ nullable: true, type: 'text', name: 'description_urdu' })
  description_urdu: string;

  @Column({ length: 100 })
  make: string;

  @Column({ length: 100 })
  model: string;

  @Column({ nullable: true, length: 100 })
  variant: string;

  @Column()
  year: number;

  @Column({ nullable: true, length: 50 })
  color: string;

  @Column({ nullable: true, name: 'body_type' })
  body_type: string;

  @Column({ nullable: true, name: 'fuel_type' })
  fuel_type: string;

  @Column({ nullable: true })
  transmission: string;

  @Column({ nullable: true })
  assembly: string;

  @Column({ nullable: true, name: 'condition_type', default: 'used' })
  condition_type: string;

  @Column({ nullable: true, name: 'engine_capacity' })
  engine_capacity: number;

  @Column({ nullable: true })
  mileage: number;

  @Column({ nullable: true, name: 'registered_city', length: 100 })
  registered_city: string;

  @Column({ nullable: true, name: 'registration_year' })
  registration_year: number;

  @Column({ nullable: true, length: 50 })
  vin: string;

  @Column({ nullable: true, length: 100, name: 'chassis_number' })
  chassis_number: string;

  @Column({ nullable: true, length: 20, name: 'number_plate' })
  number_plate: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  price: number;

  @Column({ default: true, name: 'price_negotiable' })
  price_negotiable: boolean;

  @Column({ nullable: true, type: 'decimal', precision: 15, scale: 2, name: 'ai_estimated_price_min' })
  ai_estimated_price_min: number;

  @Column({ nullable: true, type: 'decimal', precision: 15, scale: 2, name: 'ai_estimated_price_max' })
  ai_estimated_price_max: number;

  @Column({ type: 'jsonb', default: '[]', name: 'price_history' })
  price_history: any[];

  @Column({ length: 100 })
  city: string;

  @Column({ nullable: true, length: 100 })
  area: string;

  @Column({ nullable: true, type: 'decimal', precision: 10, scale: 8, name: 'location_lat' })
  location_lat: number;

  @Column({ nullable: true, type: 'decimal', precision: 11, scale: 8, name: 'location_lng' })
  location_lng: number;

  @Column({ type: 'jsonb', default: '[]' })
  features: string[];

  @Column({ default: 0, name: 'view_count' })
  view_count: number;

  @Column({ default: 0, name: 'contact_count' })
  contact_count: number;

  @Column({ default: 0, name: 'favorite_count' })
  favorite_count: number;

  @Column({ default: 0, name: 'share_count' })
  share_count: number;

  @Column({ default: false, name: 'is_featured' })
  is_featured: boolean;

  @Column({ default: false, name: 'is_boosted' })
  is_boosted: boolean;

  @Column({ nullable: true, type: 'timestamptz', name: 'boost_expires_at' })
  boost_expires_at: Date;

  @Column({ nullable: true, length: 50, name: 'boost_package' })
  boost_package: string;

  @Column({ nullable: true, name: 'inspection_status' })
  inspection_status: string;

  @Column({ default: false, name: 'inspection_badge' })
  inspection_badge: boolean;

  @Column({ default: 0, name: 'fraud_risk_score' })
  fraud_risk_score: number;

  @Column({ type: 'jsonb', default: '[]', name: 'ai_fraud_flags' })
  ai_fraud_flags: string[];

  @Column({ nullable: true, type: 'uuid', name: 'auction_id' })
  auction_id: string;

  @Column({ default: false, name: 'ai_generated_title' })
  ai_generated_title: boolean;

  @Column({ default: false, name: 'ai_generated_description' })
  ai_generated_description: boolean;

  @Column({ nullable: true, type: 'jsonb', name: 'ocr_data' })
  ocr_data: any;

  @Column({ nullable: true, type: 'timestamptz', name: 'published_at' })
  published_at: Date;

  @Column({ nullable: true, type: 'timestamptz', name: 'expires_at' })
  expires_at: Date;

  @Column({ nullable: true, type: 'timestamptz', name: 'sold_at' })
  sold_at: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz' })
  deleted_at: Date;
}
