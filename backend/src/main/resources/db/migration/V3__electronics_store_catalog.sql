-- =====================================================================
-- V3: Convert SuryaMart Catalog to Electronics-Only Store (Non-Destructive)
-- Preserves all existing category, product, cart, and order history rows.
-- =====================================================================

ALTER TABLE categories
    ADD COLUMN active TINYINT(1) NOT NULL DEFAULT 1 AFTER image_url;

CREATE INDEX idx_categories_active_name ON categories (active, name);

INSERT IGNORE INTO categories (name, description, image_url, active) VALUES
('Mobiles & Smartphones', '5G flagship smartphones, foldable phones, and mobile devices', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80', 1),
('Laptops & Computers', 'Ultrabooks, creator workstations, gaming laptops, and desktops', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', 1),
('Tablets', 'iPads, Android productivity tablets, and digital e-readers', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80', 1),
('Headphones & Earbuds', 'Wireless ANC headphones, studio cans, and true wireless earbuds', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', 1),
('Speakers & Audio', 'Bluetooth speakers, soundbars, and desktop studio monitors', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', 1),
('Smartwatches & Wearables', 'AMOLED smartwatches, GPS fitness trackers, and health wearables', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', 1),
('Cameras & Accessories', 'Mirrorless cameras, prime lenses, gimbals, and action cams', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', 1),
('Televisions & Home Entertainment', '4K OLED/QLED smart TVs, projectors, and streaming devices', 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80', 1),
('Computer Accessories', 'Mechanical keyboards, ergonomic mice, USB-C hubs, and monitors', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80', 1),
('Gaming Accessories', 'Pro controllers, mechanical gaming pads, and low-latency headsets', 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=800&q=80', 1),
('Chargers, Cables & Power Banks', 'GaN fast chargers, high-capacity power banks, and braided USB-C cables', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', 1),
('Networking Devices', 'Wi-Fi 6E routers, mesh systems, and gigabit network switches', 'https://images.unsplash.com/photo-1606904825846-647eb07f5be2?auto=format&fit=crop&w=800&q=80', 1);

-- Reassign existing V2 electronic products into dedicated electronics categories
UPDATE products p
JOIN categories c ON c.name = 'Headphones & Earbuds'
SET p.category_id = c.id
WHERE p.sku = 'ELEC-ANC-001';

UPDATE products p
JOIN categories c ON c.name = 'Computer Accessories'
SET p.category_id = c.id
WHERE p.sku = 'ELEC-KBD-002';

UPDATE products p
JOIN categories c ON c.name = 'Smartwatches & Wearables'
SET p.category_id = c.id
WHERE p.sku = 'ELEC-WTC-003';

UPDATE products p
JOIN categories c ON c.name = 'Chargers, Cables & Power Banks'
SET p.category_id = c.id
WHERE p.sku = 'ELEC-CHG-004';

-- Soft-deactivate non-electronic categories and broad catch-all category without deleting records
UPDATE categories
SET active = 0
WHERE name IN ('Electronics', 'Fashion & Apparel', 'Home & Living', 'Books & Stationery', 'Sports & Fitness');

-- Soft-deactivate non-electronic V2 demo products without deleting records
UPDATE products
SET active = 0, featured = 0
WHERE sku IN (
    'FASH-JKT-005',
    'FASH-SHU-006',
    'FASH-BAG-007',
    'HOME-LMP-008',
    'HOME-COF-009',
    'BOOK-SYS-010',
    'BOOK-NTB-011',
    'SPRT-YOG-012'
);

-- Seed electronics-only demo products across all electronics categories
INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Samsung Galaxy S24 Ultra 5G (256GB)', 'ELEC-MOB-005', 'Samsung',
       '6.8-inch Dynamic AMOLED 2X QHD+ display, titanium frame, Snapdragon 8 Gen 3 processor, integrated S Pen, and 200MP quad telephoto camera system.',
       129999.00, 12.00, 18, 4.88, 520,
       'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Mobiles & Smartphones';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Apple iPhone 16 Pro (256GB)', 'ELEC-MOB-006', 'Apple',
       'Grade 5 titanium design powered by the A18 Pro chip, 6.3-inch Super Retina XDR ProMotion display, 4K 120fps Dolby Vision video, and Camera Control.',
       119900.00, 5.00, 15, 4.91, 418,
       'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Mobiles & Smartphones';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Apple MacBook Air 15-inch M3 (16GB / 512GB)', 'ELEC-LPT-007', 'Apple',
       'Fanless aluminum ultrabook with Apple M3 8-core CPU, 10-core GPU, 15.3-inch Liquid Retina display, MagSafe 3 charging, and up to 18-hour battery life.',
       134900.00, 10.00, 11, 4.92, 310,
       'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Laptops & Computers';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'ASUS ROG Zephyrus G14 OLED Laptop', 'ELEC-LPT-008', 'ASUS',
       '14-inch 3K 120Hz Nebula OLED creator and gaming laptop with Ryzen 9 processor, RTX 4060 GPU, 16GB LPDDR5X RAM, and 1TB PCIe 4.0 NVMe SSD.',
       149990.00, 14.00, 7, 4.79, 174,
       'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Laptops & Computers';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Apple iPad Air 11-inch M2 Wi-Fi (128GB)', 'ELEC-TAB-009', 'Apple',
       '11-inch Liquid Retina display with P3 wide color, Apple M2 chip, landscape 12MP Ultra Wide front camera, Wi-Fi 6E, and Apple Pencil Pro support.',
       59900.00, 8.00, 24, 4.84, 215,
       'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Tablets';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Apple AirPods Pro (2nd Gen) USB-C', 'ELEC-EAR-010', 'Apple',
       'H2-powered active noise cancellation, Adaptive Audio, Personalized Spatial Audio, MagSafe USB-C charging case, and IP54 dust and sweat resistance.',
       24900.00, 15.00, 38, 4.87, 640,
       'https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Headphones & Earbuds';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Marshall Acton III Bluetooth Home Speaker', 'ELEC-SPK-011', 'Marshall',
       'Room-filling stereo acoustic architecture with outward-angled tweeters, Dynamic Loudness tuning, Bluetooth 5.2, and 3.5mm auxiliary input.',
       31999.00, 18.00, 16, 4.76, 152,
       'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Speakers & Audio';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Sony Alpha ZV-E10 Mirrorless Vlog Camera Kit', 'ELEC-CAM-012', 'Sony',
       '24.2MP APS-C Exmor CMOS sensor, E PZ 16-50mm OSS power zoom lens, fast hybrid Eye AF, directional 3-capsule mic, and 4K oversampled video.',
       61490.00, 11.00, 9, 4.74, 198,
       'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Cameras & Accessories';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'LG C4 55-inch 4K Evo OLED Smart TV', 'ELEC-TV-013', 'LG',
       'Self-lit 4K OLED evo panel powered by alpha 9 AI Processor Gen7, Dolby Vision & Atmos, 144Hz VRR gaming support, and four HDMI 2.1 ports.',
       139990.00, 20.00, 6, 4.89, 287,
       'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Televisions & Home Entertainment';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Logitech MX Master 3S Wireless Mouse', 'ELEC-MOU-014', 'Logitech',
       '8000 DPI Darkfield glass-tracking sensor, quiet tactile clicks, MagSpeed electromagnetic scroll wheel, and multi-device Flow across 3 systems.',
       9995.00, 15.00, 42, 4.86, 490,
       'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Computer Accessories';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Sony DualSense Edge Wireless Gaming Controller', 'ELEC-GAM-015', 'Sony',
       'Customizable pro controller with replaceable stick modules, remappable back buttons, adjustable trigger stops, and braided USB-C locking cable.',
       18990.00, 10.00, 19, 4.71, 204,
       'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80', 1, 1
FROM categories c WHERE c.name = 'Gaming Accessories';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'Anker Prime 20000mAh 200W Power Bank', 'ELEC-PWR-016', 'Anker',
       'Airline-safe 20,000mAh smart power bank delivering 200W total output across dual USB-C PD 3.1 ports and one USB-A port with live OLED watt display.',
       11999.00, 16.00, 29, 4.80, 312,
       'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Chargers, Cables & Power Banks';

INSERT IGNORE INTO products (category_id, name, sku, brand, description, price, discount_percentage, stock_quantity, rating, review_count, image_url, featured, active)
SELECT c.id, 'TP-Link Archer AXE75 Tri-Band Wi-Fi 6E Router', 'ELEC-NET-017', 'TP-Link',
       'AXE5400 tri-band gigabit router unlocking the interference-free 6 GHz band, 1.7 GHz quad-core CPU, 6 high-gain antennas, and OneMesh support.',
       14999.00, 14.00, 21, 4.69, 163,
       'https://images.unsplash.com/photo-1606904825846-647eb07f5be2?auto=format&fit=crop&w=900&q=80', 0, 1
FROM categories c WHERE c.name = 'Networking Devices';
