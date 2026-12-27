# StockPulse Setup & Deployment Guide

## Prerequisites
- **Node.js** 18+ (npm 10+)
- **Java JDK** 17 or 21
- **Apache Maven** 3.9+
- **Supabase** account (PostgreSQL)

## Step 1: Supabase Database Setup
1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Open **SQL Editor → New Query**.
3. Paste the contents of `database/schema.sql` and run it.
4. Paste the contents of `database/seed.sql` and run it to populate realistic demo data.
5. Copy your JDBC connection details from **Project Settings → Database → Connection string (JDBC)**.

## Step 2: Run the Backend Locally
```bash
cd backend
cp .env.example .env
# Edit .env with your Supabase credentials
```
On Windows PowerShell:
```powershell
$env:SUPABASE_DB_URL="jdbc:postgresql://db.YOUR_REF.supabase.co:5432/postgres?sslmode=require"
$env:SUPABASE_DB_USERNAME="postgres"
$env:SUPABASE_DB_PASSWORD="YOUR_PASSWORD"
$env:JWT_SECRET="your-strong-random-64-char-secret-key"
mvn spring-boot:run
```
Verify the health endpoint: `GET http://localhost:8080/api/health`.

## Step 3: Run the Frontend Locally
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Visit `http://localhost:3000` in your browser.

## Deployment Notes
- **Frontend:** Deploy `frontend/` to Vercel with `NEXT_PUBLIC_API_URL` pointing to your hosted backend URL.
- **Backend:** Deploy `backend/` as a Docker container or Spring Boot service on Render/Railway/Fly.io with `FRONTEND_ORIGIN` set to your Vercel domain.
- **Database:** Hosted on Supabase PostgreSQL with SSL required (`sslmode=require`).
- Never expose database credentials or `JWT_SECRET` in the frontend.
