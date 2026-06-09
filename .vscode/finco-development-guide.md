---
inclusion: always
---

# FINCO API Portal — Development Steering Guide

## 1. Project Overview

FINCO is a client demo prototype of an API Portal with two core modules:
1. **Vendor Management** — CRUD for vendors with industry-grade master data
2. **API Management** — Vendor-scoped API catalogue with an n8n-style visual orchestration canvas

This is a **workable prototype** — not production. All API calls are **simulated**. No live external calls. Request/response data is stored in the database and replayed during demos.

**No authentication, no authorization, no RLS, no security layers.** This is a demo-only build.

---

## 2. Architecture & Tech Stack

### Stack
- **Frontend**: React 18+ with TypeScript, Vite
- **Database**: Local PostgreSQL (user has Postgres + pgAdmin installed)
- **API Layer**: Minimal Express.js server (~50 lines) — acts as a thin DB proxy, NOT business logic
- **Styling**: Tailwind CSS
- **Canvas/Flow Editor**: React Flow (reactflow) for the n8n-style orchestration canvas
- **UI Components**: shadcn/ui (built on Radix primitives)
- **State Management**: TanStack Query for server state, Zustand for canvas state
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React
- **Routing**: React Router v6
- **DB Client**: `pg` (node-postgres) on the Express server

### Design Decisions
- No auth — open access, prototype only
- Local Postgres — no cloud dependency, no Docker
- Thin Express server — just proxies DB calls, no business logic, no auth middleware
- Tables created via a single SQL script pasted into pgAdmin
- Simulated API execution — stored request/response pairs replayed on canvas "run"
- Frontend calls Express REST endpoints → Express runs SQL → returns JSON

