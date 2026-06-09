# Vendor Management — Inputter-Approver Flow
## Functional Enhancement Specification

---

## 1. Overview

The Vendor Management module adopts a **maker-checker (inputter-approver)** pattern for vendor onboarding and modification. Every vendor record goes through a structured review cycle before it is considered "approved" and active in the system.

This document covers:
- Role definitions and permissions
- Vendor lifecycle states
- The Decision module (static last step in VendorDetail)
- Dashboard verification status behaviour
- All workflow transitions and edge cases

---

## 2. Roles

| Role | Who | What they can do |
|---|---|---|
| **Inputter** | Vendor manager, procurement team | Create, edit, submit vendors |
| **Approver** | Compliance officer, head of procurement | Review, approve, reject submitted vendors |

> A user can hold only one role at a time. An inputter cannot approve their own submission.

---

## 3. Vendor Verification Status

The `verification_status` field on the `vendors` table drives the entire lifecycle. It replaces the informal "blank" state.

| Status | Who sets it | Meaning |
|---|---|---|
| `draft` | System (on create) | Vendor created, not yet submitted |
| `submitted` | Inputter | Inputter has submitted for approval |
| `pending` | System (on approver rejection) | Approver rejected, back with inputter |
| `approved` | System (on approver approval) | Fully approved, live in system |
| `rejected` | System (on confirmed rejection) | Permanently rejected |

> The `status` field (active / inactive / onboarding / blacklisted) remains separate — it reflects the vendor's operational state. `verification_status` reflects the approval workflow state.

---

## 4. Vendor Lifecycle State Machine

```
[Create] → draft
    ↓ Inputter submits
submitted → Approver's Pending bucket
    ↓ Approver approves
approved ✓
    ↓ Approver rejects
pending → Inputter's Pending bucket (with remark)
    ↓ Inputter re-submits
submitted → Approver's Pending bucket (cycle restarts)
    ↓ Inputter rejects (self-rejection)
submitted (rejection) → Approver's Pending bucket (approver confirms rejection)
    ↓ Approver approves the rejection
rejected ✗
```

---

## 5. The Decision Module (Step 8 — Static, Last Step)

The Decision step is the **final tab** in VendorDetail. It is the only place where workflow actions are taken. All other steps are read-only for both roles.

### 5.1 What the Inputter Sees

**When `verification_status = draft`:**
- Dropdown: Submit / Reject
- Remark field (optional for Submit, optional for Reject)
- Submit button (enabled only when a decision is selected)
- Audit Log button

**When `verification_status = pending`** (approver rejected, back with inputter):
- A banner at the top: `"Returned by [Approver Name] — [Approver's remark]"` (amber background)
- Dropdown: Approve / Reject
- Remark field (optional for Approve, optional for Reject)
- Submit button
- Audit Log button

**When `verification_status = submitted`** (waiting for approver):
- Read-only banner: `"Submitted for approval — awaiting review"`
- No dropdown, no submit button
- Audit Log button only

**When `verification_status = approved`:**
- Green banner: `"Approved by [Approver Name] on [Date]"`
- No actions available
- Audit Log button only

**When `verification_status = rejected`:**
- Red banner: `"Rejected — [Final remark]"`
- No actions available
- Audit Log button only

---

### 5.2 What the Approver Sees

