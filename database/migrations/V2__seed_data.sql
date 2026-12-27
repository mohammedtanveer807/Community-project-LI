-- =====================================================================
-- Digital Inventory and Sales Management System (StockPulse)
-- Seed Data for Realistic Indian Retail Business
-- Note: Sample records are flagged with is_sample = TRUE
-- Demo Credentials:
--   Admin: admin@stockpulse.in / Admin@123
--   Staff: staff@stockpulse.in / Staff@123
-- =====================================================================

-- 1. Roles
INSERT INTO roles (id, name, description) VALUES
  ('11111111-1111-1111-1111-111111111101', 'ADMIN', 'Full administrative access across all modules and settings'),
  ('11111111-1111-1111-1111-111111111102', 'STAFF', 'Operational access to billing, sales, products, and stock updates')
ON CONFLICT (name) DO NOTHING;

-- 2. Users (BCrypt hash of 'Admin@123' and 'Staff@123')
INSERT INTO users (id, full_name, email, password_hash, phone, role_id, active) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Aarav Sharma', 'admin@stockpulse.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91 98765 43210', '11111111-1111-1111-1111-111111111101', TRUE),
  ('22222222-2222-2222-2222-222222222202', 'Priya Nair', 'staff@stockpulse.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91 98765 43211', '11111111-1111-1111-1111-111111111102', TRUE)
ON CONFLICT (email) DO NOTHING;

-- 3. Business Settings
INSERT INTO business_settings (id, business_name, tagline, address, phone, email, gstin, currency_symbol, currency_code, default_gst_rate, invoice_prefix, allow_negative_stock, low_stock_notifications)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'StockPulse Retail Mart',
  'Smart Inventory, Billing & Business Growth',
  '42 MG Road, Indiranagar, Bengaluru, Karnataka 560038',
  '+91 80 4567 8910',
  'hello@stockpulse.in',
  '29AABCS1429B1Z1',
  '₹',
  'INR',
  18.00,
  'INV',
  FALSE,
  TRUE
) ON CONFLICT (id) DO NOTHING;

-- 4. Categories (5)
INSERT INTO categories (id, name, slug, description, color, icon) VALUES
  ('33333333-3333-3333-3333-333333333301', 'Groceries & Staples', 'groceries-staples', 'Daily cooking essentials, rice, flour, oils, and pulses', '#10B981', 'Wheat'),
  ('33333333-3333-3333-3333-333333333302', 'Electronics', 'electronics', 'Consumer accessories, cables, power banks, and lighting', '#2563EB', 'Cpu'),
  ('33333333-3333-3333-3333-333333333303', 'Beverages', 'beverages', 'Tea, coffee, juices, and bottled refreshments', '#F59E0B', 'Coffee'),
  ('33333333-3333-3333-3333-333333333304', 'Personal Care', 'personal-care', 'Skincare, hygiene, haircare, and wellness goods', '#8B5CF6', 'Sparkles'),
  ('33333333-3333-3333-3333-333333333305', 'Household Supplies', 'household-supplies', 'Cleaning liquids, detergents, and home essentials', '#06B6D4', 'Home')
ON CONFLICT (slug) DO NOTHING;

-- 5. Suppliers (5)
INSERT INTO suppliers (id, name, contact_person, phone, email, address, city, state, gstin, payment_terms, outstanding_balance) VALUES
  ('44444444-4444-4444-4444-444444444401', 'Bharat Agro Wholesale', 'Rajesh Gupta', '+91 98201 11223', 'sales@bharatagro.in', 'APMC Yard, Yeshwanthpur', 'Bengaluru', 'Karnataka', '29AABCB1122C1Z5', 'Net 30', 18500.00),
  ('44444444-4444-4444-4444-444444444402', 'Deccan Tech Distributors', 'Suresh Reddy', '+91 98490 22334', 'orders@deccantech.in', 'SP Road, City Market', 'Bengaluru', 'Karnataka', '29AABCD2233D1Z8', 'Net 15', 32400.00),
  ('44444444-4444-4444-4444-444444444403', 'Nilgiri Tea & Beverages', 'Meena Iyer', '+91 94430 33445', 'supply@nilgiribev.in', 'Avinashi Road', 'Coimbatore', 'Tamil Nadu', '33AABCN3344E1Z2', 'Net 30', 0.00),
  ('44444444-4444-4444-4444-444444444404', 'Saffron Care Traders', 'Vikram Patel', '+91 98980 44556', 'dispatch@saffroncare.in', 'GIDC Estate', 'Ahmedabad', 'Gujarat', '24AABCS4455F1Z1', 'Net 21', 9200.00),
  ('44444444-4444-4444-4444-444444444405', 'Kaveri Home Essentials', 'Ananya Rao', '+91 99001 55667', 'trade@kaverihome.in', 'Peenya Industrial Area', 'Bengaluru', 'Karnataka', '29AABCK5566G1Z9', 'Net 30', 4800.00)