### Theme & Branding
- Brand: FINCO
- Primary color: Deep blue (#1e3a5f range) with teal/cyan accents
- Dark sidebar, light content area
- Status badges: Green (Active), Red (Inactive), Yellow (Onboarding), Gray (Blacklisted/Deprecated)
- Clean, enterprise SaaS aesthetic — similar to Stripe Dashboard / Postman

### Project Structure
```
finco-portal/
├── server/
│   ├── index.js             # Express server (~50 lines, DB proxy)
│   └── db.js                # pg Pool config
├── public/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui primitives
│   │   ├── layout/          # Sidebar, TopBar, PageWrapper
│   │   ├── vendors/         # Vendor grid, forms, detail views
│   │   ├── apis/            # API grid, forms, detail views
│   │   └── canvas/          # Flow editor, custom nodes, node config panels
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── VendorList.tsx
│   │   ├── VendorDetail.tsx
│   │   ├── VendorForm.tsx
│   │   ├── ApiManagement.tsx       # Vendor cards/grid landing
│   │   ├── VendorApiDashboard.tsx  # APIs for a specific vendor
│   │   ├── ApiForm.tsx             # Create/Edit API metadata
│   │   └── ApiCanvas.tsx           # n8n-style flow editor (full page)
│   ├── lib/
│   │   ├── api.ts            # Axios/fetch wrapper for Express endpoints
│   │   ├── types.ts          # TypeScript interfaces for all entities
│   │   └── constants.ts      # Enums, dropdown option arrays
│   ├── hooks/                # Custom React hooks (useVendors, useApis, etc.)
│   ├── stores/               # Zustand stores (canvas node/edge state)
│   ├── App.tsx
│   └── main.tsx
├── sql/
│   └── init.sql              # Single SQL script — paste into pgAdmin to create everything
├── .env                      # DB connection: PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## 3. UI Flow & Navigation

### Sidebar Navigation
```
FINCO (logo)
├── Dashboard          → /
├── Vendor Management  → /vendors
├── API Management     → /api-management
└── Settings (placeholder)
```

### Screen Flow

#### Vendor Management
```
/vendors                → VendorList (data grid with search, filter, status badges)
/vendors/new            → VendorForm (multi-section add form)
/vendors/:id            → VendorDetail (read-only view with edit button)
/vendors/:id/edit       → VendorForm (pre-filled edit mode)
```

#### API Management
```
/api-management                     → ApiManagement (vendor cards/grid — shows all Active/Inactive vendors)
/api-management/:vendorId           → VendorApiDashboard (all APIs for that vendor + Create API button)
/api-management/:vendorId/apis/new  → ApiForm (metadata form with "Configure Flow" button)
/api-management/:vendorId/apis/:id  → ApiForm (edit mode)
/api-management/:vendorId/apis/:id/canvas → ApiCanvas (full-page n8n-style flow editor)
```

---

## 4. Data Models

### 4.1 Vendor Master

#### Table: `vendors`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | uuid (PK, auto) | Yes | |
| vendor_name | text | Yes | |
| vendor_legal_name | text | No | |
| vendor_type | text | Yes | Enum: api_provider, verification_partner, technology_vendor, consultant, other |
| vendor_category | text | No | Free text or predefined |
| status | text | Yes | Enum: active, inactive, blacklisted, onboarding |
| onboarding_date | date | No | |
| description | text | No | |
| contact_person_name | text | Yes | |
| contact_designation | text | No | |
| email | text | Yes | |
| phone | text | Yes | |
| alternate_phone | text | No | |
| support_email | text | No | |
| support_phone | text | No | |
| website_url | text | No | |
| address_line1 | text | Yes | |
| address_line2 | text | No | |
| city | text | Yes | |
| state | text | Yes | |
| country | text | Yes | |
| pincode | text | Yes | |
| pan_number | text | No | |
| gst_number | text | No | |
| cin | text | No | |
| msme_registered | boolean | No | Default false |
| contract_start_date | date | No | |
| contract_end_date | date | No | |
| nda_signed | boolean | No | Default false |
| compliance_status | text | No | Enum: pending, verified, expired |
| risk_rating | text | No | Enum: low, medium, high |
| payment_terms | text | No | Enum: net_30, net_45, custom |
| currency | text | No | Default: INR |
| bank_account_name | text | No | |
| bank_account_number | text | No | |
| ifsc_swift | text | No | |
| bank_name | text | No | |
| billing_email | text | No | |
| billing_contact_person | text | No | |
| services_provided | text[] | No | Array of service tags |
| api_integration_available | boolean | No | Default false |
| api_base_url | text | No | |
| sla_percentage | numeric | No | |
| rate_limit | integer | No | |
| pricing_model | text | No | Enum: per_api, subscription, volume_based |
| sandbox_available | boolean | No | Default false |
| production_access | boolean | No | Default false |
| vendor_owner | text | No | Internal user name |
| business_unit | text | No | |
| priority_vendor | boolean | No | Default false |
| tags | text[] | No | |
| remarks | text | No | |
| created_at | timestamptz | Yes | Auto |
| updated_at | timestamptz | Yes | Auto |

#### Vendor Form Sections (UI)
1. **Basic Information** — name, legal name, type, category, status, onboarding date, description
2. **Contact Details** — contact person, designation, email, phone, alternate phone, support email/phone, website
3. **Address** — line1, line2, city, state, country, pincode
4. **Compliance & Legal** — PAN, GST, CIN, MSME, contract dates, NDA, compliance status, risk rating
5. **Financial & Billing** — payment terms, currency, bank details, billing email/contact
6. **Service & API Details** — services provided, API integration, base URL, SLA, rate limit, pricing model, sandbox/production
7. **Internal** — vendor owner, business unit, priority, tags, remarks

#### Vendor Grid Columns (visible in list)
- Vendor Name
- Vendor Type
- Contact Person
- Email
- Status (badge)
- Risk Rating (optional badge)
- Actions (View / Edit)

---

### 4.2 API Master

#### Table: `apis`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | uuid (PK, auto) | Yes | |
| vendor_id | uuid (FK → vendors) | Yes | |
| api_name | text | Yes | |
| api_display_name | text | No | |
| api_category | text | No | Enum: kyc, bank_verification, document_verification, fraud, other |
| api_version | text | No | e.g. "v1.0" |
| description | text | No | |
| status | text | Yes | Enum: draft, active, inactive, deprecated |
| environment | text | No | Enum: sandbox, production |
| public_endpoint_url | text | No | Auto-generated or manual |
| http_method | text | No | Enum: GET, POST, PUT, PATCH, DELETE |
| auth_type | text | No | Enum: none, api_key, bearer_token |
| timeout_ms | integer | No | Default: 30000 |
| retry_policy | text | No | |
| idempotency_supported | boolean | No | Default false |
| rate_limit_enabled | boolean | No | Default false |
| requests_per_minute | integer | No | |
| requests_per_hour | integer | No | |
| requests_per_day | integer | No | |
| burst_limit | integer | No | |
| concurrency_limit | integer | No | |
| throttling_strategy | text | No | Enum: hard_stop, queue, sliding_window |
| pricing_model | text | No | Enum: per_call, tiered, subscription, free |
| cost_per_call | numeric | No | |
| currency | text | No | Default: INR |
| minimum_billing_unit | integer | No | |
| vendor_cost | numeric | No | What we pay the vendor |
| margin_percentage | numeric | No | |
| is_billable | boolean | No | Default true |
| billing_category | text | No | |
| expected_response_time_ms | integer | No | |
| sla_percentage | numeric | No | |
| alert_threshold | integer | No | |
| circuit_breaker_enabled | boolean | No | Default false |
| health_check_url | text | No | |
| is_critical | boolean | No | Default false |
| request_schema | jsonb | No | JSON schema for request |
| response_schema | jsonb | No | JSON schema for response |
| sample_request | jsonb | No | |
| sample_response | jsonb | No | |
| error_mapping_enabled | boolean | No | Default false |
| response_transformation_required | boolean | No | Default false |
| flow_id | text | No | Links to canvas flow |
| flow_version | text | No | |
| flow_data | jsonb | No | React Flow serialized nodes/edges |
| api_owner | text | No | |
| product_owner | text | No | |
| tags | text[] | No | |
| remarks | text | No | |
| created_at | timestamptz | Yes | Auto |
| updated_at | timestamptz | Yes | Auto |

#### API Form Sections (UI)
The API form has a "Configure Flow →" button that navigates to the canvas.

1. **Basic Info** — name, display name, vendor (auto if coming from vendor dashboard), category, version, description, status, environment
2. **Access & Endpoint** — endpoint URL, HTTP method, auth type, timeout, retry, idempotency
3. **Rate Limiting** — enabled toggle, RPM, RPH, RPD, burst, concurrency, throttling strategy
4. **Pricing & Billing** — pricing model, cost per call, currency, min billing unit, vendor cost, margin, billable, billing category
5. **SLA & Monitoring** — expected response time, SLA %, alert threshold, circuit breaker, health check URL, critical flag
6. **Request/Response** — request schema, response schema, sample request, sample response, error mapping, transformation flag

---

### 4.3 Canvas Flow Data

#### Table: `api_flows`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | uuid (PK, auto) | Yes | |
| api_id | uuid (FK → apis) | Yes | |
| flow_name | text | No | |
| nodes | jsonb | Yes | React Flow nodes array |
| edges | jsonb | Yes | React Flow edges array |
| version | text | No | |
| last_published_at | timestamptz | No | |
| is_draft | boolean | No | Default true |
| created_at | timestamptz | Yes | Auto |
| updated_at | timestamptz | Yes | Auto |

#### Table: `simulated_responses`

Stores pre-configured request/response pairs for demo simulation.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | uuid (PK, auto) | Yes | |
| api_id | uuid (FK → apis) | Yes | |
| node_id | text | Yes | The canvas node this belongs to |
| node_type | text | Yes | webhook, http_request, respond_webhook |
| request_data | jsonb | No | Simulated input |
| response_data | jsonb | No | Simulated output |
| status_code | integer | No | e.g. 200, 401, 500 |
| delay_ms | integer | No | Simulated latency |
| created_at | timestamptz | Yes | Auto |

---

## 5. Canvas System (n8n-style Flow Editor)

### Overview
The canvas is a full-page React Flow editor. It is NOT a generic workflow engine. It is a **controlled API orchestration canvas** with only these node types:

### Node Types (MVP — only these 4)

#### 1. Webhook Trigger (entry point — exactly 1 per flow)
- Always the first node
- Green accent color
- Icon: Webhook/Globe

**Config Panel Fields (when double-clicked):**

Tab 1 — Webhook:
- Webhook Name (text, auto-filled from API name)
- HTTP Method (dropdown: GET, POST, PUT, PATCH, DELETE — default POST)
- Webhook URL (read-only, auto-generated, copy button)
- Environment (dropdown: Sandbox, Production)

Tab 2 — Authentication:
- Auth Type (dropdown: None, API Key, Bearer Token)
- If API Key → show: Key Location (Header/Query Param), Header/Param Name (default: x-api-key)
- If Bearer → show: Token Source (Static/From Header)

Tab 3 — Options:
- Request Content Type (dropdown: application/json, application/xml — default JSON)
- Pass Through Mode (toggle, default ON)
- Timeout ms (number, default 30000, min 1000, max 120000)
- Enable Schema Validation (toggle, default OFF) → if ON show JSON editor for request schema
- Required Headers (key-value repeater)

#### 2. HTTP Request (1 or more per flow)
- Blue accent color
- Icon: Send/Arrow

**Config Panel Fields:**
- Node Name (text)
- HTTP Method (dropdown: GET, POST, PUT, PATCH, DELETE)
- URL (text input)
- Headers (key-value repeater)
- Query Parameters (key-value repeater)
- Request Body (JSON editor, shown for POST/PUT/PATCH)
- Authentication (dropdown: None, API Key, Bearer — inherit from webhook or override)
- Timeout ms (number)
- Retry on Failure (toggle + retry count)
- **Simulated Response** (JSON editor — THIS IS THE KEY FEATURE: pre-fill what this node "returns" during demo)
- Simulated Status Code (number, default 200)
- Simulated Delay ms (number, default 500)

#### 3. Respond to Webhook (exit point — exactly 1 per flow)
- Red/Orange accent color
- Icon: Reply/Check

**Config Panel Fields:**
- Response Body (JSON editor — the final response sent back)
- Status Code (number, default 200)
- Response Headers (key-value repeater)
- Response Content Type (dropdown, default application/json)

#### 4. Data Mapper / Transform (optional, between nodes)
- Purple accent color
- Icon: Shuffle/Transform

**Config Panel Fields:**
- Transform Name (text)
- Input Mapping (JSON path expressions or simple key mapping)
- Output Preview (read-only, shows transformed data)

### Canvas UI Layout
- Full page, no sidebar (sidebar collapses or hides)
- Top toolbar: Back button, Flow name, Save, Publish, Run Simulation, Zoom controls
- Left mini-panel: Draggable node palette (Webhook, HTTP Request, Transform, Respond)
- Center: React Flow canvas with grid background
- Right panel: Slides in when a node is double-clicked (node config panel, tabbed)
- Bottom: Execution log panel (collapsible) — shows simulated run results

### Canvas Behavior
- Nodes connect via edges (drag from output handle to input handle)
- Webhook must be first, Respond must be last
- HTTP Request nodes chain sequentially (output of one → input of next)
- "Run Simulation" button executes the flow using stored `simulated_responses` data
- Each node lights up green/red during simulation to show pass/fail
- Execution results shown in bottom panel

### Flow Execution Simulation Logic
1. Start at Webhook node → use its config as the entry
2. For each HTTP Request node in sequence → look up `simulated_responses` for that node_id
3. Pass simulated response_data as input to next node
4. If Transform node exists → apply mapping
5. End at Respond node → display final response
6. Show execution timeline with per-node latency

---

## 6. Development Phases

### Phase 1 — Foundation (Build First)
- [ ] Project scaffolding (Vite + React + TS + Tailwind + shadcn/ui)
- [ ] SQL init script (paste into pgAdmin — creates DB + all tables)
- [ ] Express server setup (server/index.js — thin REST proxy)
- [ ] Layout components (Sidebar, TopBar, PageWrapper)
- [ ] Routing setup
- [ ] API client (src/lib/api.ts) + basic CRUD hooks

### Phase 2 — Vendor Management
- [ ] Vendor list page (data grid with search, filter, status badges)
- [ ] Add Vendor form (multi-section, all fields from Section 4.1)
- [ ] Edit Vendor (pre-filled form)
- [ ] View Vendor detail page
- [ ] Delete vendor (soft delete or hard delete for prototype)

### Phase 3 — API Management Landing
- [ ] API Management page (vendor cards/grid showing Active + Inactive vendors)
- [ ] Vendor API Dashboard (list of APIs for selected vendor)
- [ ] Create API form (metadata — all fields from Section 4.2)
- [ ] Edit API form
- [ ] "Configure Flow →" button navigation

### Phase 4 — Canvas (Core Feature)
- [ ] React Flow setup with custom node types
- [ ] Webhook node + config panel
- [ ] HTTP Request node + config panel
- [ ] Respond to Webhook node + config panel
- [ ] Transform node + config panel (basic)
- [ ] Node palette (drag to add)
- [ ] Save/Load flow to Postgres (api_flows table)
- [ ] Simulated response storage + retrieval

### Phase 5 — Simulation Engine
- [ ] Run Simulation button
- [ ] Sequential node execution with simulated data
- [ ] Visual node status during run (green/red glow)
- [ ] Execution log panel
- [ ] Per-node timing display

### Phase 6 — Polish
- [ ] Dashboard page with summary stats (vendor count, API count, status breakdown)
- [ ] Seed data for demo (3-4 vendors, 5-6 APIs with pre-built flows)
- [ ] Error states and empty states
- [ ] Loading skeletons
- [ ] Responsive tweaks

---

## 7. Coding Standards & Conventions

### General
- TypeScript strict mode
- Functional components only
- All DB types defined in `src/lib/types.ts`
- All enum/dropdown options in `src/lib/constants.ts`
- Use `async/await` everywhere, no `.then()` chains
- No `any` types — use `unknown` if truly unknown

### Component Patterns
- Pages in `src/pages/` — route-level components only
- Reusable pieces in `src/components/{module}/`
- shadcn/ui components in `src/components/ui/` (installed via CLI)
- Forms use React Hook Form + Zod schemas
- Data fetching via TanStack Query custom hooks in `src/hooks/`
- API calls go through `src/lib/api.ts` → hits Express server → Postgres

### Naming
- Files: PascalCase for components (`VendorList.tsx`), camelCase for utils (`supabase.ts`)
- DB columns: snake_case
- TS interfaces: PascalCase (`Vendor`, `Api`, `ApiFlow`)
- Hooks: `useVendors()`, `useApi()`, `useCanvasStore()`
- Zustand stores: `useCanvasStore`, `useFlowStore`

### Canvas Specific
- Custom nodes in `src/components/canvas/nodes/`
- Node config panels in `src/components/canvas/panels/`
- Flow serialization: save React Flow `getNodes()` and `getEdges()` as JSON to `api_flows` table
- Zustand store for canvas state (selected node, panel open/close, simulation running)

---

## 8. Key UX Rules

- Vendor form: split into sections with tabs or accordion — never dump 25+ fields in one scroll
- API form: same sectioned approach, with prominent "Configure Flow →" button
- Canvas: full-page takeover, clean exit back to API form
- Status badges everywhere: color-coded, consistent
- Grid views: searchable, filterable, sortable
- All forms: proper validation messages, disabled submit until valid
- Empty states: friendly message + CTA ("No vendors yet — Add your first vendor")
- Loading: skeleton loaders, not spinners
