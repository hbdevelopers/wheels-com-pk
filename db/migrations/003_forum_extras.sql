-- ============================================================
-- wheels.com.pk — Forum & Additional Tables
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- ── Forum Sample Data ─────────────────────────────────────────

INSERT INTO forum_posts (id, author_id, title, body, category, tags, is_pinned, view_count, likes_count, replies_count) VALUES
('f0000000-0000-0000-0000-000000000001',
 '00000000-0000-0000-0000-000000000001',
 'Welcome to wheels.com.pk Community Forum! 🚗',
 'Welcome to the official wheels.com.pk community forum! This is your space to discuss cars, share experiences, ask questions, and connect with fellow car enthusiasts across Pakistan.

**Forum Rules:**
1. Be respectful to all members
2. No spam or promotional content
3. Keep discussions car-related
4. Report suspicious listings using the report button

Happy motoring! 🇵🇰',
 'announcements',
 '["welcome", "rules", "community"]',
 true, 1250, 89, 23,
 NOW() - INTERVAL '30 days'),

('f0000000-0000-0000-0000-000000000002',
 '00000000-0000-0000-0000-000000000003',
 'Toyota Corolla vs Honda Civic 2022 - Which one to buy?',
 'I am planning to buy a used car with a budget of PKR 70-75 lac. I have narrowed it down to either a 2022 Toyota Corolla Altis X or a 2022 Honda Civic Oriel.

Both seem to be in similar price range. What are your thoughts? Which one has better resale value in Pakistan?

My daily commute is about 40km in Lahore city traffic.',
 'buying-advice',
 '["toyota", "corolla", "honda", "civic", "comparison"]',
 false, 847, 34, 18,
 NOW() - INTERVAL '5 days'),

('f0000000-0000-0000-0000-000000000003',
 '00000000-0000-0000-0000-000000000005',
 'Tips for buying a used car in Pakistan - Avoid getting scammed!',
 'After buying 3 cars in the last 5 years, here are my top tips to avoid getting scammed when buying a used car in Pakistan:

1. **Always get an inspection** - Use wheels.com.pk inspection service or take to a trusted mechanic
2. **Check the chassis number** - Verify it matches the registration book
3. **Run a CNIC check** - Make sure the seller is the actual owner
4. **Avoid cash deals** - Use bank transfer for paper trail
5. **Check for flood damage** - Look under carpets and in the trunk
6. **Test drive in different conditions** - Highway and city traffic

Stay safe and happy buying! 🚗',
 'tips',
 '["tips", "scam", "buying-guide", "safety"]',
 false, 2341, 156, 42,
 NOW() - INTERVAL '10 days');

-- ── Forum Replies ─────────────────────────────────────────────

INSERT INTO forum_replies (id, post_id, author_id, body) VALUES
('r0000000-0000-0000-0000-000000000001',
 'f0000000-0000-0000-0000-000000000002',
 '00000000-0000-0000-0000-000000000004',
 'I would go with the Corolla. Better resale value in Pakistan and parts are cheaper. The Civic looks nicer but maintenance costs are higher.'),

('r0000000-0000-0000-0000-000000000002',
 'f0000000-0000-0000-0000-000000000002',
 '00000000-0000-0000-0000-000000000010',
 'As a dealer, I can tell you that Corolla holds its value much better. We sell both and Corolla buyers rarely complain about resale. Civic is more fun to drive though!'),

('r0000000-0000-0000-0000-000000000003',
 'f0000000-0000-0000-0000-000000000003',
 '00000000-0000-0000-0000-000000000003',
 'Great tips! I would add: always check the service history if available. A car with documented service history is worth paying a bit more for.');

-- ── Blog Posts ────────────────────────────────────────────────

INSERT INTO blog_posts (author_id, title, slug, excerpt, content, category, is_published, is_featured, view_count, published_at) VALUES
('00000000-0000-0000-0000-000000000001',
 'Top 5 Most Reliable Cars in Pakistan 2024',
 'top-5-reliable-cars-pakistan-2024',
 'Looking for a dependable daily driver? We''ve analyzed 50,000+ listings to find the most reliable cars available in Pakistan.',
 'Full article content here...',
 'buying-guide', true, true, 12450,
 NOW() - INTERVAL '1 week'),

('00000000-0000-0000-0000-000000000001',
 'How to Avoid Car Fraud in Pakistan',
 'avoid-car-fraud-pakistan',
 'Our AI fraud detection catches thousands of suspicious listings. Here''s what to watch out for when buying a used car.',
 'Full article content here...',
 'safety', true, false, 8920,
 NOW() - INTERVAL '3 days'),

('00000000-0000-0000-0000-000000000001',
 'JazzCash vs EasyPaisa: Best Way to Pay for Your Car',
 'jazzcash-vs-easypaisa-car-payment',
 'Pakistan''s two biggest mobile wallets compared for automotive transactions.',
 'Full article content here...',
 'finance', true, false, 4230,
 NOW() - INTERVAL '1 day');

SELECT 'Forum extras loaded successfully.' AS status;
