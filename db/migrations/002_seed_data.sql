-- ============================================================
-- wheels.com.pk — Seed Data (Development & Staging)
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- ── Test Users ────────────────────────────────────────────────

INSERT INTO users (id, phone, email, full_name, username, role, city, phone_verified, email_verified, trust_score, referral_code) VALUES
-- Super Admin
('00000000-0000-0000-0000-000000000001', '+923001111111', 'admin@wheels.com.pk',
 'Super Admin', 'superadmin', 'admin', 'Lahore', true, true, 100, 'ADMIN001'),

-- Moderator
('00000000-0000-0000-0000-000000000002', '+923002222222', 'mod@wheels.com.pk',
 'Content Mod', 'contentmod', 'moderator', 'Karachi', true, true, 95, 'MOD0001'),

-- Verified Individual Seller (Lahore)
('00000000-0000-0000-0000-000000000003', '+923009876543', 'ahmed.raza@gmail.com',
 'Ahmed Raza', 'ahmedraza_lhe', 'seller', 'Lahore', true, true, 82, 'AHMED03'),

-- Verified Individual Seller (Karachi)
('00000000-0000-0000-0000-000000000004', '+923331234567', 'bilal.hassan@gmail.com',
 'Bilal Hassan', 'bilalhassan_khi', 'seller', 'Karachi', true, false, 71, 'BILAL04'),

-- Buyer account
('00000000-0000-0000-0000-000000000005', '+923215556666', 'sara.khan@yahoo.com',
 'Sara Khan', 'sarakhan', 'buyer', 'Islamabad', true, true, 65, 'SARA005'),

-- Unverified user (for testing fraud detection)
('00000000-0000-0000-0000-000000000006', '+923447778888', NULL,
 'Test Seller', 'testseller06', 'seller', 'Rawalpindi', true, false, 40, 'TEST006');

-- ── Test Dealers ──────────────────────────────────────────────

INSERT INTO users (id, phone, email, full_name, username, role, city, phone_verified, trust_score, referral_code) VALUES
('00000000-0000-0000-0000-000000000010', '+922131234567', 'automax@gmail.com',
 'AutoMax Karachi', 'automax_khi', 'dealer', 'Karachi', true, 95, 'DEALER10'),
('00000000-0000-0000-0000-000000000011', '+924235678901', 'premiermotors@gmail.com',
 'Premier Motors Lahore', 'premiermotors', 'dealer', 'Lahore', true, 92, 'DEALER11'),
('00000000-0000-0000-0000-000000000012', '+925198765432', 'capsimport@gmail.com',
 'CAPS Import Islamabad', 'capsimport', 'dealer', 'Islamabad', true, 88, 'DEALER12');

INSERT INTO dealers (user_id, business_name, slug, description, city, address, phone, whatsapp, is_verified, is_featured, subscription_tier) VALUES
('00000000-0000-0000-0000-000000000010',
 'AutoMax Karachi', 'automax-karachi',
 'Karachi''s largest certified pre-owned dealership with 20+ years experience.',
 'Karachi', 'Plot 45, Shahrah-e-Faisal, Karachi', '+922131234567', '+922131234567',
 true, true, 'professional'),

('00000000-0000-0000-0000-000000000011',
 'Premier Motors Lahore', 'premier-motors-lahore',
 'Premium cars for discerning buyers. Honda, Toyota, Hyundai authorized reseller.',
 'Lahore', '23-B, MM Alam Road, Gulberg III, Lahore', '+924235678901', '+924235678901',
 true, false, 'basic'),

('00000000-0000-0000-0000-000000000012',
 'CAPS Import Islamabad', 'caps-import-islamabad',
 'Imported luxury vehicles. BMW, Mercedes, Audi specialists.',
 'Islamabad', 'Plot 7, Blue Area, Islamabad', '+925198765432', '+925198765432',
 true, false, 'professional');

-- ── Sample Vehicle Listings ───────────────────────────────────

