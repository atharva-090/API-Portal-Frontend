---
inclusion: manual
---

# FINCO — HTTP Request Node Functional Specification

> Reference: n8n HTTP Request node ([docs.n8n.io](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/))
> This doc describes the popup UI, all options, and behavior for the FINCO HTTP Request node on the canvas.

---

## 1. Popup Layout (3-Panel Structure)

When the user double-clicks an HTTP Request node on the canvas, a full-width centered popup opens with a 3-panel layout:

```
┌──────────────────────────────────────────────────────────────────────────┐
│  [← Back]   HTTP Request   [Parameters | Settings]   [Execute] [Docs] X │
├────────────┬──────────────────────────────────┬──────────────────────────┤
│            │                                  │                          │
│   INPUT    │         PARAMETERS               │        OUTPUT            │
│            │                                  │                          │
│  Shows     │  Method, URL, Auth,              │  Shows execution         │
│  previous  │  Query Params, Headers,          │  result or               │
│  node's    │  Body, Options                   │  "No output data"        │
│  output    │                                  │                          │
│            │                                  │  After "Execute step"    │
│  Schema /  │                                  │  shows response in       │
│  Table /   │                                  │  Schema/Table/JSON       │
│  JSON      │                                  │  views                   │
│  views     │                                  │                          │
├────────────┴──────────────────────────────────┴──────────────────────────┤
│  (bottom)  "set mock data" link  |  status bar                          │
└──────────────────────────────────────────────────────────────────────────┘
```

### Top Bar
- Left: Orange icon (Send arrow) in rounded square + node name (editable inline)
- Center: `Parameters` / `Settings` tab toggle (pill-style, same as Webhook popup)
- Right: `Execute step` button (green), `Docs` link (external icon), `X` close button

### Left Panel — INPUT
- Shows the output of the previous connected node
- 3 view modes: Schema | Table | JSON (tab toggle at top of panel)
- If no previous node connected: "No input data" placeholder
- For FINCO prototype: shows the Webhook node's config data as simulated input

### Center Panel — PARAMETERS
- Main configuration area (scrollable)
- All fields described in Section 2 below

### Right Panel — OUTPUT
- Before execution: "No output data" with "Execute step" prompt
- After execution: Shows the response in Schema | Table | JSON views
- For FINCO prototype: shows the simulated response data
- Bottom of panel: "set mock data" link to manually define mock output

---

## 2. Parameters Tab — All Fields

### 2.1 Method (dropdown)
- Options: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`
- Default: `GET`
- Displayed as colored badge (same as node badge on canvas)

### 2.2 URL (text input)
- Full URL input with placeholder: `https://api.example.com/v1/resource`
- Supports expression mode (not needed for FINCO prototype)

### 2.3 Authentication (dropdown)
- Top-level options:
  - `None` (default)
  - `Predefined Credential Type` → shows a secondary dropdown to pick from saved credential types
  - `Generic Credential Type` → shows sub-dropdown with:
    - Basic Auth
    - Custom Auth
    - Digest Auth
    - Header Auth
    - OAuth1 API
    - OAuth2 API
    - Query Auth

- When a credential type is selected, a **Credential selector** appears below:
  - Dropdown showing existing credentials of that type
  - `Create new credential` option at top (opens CredentialModal — same as Webhook panel)
  - Warning icon if no credential selected

#### FINCO Supported Auth Types
Full Generic Credential Type support (all stored in `credentials` table):
- **None** — no auth
- **Basic Auth** — username + password
- **Custom Auth** — JSON object defining headers, body, and/or query string params for auth
- **Digest Auth** — username + password (digest challenge-response)
- **Header Auth** — header name + header value
- **Bearer Auth** — token string
- **OAuth1 API** — authorization URL, access token URL, consumer key, consumer secret, request token URL, signature method (HMAC-SHA1/SHA256/SHA512)
- **OAuth2 API** — grant type (Authorization Code / Client Credentials / PKCE), authorization URL, access token URL, client ID, client secret, scope, auth type (Header/Body)
- **Query Auth** — query parameter name + value
- **API Key** — key name, key value, location (header/query)
- **JWT Auth** — secret + algorithm (our custom addition)

