-- =====================================================================
-- V3 Migration: Live User Sessions, Activity Logs, Admin Audit Logs
-- Additive migration ONLY — preserves all existing tables and data.
-- =====================================================================

-- 1. Add account_status column to existing users table if not present
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
  CHECK (account_status IN ('ACTIVE', 'BLOCKED'));

-- 2. Ensure SUPER_ADMIN role exists without duplicating existing roles
INSERT INTO roles (id, name, description)
VALUES ('11111111-1111-1111-1111-111111111100', 'SUPER_ADMIN', 'Authorized Super Administrator for INNOVEXA StockPulse Admin Portal')
ON CONFLICT (name) DO NOTHING;

-- 3. user_sessions (tracks authenticated active sessions & expiry)
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id VARCHAR(120) NOT NULL UNIQUE,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_active ON user_sessions(revoked, expires_at);

-- 4. user_activity (audit trail of logins, logouts, heartbeats, registrations)
CREATE TABLE IF NOT EXISTS user_activity (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    activity_type VARCHAR(40) NOT NULL,
    details TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_activity_user ON user_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_created ON user_activity(created_at DESC);

-- 5. admin_audit_logs (immutable record of admin actions)
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(60) NOT NULL,
    details TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_admin ON admin_audit_logs(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_logs(created_at DESC);

-- Attach updated_at trigger to user_sessions
DROP TRIGGER IF EXISTS set_updated_at ON user_sessions;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON user_sessions
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
