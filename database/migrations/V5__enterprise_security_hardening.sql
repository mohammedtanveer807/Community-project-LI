-- ============================================================================
-- StockPulse (INNOVEXA) — Migration V5: Enterprise Security Hardening
-- Safe, additive migration: preserves all existing records and tables.
-- ============================================================================

-- 1. Ensure strict RBAC roles exist
INSERT INTO roles (name, description) VALUES
    ('SUPER_ADMIN', 'Primary authorized administrator with unrestricted governance access'),
    ('ADMIN', 'Business administrator'),
    ('MANAGER', 'Store manager: products, stock, purchases, sales, reports'),
    ('CASHIER', 'POS cashier: billing, barcode scanning, permitted receipts'),
    ('STAFF', 'General staff with explicitly assigned operational permissions')
ON CONFLICT (name) DO NOTHING;

-- 2. Account lockout & brute-force protection columns on users
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS failed_login_attempts INT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;

-- 3. Idempotency key support on sales (prevents duplicate billing/stock deduction)
ALTER TABLE sales
    ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128);

CREATE UNIQUE INDEX IF NOT EXISTS idx_sales_idempotency_key
    ON sales (idempotency_key)
    WHERE idempotency_key IS NOT NULL;

-- 4. Dedicated idempotency ledger
CREATE TABLE IF NOT EXISTS idempotency_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idempotency_key VARCHAR(128) NOT NULL UNIQUE,
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    endpoint VARCHAR(120) NOT NULL,
    request_hash VARCHAR(64) NOT NULL,
    resource_id UUID,
    status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours')
);
CREATE INDEX IF NOT EXISTS idx_idempotency_expires_at ON idempotency_keys(expires_at);

-- 5. Verified payment gateway webhook event ledger (prevents replay/duplicates)
CREATE TABLE IF NOT EXISTS payment_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(64) NOT NULL,
    event_id VARCHAR(128) NOT NULL,
    order_ref VARCHAR(128),
    payment_ref VARCHAR(128),
    amount DECIMAL(14,2),
    currency VARCHAR(8) DEFAULT 'INR',
    signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
    payload_hash VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PROCESSED',
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_webhook_provider_event UNIQUE (provider, event_id)
);

-- 6. Tamper-resistant security audit log table
CREATE TABLE IF NOT EXISTS security_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id VARCHAR(64),
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(255),
    actor_role VARCHAR(64),
    action VARCHAR(100) NOT NULL,
    target_type VARCHAR(64),
    target_id VARCHAR(128),
    result VARCHAR(32) NOT NULL, -- SUCCESS, DENIED, FAILURE
    ip_address VARCHAR(64),
    details TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sec_audit_created_at ON security_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sec_audit_action ON security_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_sec_audit_actor ON security_audit_logs(actor_email);

-- 7. Immutability triggers (append-only audit & financial ledgers)
CREATE OR REPLACE FUNCTION prevent_audit_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Audit and financial ledger records are immutable (% on %)', TG_OP, TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_immutable_security_audit ON security_audit_logs;
CREATE TRIGGER trg_immutable_security_audit
    BEFORE UPDATE OR DELETE ON security_audit_logs
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_modification();

DROP TRIGGER IF EXISTS trg_immutable_admin_audit ON admin_audit_logs;
CREATE TRIGGER trg_immutable_admin_audit
    BEFORE UPDATE OR DELETE ON admin_audit_logs
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_modification();

DROP TRIGGER IF EXISTS trg_immutable_inventory_tx ON inventory_transactions;
CREATE TRIGGER trg_immutable_inventory_tx
    BEFORE UPDATE OR DELETE ON inventory_transactions
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_modification();

-- 8. Row Level Security (RLS): Restrict direct browser/Supabase-anon access.
-- All sensitive reads/writes MUST flow through the authenticated backend service.
DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'users', 'roles', 'categories', 'products', 'suppliers', 'customers',
        'inventory_transactions', 'purchases', 'purchase_items', 'sales',
        'sale_items', 'payments', 'invoices', 'returns', 'notifications',
        'business_settings', 'user_sessions', 'user_activity', 'admin_audit_logs',
        'cash_registers', 'held_bills', 'goods_received_notes',
        'idempotency_keys', 'payment_webhook_events', 'security_audit_logs'
    ]
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = tbl) THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
            EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY;', tbl);
            -- Drop any overly permissive policies if present
            EXECUTE format('DROP POLICY IF EXISTS deny_anon_all ON public.%I;', tbl);
            EXECUTE format('CREATE POLICY deny_anon_all ON public.%I FOR ALL TO anon USING (false) WITH CHECK (false);', tbl);
        END IF;
    END LOOP;
END $$;

-- 9. Revoke direct table write grants from public/anon roles (least privilege)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
        REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE
            public.users, public.roles, public.sales, public.sale_items,
            public.payments, public.invoices, public.returns,
            public.inventory_transactions, public.security_audit_logs,
            public.admin_audit_logs, public.payment_webhook_events,
            public.business_settings, public.idempotency_keys
        FROM authenticated;
    END IF;
END $$;

-- 10. Non-negative stock constraint safeguard
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_non_negative_stock'
    ) THEN
        ALTER TABLE products ADD CONSTRAINT chk_products_non_negative_stock CHECK (current_stock >= 0);
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_payments_positive_amount'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT chk_payments_positive_amount CHECK (amount >= 0);
    END IF;
END $$;
