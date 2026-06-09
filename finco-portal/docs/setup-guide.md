# FINCO Portal — Setup Guide
## End-to-End: Unzip → Database → Seed → Run

---

## Prerequisites

Make sure the following are installed before you begin:

| Tool | Version | Check |
|---|---|---|
| Node.js | 22+ | `node -v` |
| npm | 10+ | `npm -v` |
| PostgreSQL | 14+ | `psql --version` |
| pgAdmin 4 | Any | (optional, for GUI) |

> PostgreSQL must be running locally on port **5432** before any of the steps below.

---

## Step 1 — Unzip the Files

You will have two zip files:

```
finco-portal.zip
sql.zip
```

Extract both into the same parent folder:

```
your-folder/
├── finco-portal/
└── sql/
```

---

## Step 2 — Create the Database

Open **pgAdmin** or a terminal with `psql`.

### Option A — pgAdmin (GUI)
1. Open pgAdmin → right-click **Databases** → **Create** → **Database**
2. Name it: `finco`
3. Owner: `postgres`
4. Click **Save**

### Option B — Terminal
```bash
psql -U postgres -c "CREATE DATABASE finco;"
```

---

## Step 3 — Run the SQL Scripts (in order)

Open pgAdmin → connect to the `finco` database → open the **Query Tool**.

Run each file **in this exact order** by opening it and clicking Execute (▶):

### 3.1 — Create all tables
```
sql/init.sql
```
This creates: `vendors`, `apis`, `api_flows`, `simulated_responses`

### 3.2 — Add credentials table
```
sql/credentials.sql
sql/credentials_v2.sql
```

### 3.3 — Add additional tables
```
sql/node_execution_data.sql
sql/api_usage_logs.sql
sql/api_test_logs.sql
```

### 3.4 — Apply schema alterations
```
sql/alter_api_subcategory.sql
```

### 3.5 — Seed vendor and API master data
```
sql/seed.sql
sql/seed_v2.sql
```

### 3.6 — Seed canvas flows
```
sql/seed_flows_all.sql
```

### 3.7 — Seed API test configurations
```
sql/seed_api_tests.sql
```

### 3.8 — Seed usage/analytics logs
```
sql/seed_usage_logs.sql
```

### 3.9 — Add verification_status column (recent addition)
Run this manually in the Query Tool:
```sql
ALTER TABLE vendors
ADD COLUMN IF NOT EXISTS verification_status text
CHECK (verification_status IN ('approved','rejected','pending','submitted','draft'));
```

> **Note:** `sql/clear.sql` is a destructive reset script — it drops all data. Do NOT run it during setup. Only use it if you want to wipe and re-seed.

---

## Step 4 — Configure Environment Variables

Inside the `finco-portal/` folder, open the `.env` file:

```
finco-portal/.env
```

Update it to match your local Postgres credentials:

```env
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=your_postgres_password_here
PGDATABASE=finco
```

---

## Step 5 — Install Dependencies

Open a terminal, navigate into the `finco-portal` folder, and run:

```bash
cd finco-portal
npm install
```

This installs all frontend and backend dependencies (React, Express, pg, etc.).

---

## Step 6 — Run the Project

You need **two terminal windows** running simultaneously.

### Terminal 1 — Backend API Server (Express + PostgreSQL)
```bash
cd finco-portal
npm run server
```

Expected output:
```
FINCO API server running on http://localhost:3001
```

### Terminal 2 — Frontend Dev Server (Vite + React)
```bash
cd finco-portal
npm run dev
```

Expected output:
```
VITE v8.x.x  ready in Xms
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

---

## Step 7 — Open the App

Open your browser and go to:

```
http://localhost:5173
```

You should see the FINCO Dashboard with seeded vendor and API data.

---

## Quick Reference — All URLs

| Page | URL |
|---|---|
| Dashboard | http://localhost:5173/ |
| Vendor Management | http://localhost:5173/vendors |
| Add Vendor | http://localhost:5173/vendors/new |
| Service Management | http://localhost:5173/service-management |
| Service Catalog | http://localhost:5173/service-catalog |
| Reports | http://localhost:5173/reports |
| API Server (health check) | http://localhost:3001/api/vendors |

---

## Troubleshooting

### "Cannot connect to database"
- Make sure PostgreSQL is running: open pgAdmin or run `pg_ctl status`
- Double-check `.env` credentials match your Postgres setup
- Confirm the `finco` database was created in Step 2

### "relation does not exist" error in browser console
- A SQL script was skipped or run out of order
- Re-run the missing script from Step 3 in pgAdmin

### Port 3001 already in use
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <pid> /F

# Mac/Linux
lsof -ti:3001 | xargs kill
```

### Port 5173 already in use
Vite will automatically try 5174, 5175, etc. Check the terminal output for the actual URL.

### npm install fails
Make sure you're on Node.js 22+:
```bash
node -v   # should show v22.x.x or higher
```

---

## File Structure Reference

```
finco-portal/
├── server/
│   ├── index.js        ← Express API server (run with: npm run server)
│   └── db.js           ← PostgreSQL connection pool
├── src/
│   ├── pages/          ← Route-level React components
│   ├── components/     ← Shared UI components
│   └── lib/            ← API client, types, constants
├── .env                ← Database credentials (edit this)
└── package.json        ← Scripts: dev, server, build

sql/
├── init.sql            ← Create all tables (run first)
├── credentials.sql     ← Credentials table
├── credentials_v2.sql  ← Credentials table updates
├── node_execution_data.sql
├── api_usage_logs.sql
├── api_test_logs.sql
├── alter_api_subcategory.sql
├── seed.sql            ← Core vendor + API seed data
├── seed_v2.sql         ← Additional seed data
├── seed_flows_all.sql  ← Canvas flow data
├── seed_api_tests.sql  ← API test configurations
├── seed_usage_logs.sql ← Analytics/usage data
└── clear.sql           ← ⚠️ DESTRUCTIVE — wipes all data
```