We skip only: Predefined Credential Type (not relevant for prototype — we don't have third-party integrations).

### 2.4 Send Query Parameters (toggle)
- Default: OFF
- When ON, shows specification mode:
  - `Using Fields Below` — key/value repeater (Add Parameter button)
  - `Using JSON` — JSON text editor
- Each row: Name (text) + Value (text) + delete button

### 2.5 Send Headers (toggle)
- Default: OFF
- When ON, shows specification mode:
  - `Using Fields Below` — key/value repeater
  - `Using JSON` — JSON text editor
- Dropdown at top: `Specify Headers` with options above
- Each row: Name (text) + Value (text) + delete button

### 2.6 Send Body (toggle)
- Default: OFF (hidden for GET/HEAD/DELETE by default, shown for POST/PUT/PATCH)
- When ON, shows `Body Content Type` dropdown:

#### Body Content Types:
1. **Form URLencoded** (`application/x-www-form-urlencoded`)
   - Specify mode: `Using Fields Below` or `Using Single Field`
   - Fields Below: Name/Value repeater
   - Single Field: single text input with `key1=val1&key2=val2` format

2. **Form-Data** (`multipart/form-data`)
   - Parameter Type selector per row: `Form Data` or `n8n Binary File`
   - Form Data: Name/Value pairs
   - Binary File: Name + Input Data Field Name
   - (FINCO: skip binary file, just do Form Data key/value pairs)

3. **JSON** (`application/json`)
   - Specify mode: `Using Fields Below` or `Using JSON`
   - Fields Below: Name/Value repeater
   - Using JSON: JSON text editor (monospace, syntax highlighted)

4. **Raw**
   - Content Type input (text, default: `text/plain`)
   - Body text editor (monospace)

5. **n8n Binary File**
   - (FINCO: skip this, not relevant for prototype)

#### FINCO Simplification
Support: JSON (primary), Form URLencoded, Raw. Skip Form-Data binary and n8n Binary File.

---

## 3. Options Section (collapsible, at bottom of Parameters)

Clicking "Add Option" reveals available options. Each can be toggled on individually:

### 3.1 Array Format in Query Parameters
- Only visible when Send Query Parameters is ON
- Options: `No Brackets`, `Brackets Only`, `Brackets with Indices`
- FINCO: skip (not needed for prototype)

### 3.2 Batching
- Items per Batch (number)
- Batch Interval (ms, number)
- FINCO: skip

### 3.3 Ignore SSL Issues (toggle)
- Default: OFF
- FINCO: include as simple toggle

### 3.4 Lowercase Headers (toggle)
- Default: ON
- FINCO: skip

### 3.5 Redirects
- Follow Redirects (toggle, default ON)
- Max Redirects (number, default 21)
- FINCO: include as simple toggle + number

### 3.6 Response
- Include Response Headers and Status (toggle)
- Never Error (toggle) — return success regardless of status code
- Response Format: `Autodetect` | `File` | `JSON` | `Text`
- FINCO: include Response Format dropdown + Never Error toggle

### 3.7 Pagination
- Pagination Mode: `Off` | `Update Parameter in Each Request` | `Response Contains Next URL`
- FINCO: skip (not needed for prototype)

### 3.8 Proxy
- Proxy URL (text)
- FINCO: skip

### 3.9 Timeout
- Timeout in milliseconds (number)
- FINCO: include

---

## 4. Settings Tab

### 4.1 Node Name
- Text input, editable
- Updates the node label on canvas

### 4.2 Node Color
- Color picker or preset swatches
- FINCO: skip (keep orange default)

### 4.3 Notes
- Multiline text area for developer notes
- FINCO: include

### 4.4 Execute Once
- Toggle — run only once regardless of input items
- FINCO: skip

### 4.5 Retry on Fail
- Toggle + Max Retries (number) + Wait Between Retries (ms)
- FINCO: include toggle + max retries

### 4.6 Timeout
- Node-level timeout (ms)
- FINCO: include (same as Options timeout, show in both places)

---

## 5. Import cURL Button

- Located at top of Parameters tab (small button/link)
- Opens a modal with:
  - Large text area: "Paste your cURL command here"
  - `Import` button + `Cancel` button
- On import: parses the cURL command and populates Method, URL, Headers, Body, Auth fields
- FINCO: include this feature — it's a nice demo touch

---

## 6. Execute Step / Simulation

### n8n Behavior
- "Execute step" button runs just this node with the input from the previous node
- Shows result in OUTPUT panel

### FINCO Behavior (Simulated)
- "Execute step" button triggers simulation for this single node
- Uses the `simulated_responses` table data for this node
- Shows the simulated response in the OUTPUT panel
- Node on canvas briefly glows green/red based on status code
- "set mock data" link at bottom of OUTPUT panel opens a JSON editor to define/edit the simulated response inline

---

## 7. FINCO-Specific: Simulated Response Section

In addition to the standard n8n fields, our HTTP Request node has a dedicated section at the bottom of Parameters:

### Simulated Response (collapsible section, red header)
- **Response Body** (JSON editor) — the mock response this node returns during simulation
- **Status Code** (number, default 200)
- **Simulated Delay** (ms, number, default 500) — artificial latency during simulation run

This data is saved to the `simulated_responses` table when the flow is saved.

---

## 8. Database Impact

### Existing Tables — Modifications Needed

#### `credentials` table — New columns required for additional auth types:

```sql
-- Custom Auth
custom_auth_json    TEXT,           -- JSON string: { headers: {}, body: {}, qs: {} }

-- Digest Auth (reuses username + password columns already present)

-- OAuth1
oauth1_authorization_url   TEXT,
oauth1_access_token_url    TEXT,
oauth1_consumer_key        TEXT,
oauth1_consumer_secret     TEXT,
oauth1_request_token_url   TEXT,
oauth1_signature_method    TEXT DEFAULT 'HMAC-SHA1',  -- HMAC-SHA1, HMAC-SHA256, HMAC-SHA512

-- OAuth2
oauth2_grant_type          TEXT DEFAULT 'authorization_code',  -- authorization_code, client_credentials, pkce
oauth2_authorization_url   TEXT,
oauth2_access_token_url    TEXT,
oauth2_client_id           TEXT,
oauth2_client_secret       TEXT,
oauth2_scope               TEXT,
oauth2_auth_type           TEXT DEFAULT 'header',  -- header, body

-- Query Auth
query_auth_name            TEXT,
query_auth_value           TEXT,
```

- `simulated_responses` — already stores per-node mock data (no changes)
- `api_flows` — stores node/edge data, node.data holds all config fields (no changes)

---

## 9. Node Data Schema (stored in flow_data)

```typescript
interface HttpRequestNodeData {
  label: string;
  
  // Core
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';
  url: string;
  
  // Authentication
  authType: 'none' | 'basic_auth' | 'custom_auth' | 'digest_auth' | 'header_auth' | 'bearer_auth' | 'oauth1' | 'oauth2' | 'query_auth' | 'api_key' | 'jwt_auth';
  credentialId?: string;
  
  // Query Parameters
  sendQueryParams: boolean;
  queryParamsMode: 'fields' | 'json';
  queryParams: Array<{ name: string; value: string }>;
  queryParamsJson: string;
  
  // Headers
  sendHeaders: boolean;
  headersMode: 'fields' | 'json';
  headers: Array<{ name: string; value: string }>;
  headersJson: string;
  
  // Body
  sendBody: boolean;
  bodyContentType: 'json' | 'form_urlencoded' | 'raw';
  bodyMode: 'fields' | 'json';  // for json and form_urlencoded
  bodyFields: Array<{ name: string; value: string }>;
  bodyJson: string;
  bodyRaw: string;
  bodyRawContentType: string;
  
  // Options
  ignoreSsl: boolean;
  followRedirects: boolean;
  maxRedirects: number;
  responseFormat: 'autodetect' | 'json' | 'text' | 'file';
  neverError: boolean;
  timeout: number;
  
  // Settings
  notes: string;
  retryOnFail: boolean;
  maxRetries: number;
  
  // FINCO Simulation
  simulatedResponse: string;  // JSON string
  statusCode: number;
  delay: number;
  
  // Runtime
  _status?: 'running' | 'success' | 'error';
}
```

---

## 10. UI Component Breakdown

### Files to Create/Modify

1. **`src/components/canvas/HttpRequestConfigPanel.tsx`** (NEW)
   - The main 3-panel popup component
   - Handles all Parameters + Settings tabs
   - Contains INPUT panel, PARAMETERS panel, OUTPUT panel
   - Import cURL modal (nested)
   - Key/value repeater sub-component (inline)

2. **`src/components/canvas/nodes/HttpRequestNode.tsx`** (MODIFY)
   - No changes needed — already has the right visual design

3. **`src/pages/ApiCanvas.tsx`** (MODIFY)
   - Replace `NodeConfigPanel` usage for httpRequest nodes with `HttpRequestConfigPanel`
   - Pass connected previous node data as INPUT

4. **`src/components/canvas/NodeConfigPanel.tsx`** (MODIFY)
   - Remove httpRequest case — it now has its own dedicated panel

---

## 11. Visual Design Notes

- Same dark theme as WebhookConfigPanel: `#2a2a3e` popup bg, `#1a1a2e` input bg, `#3a3a5a` borders
- 3-panel layout: INPUT (240px) | PARAMETERS (flex) | OUTPUT (280px)
- Panel dividers: `1px solid #3a3a5a`
- INPUT/OUTPUT panels have tab toggles at top: Schema | Table | JSON
- Key/value repeaters: rows with inline inputs + red delete button + "Add Parameter" at bottom
- Toggle switches: small pill-style toggles (dark bg, colored when active)
- Collapsible sections: click header to expand/collapse, chevron indicator
- Import cURL button: small outline button at top of Parameters, opens centered modal
- All styling: inline `style={}` objects (no Tailwind theme classes)