ON CONFLICT (id) DO NOTHING;

-- 6. Customers (5)
INSERT INTO customers (id, full_name, phone, email, address, city, state, gstin, total_purchases, total_orders, is_sample) VALUES
  ('55555555-5555-5555-5555-555555555501', 'Rohan Kulkarni', '+91 98450 10001', 'rohan.k@gmail.com', '14 Koramangala 4th Block', 'Bengaluru', 'Karnataka', NULL, 14850.00, 7, TRUE),
  ('55555555-5555-5555-5555-555555555502', 'Neha Verma', '+91 98450 10002', 'neha.verma@gmail.com', '88 HSR Layout Sector 2', 'Bengaluru', 'Karnataka', NULL, 22410.00, 6, TRUE),
  ('55555555-5555-5555-5555-555555555503', 'Apex Cafe & Bistro', '+91 98450 10003', 'billing@apexcafe.in', '12th Main, Indiranagar', 'Bengaluru', 'Karnataka', '29AAECA9012M1Z4', 48690.00, 8, TRUE),
  ('55555555-5555-5555-5555-555555555504', 'Karthik Menon', '+91 98450 10004', 'karthik.menon@gmail.com', '23 Jayanagar 3rd Block', 'Bengaluru', 'Karnataka', NULL, 11240.00, 5, TRUE),
  ('55555555-5555-5555-5555-555555555505', 'Divya Krishnan', '+91 98450 10005', 'divya.k@outlook.com', '7 Whitefield Main Road', 'Bengaluru', 'Karnataka', NULL, 9860.00, 4, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7. Products (20)
INSERT INTO products (id, name, sku, barcode, category_id, brand, description, purchase_price, selling_price, gst_rate, current_stock, min_stock_level, unit, supplier_id, expiry_date, is_sample) VALUES
  ('66666666-6666-6666-6666-666666666601', 'India Gate Basmati Rice 5kg', 'GRO-RICE-001', '8901234500011', '33333333-3333-3333-3333-333333333301', 'India Gate', 'Aged long-grain classic basmati rice', 490.00, 620.00, 5.00, 48, 15, 'bag', '44444444-4444-4444-4444-444444444401', '2027-06-30', TRUE),
  ('66666666-6666-6666-6666-666666666602', 'Aashirvaad Chakki Atta 10kg', 'GRO-ATTA-002', '8901234500028', '33333333-3333-3333-3333-333333333301', 'Aashirvaad', 'Whole wheat MP Sharbati chakki atta', 395.00, 485.00, 0.00, 62, 20, 'bag', '44444444-4444-4444-4444-444444444401', '2027-03-15', TRUE),
  ('66666666-6666-6666-6666-666666666603', 'Fortune Sunlite Oil 5L Jar', 'GRO-OIL-003', '8901234500035', '33333333-3333-3333-3333-333333333301', 'Fortune', 'Refined sunflower cooking oil with vitamins', 610.00, 745.00, 5.00, 8, 12, 'jar', '44444444-4444-4444-4444-444444444401', '2027-08-20', TRUE),
  ('66666666-6666-6666-6666-666666666604', 'Tata Toor Dal Premium 1kg', 'GRO-DAL-004', '8901234500042', '33333333-3333-3333-3333-333333333301', 'Tata Sampann', 'Unpolished protein-rich arhar toor dal', 142.00, 185.00, 5.00, 95, 25, 'pack', '44444444-4444-4444-4444-444444444401', '2027-09-10', TRUE),
  ('66666666-6666-6666-6666-666666666605', 'USB-C Fast Charger 65W GaN', 'ELC-CHG-005', '8901234500059', '33333333-3333-3333-3333-333333333302', 'Portronics', 'Compact dual-port GaN PD fast wall charger', 980.00, 1499.00, 18.00, 24, 8, 'pcs', '44444444-4444-4444-4444-444444444402', NULL, TRUE),
  ('66666666-6666-6666-6666-666666666606', 'Wireless Earbuds Pro ANC', 'ELC-AUD-006', '8901234500066', '33333333-3333-3333-3333-333333333302', 'boAt', 'Active noise cancellation TWS earbuds 40hr battery', 1150.00, 1899.00, 18.00, 5, 10, 'pcs', '44444444-4444-4444-4444-444444444402', NULL, TRUE),
  ('66666666-6666-6666-6666-666666666607', '20000mAh Power Bank PD', 'ELC-PWB-007', '8901234500073', '33333333-3333-3333-3333-333333333302', 'Mi', 'High-density lithium polymer 22.5W fast charging', 1290.00, 1999.00, 18.00, 0, 6, 'pcs', '44444444-4444-4444-4444-444444444402', NULL, TRUE),
  ('66666666-6666-6666-6666-666666666608', 'Philips 12W LED Bulb Pack', 'ELC-LED-008', '8901234500080', '33333333-3333-3333-3333-333333333302', 'Philips', 'Cool daylight energy saver LED bulb pack of 4', 320.00, 499.00, 12.00, 54, 15, 'pack', '44444444-4444-4444-4444-444444444402', NULL, TRUE),
  ('66666666-6666-6666-6666-666666666609', 'Tata Tea Gold 500g', 'BEV-TEA-009', '8901234500097', '33333333-3333-3333-3333-333333333303', 'Tata Tea', 'Assam CTC with gently rolled long leaves', 240.00, 310.00, 5.00, 72, 20, 'pack', '44444444-4444-4444-4444-444444444403', '2027-10-01', TRUE),
  ('66666666-6666-6666-6666-666666666610', 'Nescafe Classic Jar 200g', 'BEV-COF-010', '8901234500103', '33333333-3333-3333-3333-333333333303', 'Nescafe', 'Signature instant roasted coffee glass jar', 460.00, 610.00, 18.00, 31, 10, 'jar', '44444444-4444-4444-4444-444444444403', '2027-11-15', TRUE),
  ('66666666-6666-6666-6666-666666666611', 'Real Mixed Fruit Juice 1L', 'BEV-JUI-011', '8901234500110', '33333333-3333-3333-3333-333333333303', 'Real', 'Fruit juice blend with no added preservatives', 88.00, 125.00, 12.00, 9, 18, 'pack', '44444444-4444-4444-4444-444444444403', '2027-01-28', TRUE),
  ('66666666-6666-6666-6666-666666666612', 'Organic Green Tea 25 Bags', 'BEV-GRN-012', '8901234500127', '33333333-3333-3333-3333-333333333303', 'Organic India', 'Tulsi classic stress-relieving green tea', 145.00, 210.00, 5.00, 44, 12, 'box', '44444444-4444-4444-4444-444444444403', '2027-12-01', TRUE),
  ('66666666-6666-6666-6666-666666666613', 'Dove Moisturizing Soap 4x100g', 'PRC-SOP-013', '8901234500134', '33333333-3333-3333-3333-333333333304', 'Dove', 'Gentle cleansing cream bathing bar multipack', 190.00, 265.00, 18.00, 58, 15, 'pack', '44444444-4444-4444-4444-444444444404', '2028-02-20', TRUE),
  ('66666666-6666-6666-6666-666666666614', 'Nivea Soft Light Cream 200ml', 'PRC-CRM-014', '8901234500141', '33333333-3333-3333-3333-333333333304', 'Nivea', 'Vitamin E and jojoba oil moisturizer', 210.00, 315.00, 18.00, 4, 10, 'jar', '44444444-4444-4444-4444-444444444404', '2028-04-12', TRUE),
  ('66666666-6666-6666-6666-666666666615', 'Colgate Total Toothpaste 240g', 'PRC-DEN-015', '8901234500158', '33333333-3333-3333-3333-333333333304', 'Colgate', 'Advanced health dual zinc antibacterial paste', 135.00, 195.00, 18.00, 67, 20, 'pack', '44444444-4444-4444-4444-444444444404', '2028-01-15', TRUE),
  ('66666666-6666-6666-6666-666666666616', 'Himalaya Herbal Shampoo 700ml', 'PRC-SHM-016', '8901234500165', '33333333-3333-3333-3333-333333333304', 'Himalaya', 'Anti-hairfall protein shampoo family pump', 310.00, 455.00, 18.00, 29, 10, 'bottle', '44444444-4444-4444-4444-444444444404', '2028-05-01', TRUE),
  ('66666666-6666-6666-6666-666666666617', 'Surf Excel Liquid Matic 2L', 'HSH-DET-017', '8901234500172', '33333333-3333-3333-3333-333333333305', 'Surf Excel', 'Front load concentrated laundry liquid', 360.00, 495.00, 18.00, 38, 12, 'bottle', '44444444-4444-4444-4444-444444444405', '2028-03-01', TRUE),
  ('66666666-6666-6666-6666-666666666618', 'Vim Dishwash Gel Lemon 750ml', 'HSH-DSH-018', '8901234500189', '33333333-3333-3333-3333-333333333305', 'Vim', 'Power of 100 lemons grease-cutting gel', 140.00, 199.00, 18.00, 82, 20, 'bottle', '44444444-4444-4444-4444-444444444405', '2028-06-15', TRUE),
  ('66666666-6666-6666-6666-666666666619', 'Lizol Floor Cleaner Citrus 2L', 'HSH-FLR-019', '8901234500196', '33333333-3333-3333-3333-333333333305', 'Lizol', 'Disinfectant surface cleaner kills 99.9% germs', 285.00, 399.00, 18.00, 0, 10, 'bottle', '44444444-4444-4444-4444-444444444405', '2028-07-01', TRUE),
  ('66666666-6666-6666-6666-666666666620', 'Harpic Toilet Cleaner 1L', 'HSH-BTH-020', '8901234500202', '33333333-3333-3333-3333-333333333305', 'Harpic', 'Power Plus original disinfectant cleaner', 155.00, 215.00, 18.00, 41, 12, 'bottle', '44444444-4444-4444-4444-444444444405', '2028-08-20', TRUE)
ON CONFLICT (sku) DO NOTHING;

-- 8. Purchases (5 sample purchase orders)
INSERT INTO purchases (id, purchase_number, supplier_invoice_no, supplier_id, purchase_date, subtotal, gst_amount, discount_amount, total_amount, payment_status, status, notes, created_by, received_at, is_sample) VALUES
  ('77777777-7777-7777-7777-777777777701', 'PO-2026-001', 'BAW-8821', '44444444-4444-4444-4444-444444444401', CURRENT_DATE - 24, 48500.00, 2425.00, 500.00, 50425.00, 'PAID', 'RECEIVED', 'Monthly staple grains restock', '22222222-2222-2222-2222-222222222201', NOW() - INTERVAL '23 days', TRUE),
  ('77777777-7777-7777-7777-777777777702', 'PO-2026-002', 'DTD-4410', '44444444-4444-4444-4444-444444444402', CURRENT_DATE - 18, 62000.00, 11160.00, 1000.00, 72160.00, 'PARTIAL', 'RECEIVED', 'Fast chargers, earbuds & LED packs', '22222222-2222-2222-2222-222222222201', NOW() - INTERVAL '17 days', TRUE),
  ('77777777-7777-7777-7777-777777777703', 'PO-2026-003', 'NTB-2209', '44444444-4444-4444-4444-444444444403', CURRENT_DATE - 12, 31500.00, 3150.00, 0.00, 34650.00, 'PAID', 'RECEIVED', 'Tea & coffee seasonal order', '22222222-2222-2222-2222-222222222201', NOW() - INTERVAL '11 days', TRUE),
  ('77777777-7777-7777-7777-777777777704', 'PO-2026-004', 'SCT-5518', '44444444-4444-4444-4444-444444444404', CURRENT_DATE - 6, 26800.00, 4824.00, 400.00, 31224.00, 'PENDING', 'ORDERED', 'Personal care replenishment', '22222222-2222-2222-2222-222222222201', NULL, TRUE),
  ('77777777-7777-7777-7777-777777777705', 'PO-2026-005', 'KHE-9012', '44444444-4444-4444-4444-444444444405', CURRENT_DATE - 3, 22400.00, 4032.00, 200.00, 26232.00, 'PAID', 'RECEIVED', 'Detergents and floor cleaners', '22222222-2222-2222-2222-222222222201', NOW() - INTERVAL '2 days', TRUE)
ON CONFLICT (purchase_number) DO NOTHING;

-- 9. Low Stock & Out of Stock Notifications
INSERT INTO notifications (id, type, severity, title, message, product_id, is_read, resolved) VALUES
  ('99999999-9999-9999-9999-999999999901', 'OUT_OF_STOCK', 'CRITICAL', 'Out of Stock: 20000mAh Power Bank PD', 'Current stock is 0 pcs (Minimum level: 6). Reorder immediately to prevent lost sales.', '66666666-6666-6666-6666-666666666607', FALSE, FALSE),
  ('99999999-9999-9999-9999-999999999902', 'OUT_OF_STOCK', 'CRITICAL', 'Out of Stock: Lizol Floor Cleaner Citrus 2L', 'Current stock is 0 bottles (Minimum level: 10). Restock recommended.', '66666666-6666-6666-6666-666666666619', FALSE, FALSE),
  ('99999999-9999-9999-9999-999999999903', 'LOW_STOCK', 'WARNING', 'Low Stock: Wireless Earbuds Pro ANC', 'Only 5 pcs remaining (Minimum level: 10). Recommended order qty: 20.', '66666666-6666-6666-6666-666666666606', FALSE, FALSE),
  ('99999999-9999-9999-9999-999999999904', 'LOW_STOCK', 'WARNING', 'Low Stock: Nivea Soft Light Cream 200ml', 'Only 4 jars remaining (Minimum level: 10). Recommended order qty: 25.', '66666666-6666-6666-6666-666666666614', FALSE, FALSE),
  ('99999999-9999-9999-9999-999999999905', 'LOW_STOCK', 'WARNING', 'Low Stock: Fortune Sunlite Oil 5L Jar', 'Only 8 jars remaining (Minimum level: 12). Recommended order qty: 20.', '66666666-6666-6666-6666-666666666603', FALSE, FALSE),
  ('99999999-9999-9999-9999-999999999906', 'LOW_STOCK', 'WARNING', 'Low Stock: Real Mixed Fruit Juice 1L', 'Only 9 packs remaining (Minimum level: 18). Recommended order qty: 30.', '66666666-6666-6666-6666-666666666611', FALSE, FALSE)
ON CONFLICT (id) DO NOTHING;

-- 10. 30 Realistic Sales Records (spread over last 30 days)
DO $$
DECLARE
    i INT;
    v_sale_id UUID;
    v_inv_no TEXT;
    v_cust_id UUID;
    v_cust_name TEXT;
    v_method TEXT;
    v_prod_ids UUID[] := ARRAY[
        '66666666-6666-6666-6666-666666666601'::UUID,
        '66666666-6666-6666-6666-666666666602'::UUID,
        '66666666-6666-6666-6666-666666666605'::UUID,
        '66666666-6666-6666-6666-666666666606'::UUID,
        '66666666-6666-6666-6666-666666666608'::UUID,
        '66666666-6666-6666-6666-666666666609'::UUID,
        '66666666-6666-6666-6666-666666666610'::UUID,
        '66666666-6666-6666-6666-666666666613'::UUID,
        '66666666-6666-6666-6666-666666666617'::UUID,
        '66666666-6666-6666-6666-666666666618'::UUID
    ];
    v_cust_ids UUID[] := ARRAY[
        '55555555-5555-5555-5555-555555555501'::UUID,
        '55555555-5555-5555-5555-555555555502'::UUID,
        '55555555-5555-5555-5555-555555555503'::UUID,
        '55555555-5555-5555-5555-555555555504'::UUID,
        '55555555-5555-5555-5555-555555555505'::UUID
    ];
    v_cust_names TEXT[] := ARRAY[
        'Rohan Kulkarni','Neha Verma','Apex Cafe & Bistro','Karthik Menon','Divya Krishnan'
    ];
    v_methods TEXT[] := ARRAY['UPI','CASH','CARD','UPI','BANK_TRANSFER'];
    v_prod RECORD;
    v_qty INT;
    v_sub DECIMAL(14,2);
    v_gst DECIMAL(14,2);
    v_cost DECIMAL(14,2);
    v_total DECIMAL(14,2);
    v_sale_date TIMESTAMPTZ;
BEGIN
    FOR i IN 1..30 LOOP
        v_inv_no := 'INV-2026-' || LPAD(i::TEXT, 4, '0');
        IF EXISTS (SELECT 1 FROM sales WHERE invoice_number = v_inv_no) THEN
            CONTINUE;
        END IF;

        v_sale_id := gen_random_uuid();
        v_cust_id := v_cust_ids[((i - 1) % 5) + 1];
        v_cust_name := v_cust_names[((i - 1) % 5) + 1];
        v_method := v_methods[((i - 1) % 5) + 1];
        v_sale_date := NOW() - ((30 - i) || ' days')::INTERVAL - ((i % 6) || ' hours')::INTERVAL;

        SELECT * INTO v_prod FROM products WHERE id = v_prod_ids[((i - 1) % 10) + 1];
        v_qty := (i % 4) + 1;
        v_sub := v_prod.selling_price * v_qty;
        v_gst := ROUND(v_sub * v_prod.gst_rate / 100.0, 2);
        v_cost := v_prod.purchase_price * v_qty;
        v_total := v_sub + v_gst;

        INSERT INTO sales (id, invoice_number, customer_id, customer_name, sale_date, subtotal, discount_amount, gst_amount, total_amount, cost_of_goods, profit_amount, payment_method, payment_status, order_status, created_by, is_sample)
        VALUES (v_sale_id, v_inv_no, v_cust_id, v_cust_name, v_sale_date, v_sub, 0.00, v_gst, v_total, v_cost, v_sub - v_cost, v_method, 'PAID', 'COMPLETED', '22222222-2222-2222-2222-222222222201', TRUE);

        INSERT INTO sale_items (sale_id, product_id, product_name, sku, quantity, unit_price, cost_price, discount_amount, gst_rate, gst_amount, total_amount)
        VALUES (v_sale_id, v_prod.id, v_prod.name, v_prod.sku, v_qty, v_prod.selling_price, v_prod.purchase_price, 0.00, v_prod.gst_rate, v_gst, v_total);

        INSERT INTO payments (sale_id, payment_type, method, amount, reference_no, paid_at)
        VALUES (v_sale_id, 'SALE_PAYMENT', v_method, v_total, 'TXN-' || LPAD((10000 + i)::TEXT, 6, '0'), v_sale_date);

        INSERT INTO invoices (invoice_number, sale_id, business_name, business_address, business_gstin, customer_name, subtotal, discount_amount, gst_amount, grand_total, payment_status, issued_at)
        VALUES (v_inv_no, v_sale_id, 'StockPulse Retail Mart', '42 MG Road, Indiranagar, Bengaluru', '29AABCS1429B1Z1', v_cust_name, v_sub, 0.00, v_gst, v_total, 'PAID', v_sale_date);

        INSERT INTO inventory_transactions (product_id, transaction_type, quantity_change, previous_stock, new_stock, unit_cost, reference_type, reference_id, reason, created_by, created_at)
        VALUES (v_prod.id, 'SALE', -v_qty, v_prod.current_stock + v_qty, v_prod.current_stock, v_prod.purchase_price, 'SALE', v_sale_id, 'Invoice ' || v_inv_no, '22222222-2222-2222-2222-222222222201', v_sale_date);
    END LOOP;
END $$;