**When `verification_status = submitted`** (in Approver's Pending bucket):
- Banner: `"Submitted by [Inputter Name] on [Date]"`
- Dropdown: Approve / Reject
- Remark field (mandatory for Reject, optional for Approve)
- Submit button
- Audit Log button

**When `verification_status = approved / rejected / draft / pending`:**
- Approver sees read-only view only — no action buttons
- Audit Log button only

---

### 5.3 Decision Dropdown Options by Role and State

| Role | Current Status | Available Decisions |
|---|---|---|
| Inputter | draft | Submit, Reject |
| Inputter | pending (returned) | Approve, Reject |
| Approver | submitted | Approve, Reject |
| Either | approved / rejected | None (read-only) |
| Inputter | submitted | None (read-only) |

---

### 5.4 Submit Button Behaviour

- Disabled (greyed out) until a decision is selected from the dropdown
- For **Reject** decisions: remark field becomes mandatory — submit button stays disabled until remark has at least 10 characters
- For **Approve / Submit** decisions: remark is optional
- On click: optimistic UI update → API call → audit log entry created

---

### 5.5 Remark Field Rules

| Decision | Remark Required? | Min Length |
|---|---|---|
| Submit (inputter) | No | — |
| Approve (inputter or approver) | No | — |
| Reject (inputter or approver) | **Yes** | 10 characters |

---

## 6. Audit Log

Every decision action appends an entry to the audit log. The log is append-only and immutable.

### 6.1 Audit Log Entry Fields

| Field | Description |
|---|---|
| Name | Full name of the user who took the action |
| Role | Inputter or Approver |
| Decision | Submit / Approve / Reject |
| Remark | Free text (may be blank for non-reject actions) |
| Date & Time | ISO timestamp, displayed as `DD MMM YYYY, HH:MM AM/PM` |

### 6.2 Audit Log Access

- Both Inputter and Approver can view the full audit log at any time via the **Audit Log** button in the bottom bar of the Decision step
- The log is read-only — no entries can be edited or deleted

---

## 7. Dashboard — Verification Status Column

The Vendor List grid (`/vendors`) shows a **Verification Status** column with colour-coded badges:

| Status | Badge Colour | Meaning |
|---|---|---|
| draft | Grey | Not yet submitted |
| submitted | Blue | Awaiting approver action |
| pending | Amber | Returned to inputter |
| approved | Green | Fully approved |
| rejected | Red | Permanently rejected |

### 7.1 Role-Based Dashboard Buckets

The dashboard should support filtered views (tabs or filter chips) so each role sees their relevant work:

**Inputter's view:**
- **My Drafts** — `verification_status = draft`, created by this user
- **Submitted** — `verification_status = submitted`, submitted by this user
- **Pending (Returned)** — `verification_status = pending`, returned to this user
- **Approved** — `verification_status = approved`
- **Rejected** — `verification_status = rejected`

**Approver's view:**
- **Pending Approval** — `verification_status = submitted` (all vendors awaiting approval)
- **Approved** — `verification_status = approved`
- **Rejected** — `verification_status = rejected`

> In the current static prototype, these buckets are simulated via the filter bar on the Vendor List page. The `verification_status` filter dropdown already supports all five values.

---

## 8. Full Workflow Transitions — All Cases

### Case 1: Standard Approval (Happy Path)
```
Inputter creates vendor → draft
Inputter fills all steps → Decision tab → selects "Submit" → clicks Submit
  → verification_status: submitted
  → Audit log: [Inputter, Submit, remark, timestamp]
Approver sees vendor in Pending Approval bucket
Approver opens vendor → Decision tab → selects "Approve" → clicks Submit
  → verification_status: approved
  → Audit log: [Approver, Approve, remark, timestamp]
Both see vendor in Approved bucket ✓
```

### Case 2: Approver Rejects → Inputter Re-submits → Approver Approves
```
Inputter submits → verification_status: submitted
Approver rejects (remark mandatory) → verification_status: pending
  → Audit log: [Approver, Reject, "Missing GST certificate", timestamp]
Inputter sees amber banner with approver's remark
Inputter edits vendor (other steps), returns to Decision tab
Inputter selects "Approve" (re-submit) → verification_status: submitted
  → Audit log: [Inputter, Approve, remark, timestamp]
Approver reviews again → Approves → verification_status: approved ✓
```

### Case 3: Inputter Self-Rejects → Approver Confirms
```
Inputter submits → verification_status: submitted
Approver rejects → verification_status: pending
Inputter reviews, decides to reject the vendor entirely
Inputter selects "Reject" → verification_status: submitted (rejection pending confirmation)
  → Audit log: [Inputter, Reject, "Vendor does not meet compliance standards", timestamp]
Approver sees vendor in Pending bucket
Approver selects "Approve" (approving the rejection) → verification_status: rejected
  → Audit log: [Approver, Approve (rejection confirmed), remark, timestamp]
Vendor moves to Rejected bucket for both ✓
```

### Case 4: Approver Rejects Multiple Times
```
Each rejection cycle:
  - verification_status toggles: submitted → pending → submitted → pending
  - Each action appends to audit log
  - Inputter can see full history via Audit Log button
  - No limit on rejection cycles in the system
```

### Case 5: Inputter Rejects at Draft Stage
```
Inputter creates vendor → draft
Inputter decides not to proceed → Decision tab → selects "Reject"
  → verification_status: rejected (direct, no approver needed for draft rejection)
  → Audit log: [Inputter, Reject, remark, timestamp]
Vendor moves to Rejected bucket ✓
```

---

## 9. UI State Summary — Decision Tab Bottom Bar

| Role | Status | Bottom Bar |
|---|---|---|
| Inputter | draft | Previous · · · Submit |
| Inputter | submitted | Previous · · · Audit Log |
| Inputter | pending | Previous · · · Audit Log · Submit |
| Inputter | approved | Previous · · · Audit Log |
| Inputter | rejected | Previous · · · Audit Log |
| Approver | submitted | Previous · · · Audit Log · Submit |
| Approver | any other | Previous · · · Audit Log |

---

## 10. Data Model Changes Required

### 10.1 `vendors` table additions
```sql
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS verification_status text
  DEFAULT 'draft'
  CHECK (verification_status IN ('draft','submitted','pending','approved','rejected'));

ALTER TABLE vendors ADD COLUMN IF NOT EXISTS submitted_by text;       -- user id/name
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS submitted_at timestamptz;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS approved_by text;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS approved_at timestamptz;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS last_remark text;        -- most recent approver remark shown in banner
```

### 10.2 New `vendor_audit_log` table
```sql
CREATE TABLE vendor_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  actor_name text NOT NULL,
  actor_role text NOT NULL CHECK (actor_role IN ('inputter','approver')),
  decision text NOT NULL CHECK (decision IN ('submit','approve','reject')),
  remark text,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

### 10.3 New API endpoints
```
POST   /api/vendors/:id/decision     — submit a decision (body: { decision, remark, actor_name, actor_role })
GET    /api/vendors/:id/audit-log    — fetch full audit log for a vendor
```

---

## 11. Current Prototype State vs Full Implementation

| Feature | Current State | Full Implementation |
|---|---|---|
| Verification Status column | ✅ Static display (cycling pattern) | DB-driven per vendor |
| Decision tab UI | ✅ Static dropdown + remark + audit log modal | Role-aware, status-aware |
| Audit log modal | ✅ Static dummy data | Live from `vendor_audit_log` table |
| Status transitions | ❌ Not wired | API call on Submit |
| Role-based views | ❌ Not implemented | Auth context drives UI |
| Dashboard buckets | ❌ Not implemented | Filter chips on Vendor List |
| Approver's remark banner | ❌ Not implemented | Shown when status = pending |
| Mandatory remark on reject | ❌ Not enforced | Client + server validation |
