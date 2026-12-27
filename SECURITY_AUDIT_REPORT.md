# STOCKPULSE — Security Audit & Hardening Report

**Application:** STOCKPULSE (INNOVEXA)  
**Live URL:** https://stockpulse-inventory-livid.vercel.app  
**Audit Date:** 2026-12-27  
**Scope:** Backend API, Authentication & RBAC, Payment & Billing Logic, Inventory Transactions, Database Schema & RLS, Frontend Security Headers & Static Scan.

> **Important Honesty Statement:** No software system is completely unhackable. Every finding below reflects real code inspected in this repository. Items marked **Hardened (Code Updated)** have been patched in source; items requiring live backend/Supabase runtime deployment (such as executing `V5__enterprise_security_hardening.sql` in Supabase and setting production secrets) are explicitly noted under **Remaining Risks & Operational Steps**.

---

## 1. Vulnerabilities Discovered & Remediated

| ID | Severity | Area | Finding | Fix Implemented | Status |
|---|---|---|---|---|---|
| **SEC-01** | **CRITICAL** | Authentication / RBAC (`AuthService.java`) | Public `/api/auth/register` accepted client-supplied `role: "ADMIN"` (CWE-269 privilege escalation). | Forced all public self-registrations to least-privilege `STAFF` role in both `AuthService.java` and standalone `frontend/lib/api.ts`. | **Hardened** |
| **SEC-02** | **CRITICAL** | Payment Integrity (`SaleService.java`) | `createSale()` trusted client-supplied `paymentStatus: "PAID"` and accepted split payments without reconciling `sum(splits) == grandTotal`. | Server now forces `PENDING` for non-cash digital payments until verified; strictly validates positive split amounts summing exactly to `grandTotal`. | **Hardened** |
| **SEC-03** | **HIGH** | Payment Webhooks | Missing HMAC-SHA256 webhook verification endpoint to confirm digital payment callbacks. | Added `PaymentWebhookController.java` (`POST /api/payments/webhook`) with constant-time `MessageDigest.isEqual` HMAC-SHA256 signature verification against `PAYMENT_WEBHOOK_SECRET`. | **Hardened** |
| **SEC-04** | **HIGH** | Secrets Management (`application.yml`) | Hardcoded fallback `JWT_SECRET` and default `postgres` DB password; 24-hour JWT expiry. | Removed hardcoded fallbacks (env vars mandatory), shortened default access token TTL to **15 minutes** (`900000` ms), disabled stacktrace/error message output. | **Hardened** |
| **SEC-05** | **HIGH** | Billing / Discounts (`SaleService.java`) | Uncapped order discounts allowed non-approver roles to discount up to 100% of an invoice; invoice numbers used `Math.random()`. | Capped discounts above 10% to `SUPER_ADMIN`, `ADMIN`, or `MANAGER`; blocked discounts exceeding subtotal; switched invoice number generation to `SecureRandom`. | **Hardened** |
| **SEC-06** | **HIGH** | Authorization (`SecurityConfig.java`) | Missing explicit `/api/admin/**` → `SUPER_ADMIN`, `/api/inventory/*` mutations → `SUPER_ADMIN`/`ADMIN`/`MANAGER`, `/api/sales/*/return` → `SUPER_ADMIN`/`ADMIN`/`MANAGER`, and `DELETE /api/sales/**` deny rules. | Enforced strict RBAC route matchers in `SecurityConfig.java`; increased BCrypt cost factor to **12**. | **Hardened** |
| **SEC-07** | **HIGH** | Revoked Sessions (`JwtAuthenticationFilter.java`) | Filter did not verify `isEnabled()` / `isAccountNonLocked()` on each request, allowing blocked users to reuse unexpired JWTs. | Added active/unlocked account checks inside `JwtAuthenticationFilter.java`. | **Hardened** |
| **SEC-08** | **HIGH** | Database Security (Supabase PostgreSQL) | Missing Row Level Security (RLS) enforcement, append-only audit triggers, idempotency ledger, and webhook event deduplication tables. | Created `database/migrations/V5__enterprise_security_hardening.sql` enabling `FORCE ROW LEVEL SECURITY` with default-deny `anon` policies, immutable audit triggers, `idempotency_keys`, `payment_webhook_events`, `security_audit_logs`, and `CHECK` constraints (`current_stock >= 0`, `amount >= 0`). | **Migration Ready** |
| **SEC-09** | **MEDIUM** | Information Disclosure (`GlobalExceptionHandler.java`) | Returned raw `ex.getMessage()` on HTTP 500 errors, risking internal DB/path leakage. | Replaced with opaque reference ID (`Reference: XXXXXXXX`) and server-side structured logging only. | **Hardened** |
| **SEC-10** | **MEDIUM** | Brute-Force / Abuse (`RateLimitFilter.java`) | No API rate limiting on login/register/forgot-password or pagination size caps. | Added sliding-window `RateLimitFilter` (15 req/min auth, 180 req/min API, `X-Request-Id` header) and capped `page size <= 100` in `SaleController` and `InventoryController`. | **Hardened** |
| **SEC-11** | **MEDIUM** | Password Policy & User Enumeration (`AuthService.java`) | Min password length was 6; forgot-password returned 404 on unknown email and did not exclude the Super Admin email. | Enforced 8+ char strong password regex (upper, lower, digit, symbol), uniform forgot-password response, and excluded `mohammedtanveer0049@gmail.com` from public reset. | **Hardened** |
| **SEC-12** | **MEDIUM** | Web Security Headers (`next.config.ts`, `SecurityConfig.java`) | Missing CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`. | Added hardened HTTP security headers in both `next.config.ts` (`poweredByHeader: false`) and Spring Security; replaced wildcard CORS headers with an explicit allowlist. | **Hardened** |

---

## 2. Static Frontend Security Scan

Command executed across `frontend/app/**`, `frontend/components/**`, and `frontend/lib/**`:
- `dangerouslySetInnerHTML`: **0 matches**
- `innerHTML`: **0 matches**
- `eval(`: **0 matches**
- `SUPABASE_SERVICE` / `service_role`: **0 matches**
- Super Admin password (`mohammedtanveer0049@gmail.com`): **Not present anywhere in frontend source.**
- Note: `frontend/lib/api.ts` retains two non-privileged demo seed accounts (`admin@stockpulse.in` / `staff@stockpulse.in`) solely for standalone browser-only preview mode when `NEXT_PUBLIC_API_URL` is unset.

---

## 3. Domain Security Status

- **Payment Security:** Server-authoritative pricing, GST, discount caps, exact split reconciliation, `PENDING` status for unverified digital payments, HMAC-SHA256 webhook verifier, and `payment_webhook_events` + `idempotency_keys` schema ready.
- **Authentication & Admin Protection:** BCrypt cost 12, 15-min JWT default, strict `SUPER_ADMIN` protection on `/api/admin/**`, blocked-account rejection on every request, no self-registration privilege escalation, uniform forgot-password response, per-IP rate limiting.
- **Database Security:** `V5__enterprise_security_hardening.sql` adds `FORCE ROW LEVEL SECURITY` across all 25 tables, revokes `anon` write access, adds non-negative stock/payment constraints, and creates append-only immutability triggers for audit & inventory ledgers.
- **API & Web Security:** `@Valid` DTO checks, bounded pagination (`size <= 100`), explicit CORS headers, CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, safe 500 error responses.

---

## 4. Remaining Risks & Recommended Next Steps

1. **Execute `V5__enterprise_security_hardening.sql` in Supabase SQL Editor** after taking a database snapshot/backup.
2. **Deploy the Java Spring Boot backend** with required production env vars (`SUPABASE_DB_URL`, `SUPABASE_DB_USERNAME`, `SUPABASE_DB_PASSWORD`, `JWT_SECRET` [256-bit random], `ADMIN_INITIAL_PASSWORD`, `PAYMENT_WEBHOOK_SECRET`, `FRONTEND_ORIGIN`) and set `NEXT_PUBLIC_API_URL` on Vercel.
3. **Refresh Token Rotation & HttpOnly Cookies:** Migrate browser auth storage from bearer header tokens to short-lived access tokens + rotated `HttpOnly; Secure; SameSite=Strict` refresh cookies once the live backend is connected on a matching domain/proxy.
4. **Database Lock & Idempotency Wiring:** Add `@Lock(LockModeType.PESSIMISTIC_WRITE)` on `ProductRepository.findByIdForUpdate()` and persist `Idempotency-Key` records from `POST /api/sales` headers into the new `idempotency_keys` table.
5. **Automated CI Testing:** Run `mvn test`, OWASP Dependency-Check (`mvn org.owasp:dependency-check-maven:check`), and authenticated staging DAST tests against the live backend URL. (Maven is not installed in the current Windows sandbox environment, so backend compilation/unit tests could not be executed locally.)
6. **Optional MFA (TOTP):** Enable authenticator-app MFA for `SUPER_ADMIN` (`mohammedtanveer0049@gmail.com`) in the live backend environment.
