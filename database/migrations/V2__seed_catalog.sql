-- =====================================================================
-- V2: Initial Catalog Seed Data (MySQL 8.4)
-- =====================================================================

INSERT INTO categories (name, description, image_url) VALUES
('Electronics', 'Smartphones, audio gear, wearables, and productivity tech', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'),
('Fashion & Apparel', 'Contemporary menswear, womenswear, footwear, and everyday essentials', 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80'),
('Home & Living', 'Minimalist lighting, ergonomic furniture, and smart kitchenware', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'),
('Books & Stationery', 'Engineering handbooks, notebooks, and desk organization tools', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'),
('Sports & Fitness', 'Training gear, yoga mats, hydration bottles, and outdoor equipment', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80');

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Sony WH-1000XM5 Wireless ANC Headphones', 'ELEC-ANC-001', 'Sony',
       'Industry-leading dual-processor active noise cancellation, 30-hour battery life, multipoint Bluetooth 5.2, and ultra-soft synthetic leather earcups built for all-day focus.',
       29990.00, 15.00, 28, 4.85, 412,
       'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Electronics';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Keychron K2 Pro Mechanical Keyboard', 'ELEC-KBD-002', 'Keychron',
       'Hot-swappable wireless QMK/VIA mechanical keyboard with PBT double-shot keycaps, tactile brown switches, white backlight, and macOS/Windows dual layout support.',
       10999.00, 12.00, 34, 4.78, 265,
       'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Electronics';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Garmin Venu 3 AMOLED Fitness Smartwatch', 'ELEC-WTC-003', 'Garmin',
       'Bright 1.4-inch AMOLED touchscreen smartwatch with 14-day battery, heart rate & sleep coaching, built-in GPS, and on-wrist voice calling.',
       38990.00, 10.00, 14, 4.72, 189,
       'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Electronics';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Anker 737 GaNPrime 120W USB-C Charger', 'ELEC-CHG-004', 'Anker',
       'Compact 3-port GaN wall charger capable of fast-charging laptops, tablets, and phones simultaneously with ActiveShield 2.0 temperature monitoring.',
       6499.00, 20.00, 52, 4.65, 340,
       'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Electronics';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Nordic Minimalist Merino Overshirt', 'FASH-JKT-005', 'AetherWear',
       'Breathable midweight merino-cotton blend overshirt tailored for smart-casual layering with corozo nut buttons and reinforced cuffs.',
       4499.00, 18.00, 40, 4.60, 128,
       'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Fashion & Apparel';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Velocity Knit Running Sneakers', 'FASH-SHU-006', 'StrideLab',
       'Lightweight engineered-mesh running shoes featuring dual-density responsive foam midsole and high-abrasion rubber outsole for daily road mileage.',
       5999.00, 25.00, 22, 4.55, 214,
       'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Fashion & Apparel';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Heritage Canvas Commuter Backpack 22L', 'FASH-BAG-007', 'NomadPack',
       'Water-resistant waxed canvas backpack with padded 16-inch laptop sleeve, hidden passport pocket, and breathable luggage pass-through panel.',
       3799.00, 10.00, 6, 4.74, 176,
       'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Fashion & Apparel';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Lumina Architect LED Desk Lamp', 'HOME-LMP-008', 'Lumina',
       'Stepless dimmable aluminum desk lamp with CRI 95+ eye-care illumination, adjustable color temperature (2700K-6500K), and weighted anodized base.',
       3499.00, 15.00, 31, 4.68, 95,
       'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Home & Living';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Artisan Ceramic Pour-Over Coffee Set', 'HOME-COF-009', 'KintoCraft',
       'Hand-glazed stoneware dripper and 600ml server crafted for clean, aromatic pour-over extraction with heat-retaining double-rim carafe.',
       2499.00, 5.00, 19, 4.81, 143,
       'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Home & Living';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Designing Data-Intensive Applications (Hardcover)', 'BOOK-SYS-010', 'O''Reilly Media',
       'Essential engineering reference on distributed systems, replication, partitioning, consensus, batch and stream processing architectures.',
       2299.00, 10.00, 45, 4.95, 620,
       'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Books & Stationery';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'DotGrid Hardcover Developer Journal (2-Pack)', 'BOOK-NTB-011', 'PaperCraft',
       '120 GSM fountain-pen-friendly ivory dotted pages, lay-flat Smyth-sewn binding, numbered index, and dual ribbon bookmarks.',
       899.00, 0.00, 75, 4.70, 88,
       'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Books & Stationery';

INSERT INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'ProGrip 6mm Natural Rubber Yoga Mat', 'SPRT-YOG-012', 'ZenMove',
       'Non-slip open-cell natural rubber surface with laser-etched alignment lines and carry strap for high-intensity studio or home sessions.',
       2799.00, 15.00, 4, 4.66, 112,
       'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Sports & Fitness';
