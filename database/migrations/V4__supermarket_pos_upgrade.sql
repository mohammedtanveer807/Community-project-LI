-- =====================================================================
-- V4 Migration: Supermarket POS, Cash Register, GRN, Expiry & Held Bills
-- Additive migration ONLY — preserves all existing tables and records.
-- =====================================================================

-- 1. Extend products for supermarket retail (MRP, batch, mfg date, opening/reserved stock)
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS mrp DECIMAL(14,2),
  ADD COLUMN IF NOT EXISTS batch_number VARCHAR(80),
  ADD COLUMN IF NOT EXISTS manufacturing_date DATE,
  ADD COLUMN IF NOT EXISTS opening_stock INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS reserved_stock INTEGER NOT NULL DEFAULT 0;

UPDATE products SET mrp = selling_price WHERE mrp IS NULL;

-- 2. Extend customers with loyalty points & default discount %
ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS loyalty_points INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS default_discount_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00;

-- 3. Default 12 Supermarket Categories (idempotent)
INSERT INTO categories (name, slug, description, color, icon) VALUES
  ('Groceries', 'groceries', 'Everyday grocery essentials and pantry staples', '#10B981', 'ShoppingBasket'),
  ('Rice and Pulses', 'rice-and-pulses', 'Basmati, raw rice, dal, and whole pulses', '#059669', 'Wheat'),
  ('Fruits and Vegetables', 'fruits-and-vegetables', 'Fresh seasonal produce', '#84CC16', 'Apple'),
  ('Dairy Products', 'dairy-products', 'Milk, curd, paneer, butter, and cheese', '#38BDF8', 'Milk'),
  ('Beverages', 'beverages', 'Tea, coffee, juices, and soft drinks', '#F59E0B', 'Coffee'),
  ('Snacks', 'snacks', 'Biscuits, namkeen, chips, and confectionery', '#F97316', 'Cookie'),
  ('Personal Care', 'personal-care', 'Soaps, shampoos, oral care, and skincare', '#8B5CF6', 'Sparkles'),
  ('Home Care', 'home-care', 'Detergents, dishwash, and fabric softeners', '#06B6D4', 'Home'),
  ('Cleaning Products', 'cleaning-products', 'Floor cleaners, disinfectants, and tools', '#0EA5E9', 'SprayCan'),
  ('Stationery', 'stationery', 'Notebooks, pens, and office supplies', '#6366F1', 'PenTool'),
  ('Electronics', 'electronics', 'Chargers, bulbs, batteries, and accessories', '#2563EB', 'Cpu'),
  ('Household Items', 'household-items', 'Kitchen utilities, storage, and home goods', '#64748B', 'Package')
ON CONFLICT (slug) DO NOTHING;

-- 4. cash_registers / cashier_shifts
CREATE TABLE IF NOT EXISTS cash_registers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cashier_id UUID REFERENCES users(id) ON DELETE SET NULL,
    cashier_name VARCHAR(120) NOT NULL,
    opening_cash DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    cash_sales DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    upi_sales DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    card_sales DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    cash_expenses DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    cash_refunds DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    expected_cash DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    actual_cash DECIMAL(14,2),
    cash_difference DECIMAL(14,2),
    closing_balance DECIMAL(14,2),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED')),
    notes TEXT,
    opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_cash_registers_status ON cash_registers(status, opened_at DESC);

-- 5. held_bills (F8 Hold / F9 Retrieve)
CREATE TABLE IF NOT EXISTS held_bills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hold_ref VARCHAR(60) NOT NULL UNIQUE,
    cashier_id UUID REFERENCES users(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    cart_json JSONB NOT NULL,
    discount_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. goods_received_notes (GRN)
CREATE TABLE IF NOT EXISTS goods_received_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grn_number VARCHAR(60) NOT NULL UNIQUE,
    purchase_id UUID NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
    received_by UUID REFERENCES users(id) ON DELETE SET NULL,
    accepted_qty INTEGER NOT NULL DEFAULT 0,
    damaged_qty INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