INSERT INTO vehicles (
  id, seller_id, dealer_id, vehicle_type, status, title, make, model, variant, year,
  color, body_type, fuel_type, transmission, assembly, condition_type,
  engine_capacity, mileage, registered_city, price, price_negotiable,
  city, features, view_count, contact_count, favorite_count,
  inspection_badge, fraud_risk_score, is_featured, published_at
) VALUES

('10000000-0000-0000-0000-000000000001',
 '00000000-0000-0000-0000-000000000003', NULL,
 'car', 'active',
 '2022 Toyota Corolla Altis X 1.6 CVT - Full Option | Lahore Registered',
 'Toyota', 'Corolla', 'Altis X 1.6 CVT', 2022,
 'Pearl White', 'sedan', 'petrol', 'cvt', 'local', 'used',
 1600, 18000, 'Lahore', 6500000, true,
 'Lahore',
 '["Android Auto", "Apple CarPlay", "Leather Seats", "Sunroof", "Cruise Control"]',
 847, 23, 45, true, 8, true,
 NOW() - INTERVAL '3 days'),

('10000000-0000-0000-0000-000000000002',
 '00000000-0000-0000-0000-000000000010',
 (SELECT id FROM dealers WHERE slug = 'automax-karachi'),
 'car', 'active',
 '2021 Honda Civic Oriel 1.8 i-VTEC CVT | Single Owner | Karachi',
 'Honda', 'Civic', 'Oriel 1.8 i-VTEC', 2021,
 'Lunar Silver Metallic', 'sedan', 'petrol', 'cvt', 'local', 'used',
 1800, 32000, 'Karachi', 7200000, false,
 'Karachi',
 '["Honda Sensing", "Push Start", "LED Headlights", "7\" Display Audio"]',
 1203, 67, 89, true, 5, false,
 NOW() - INTERVAL '1 day'),

('10000000-0000-0000-0000-000000000003',
 '00000000-0000-0000-0000-000000000004', NULL,
 'car', 'active',
 '2023 Suzuki Alto VXR AGS - Only 8000km | First Owner | Islamabad',
 'Suzuki', 'Alto', 'VXR AGS', 2023,
 'Burning Red', 'hatchback', 'petrol', 'automatic', 'local', 'used',
 660, 8000, 'Islamabad', 2950000, true,
 'Islamabad',
 '["AGS Auto Gear Shift", "Keyless Entry", "Alloy Wheels"]',
 412, 18, 22, false, 12, false,
 NOW() - INTERVAL '5 hours');

-- ── Sample Auction ────────────────────────────────────────────

INSERT INTO auctions (
  id, vehicle_id, seller_id, status,
  start_price, reserve_price, current_price, bid_increment,
  starts_at, ends_at, total_bids, fee_percentage
) VALUES (
  'a0000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000010',
  'live',
  7000000, 7200000, 7200000, 100000,
  NOW() - INTERVAL '2 hours',
  NOW() + INTERVAL '2 hours',
  3, 2.50
);

-- ── Price Trends ──────────────────────────────────────────────

INSERT INTO price_trends (make, model, variant, year, avg_price, min_price, max_price, sample_count, recorded_at) VALUES
('Toyota', 'Corolla', 'Altis X', 2022, 6250000, 5800000, 7000000, 47, CURRENT_DATE),
('Toyota', 'Corolla', 'Altis X', 2021, 5600000, 5200000, 6200000, 38, CURRENT_DATE),
('Honda', 'Civic', 'Oriel', 2022, 7400000, 6900000, 8000000, 29, CURRENT_DATE),
('Suzuki', 'Alto', 'VXR AGS', 2023, 3050000, 2900000, 3200000, 52, CURRENT_DATE),
('Hyundai', 'Tucson', 'AWD Ultimate', 2022, 11900000, 11200000, 12800000, 18, CURRENT_DATE),
('KIA', 'Sportage', 'FWD Alpha', 2022, 9200000, 8700000, 9800000, 21, CURRENT_DATE);

SELECT 'Seed data loaded successfully.' AS status,
       (SELECT COUNT(*) FROM users) AS users,
       (SELECT COUNT(*) FROM vehicles) AS vehicles,
       (SELECT COUNT(*) FROM dealers) AS dealers;
