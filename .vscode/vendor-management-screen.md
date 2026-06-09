---
inclusion: manual
---

# Vendor Management — Grid Screen Functional Doc

## 1. Screen Purpose

The Vendor Management screen is the primary listing page for all vendors in the system.
It shows a paginated, searchable, filterable data table with vendor records.
Users can view, edit, and add vendors from this screen.

---

## 2. Screen Layout (Top to Bottom)

```
┌─────────────────────────────────────────────────────────┐
│  TopBar: "Vendor Management"              [Bell] [Avatar]│
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [🔽 Filter]                              [+ Add Vendor]│
│                                                         │
│  [🔍 Search...]                    Show [10 entries ▾]  │
│                                                         │
│  ┌─────────────────────────────────────────────────────┐│
│  │ ID │ Vendor Name │ Contact Person │ Email │ Status │ Actions ││
│  ├─────────────────────────────────────────────────────┤│
│  │ 01 │ FinServ ... │ Raj Sonar      │ raj@..│ Active │ View Edit││
│  │ 02 │ ...         │ ...            │ ...   │ Inact. │ View Edit││
│  │ .. │ ...         │ ...            │ ...   │ ...    │ ...      ││
│  └─────────────────────────────────────────────────────┘│
│                                                         │
│  Showing 1-10 from 100          [< 1 2 3 4 5 ... >]    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Data Table Configuration

### Columns

| # | Column         | DB Field              | Width   | Sortable | Notes                          |
|---|----------------|-----------------------|---------|----------|--------------------------------|
| 1 | ID             | (row index)           | 60px    | No       | Sequential display number (01, 02...), NOT the UUID |
| 2 | Vendor Name    | vendor_name           | flex    | Yes      | Primary identifier             |
| 3 | Contact Person | contact_person_name   | 160px   | Yes      |                                |
| 4 | Email          | email                 | 200px   | No       | Truncate with ellipsis if long |
| 5 | Status         | status                | 100px   | Yes      | Colored badge (Active=green, Inactive=orange) |
| 6 | Actions        | —                     | 140px   | No       | "View" button (outlined, green) + "Edit" link (text, gray) |

### Row Behavior
- Rows have alternating white / very light gray (#fafbfc) backgrounds
- Hover: subtle highlight (#f0f4ff)
- No row click navigation — actions are explicit via buttons
- Row height: ~48px

---

## 4. Controls

### Filter Button (top-left)
- Text button with funnel icon: "🔽 Filter"
- On click: toggles a filter row below with dropdowns for:
  - Status (All / Active / Inactive / Blacklisted / Onboarding)
  - Vendor Type (All / API Provider / Verification Partner / Technology Vendor / Consultant / Other)
  - Risk Rating (All / Low / Medium / High)
- Filter row appears/disappears with smooth transition
- Filters apply immediately on change (no "Apply" button needed)

### Search Input (below filter, left)
- Placeholder: "Search..."
- Searches across: vendor_name, contact_person_name, email
- Debounced (300ms) — filters client-side from loaded data
- Has search icon (magnifying glass) inside the input on the left

### Show Entries Dropdown (below filter, right)
- Label: "Show" [dropdown] "entries"
- Options: 10, 25, 50, 100
- Default: 10
- Changes page size and resets to page 1

### Add Vendor Button (top-right)
- Solid button, dark blue/navy (#1e3a5f) background, white text
- Icon: "+" on the left
- Text: "Add Vendor"
- Navigates to: `/vendors/new`

---

## 5. Pagination

- Bottom-left: "Showing 1-10 from {total}"
- Bottom-right: Page number buttons
  - Previous arrow (<)
  - Page numbers (1, 2, 3, 4, 5, ...)
  - Ellipsis (...) if more than 5 pages
  - Next arrow (>)
- Active page: filled blue circle
- Other pages: outlined circles
- Client-side pagination from the full vendor list

---

## 6. Status Badge Styles

| Status      | Background   | Text Color | Border       |
|-------------|-------------|------------|--------------|
| Active      | #dcfce7     | #16a34a    | none         |
| Inactive    | #ffedd5     | #ea580c    | none         |
| Blacklisted | #fee2e2     | #dc2626    | none         |
| Onboarding  | #fef9c3     | #ca8a04    | none         |

Badge: rounded-full, px-3 py-1, text-xs font-semibold

---

## 7. Action Buttons

### View Button
- Outlined style, green border + green text
- Small size (text-xs, px-3 py-1)
- Border: 1px solid #16a34a
- Text: "View" with small eye icon (optional)
- Navigates to: `/vendors/{id}`

### Edit Button
- Text-only style, gray
- Small size (text-xs)
- Icon: small pencil + "Edit" text
- Navigates to: `/vendors/{id}/edit`

---

## 8. Empty State

When no vendors exist:
- Center-aligned message in the table area
- Icon: Building2 (from lucide)
- Text: "No vendors found"
- Subtext: "Add your first vendor to get started"
- CTA button: "+ Add Vendor" (same style as top-right button)

When search/filter returns no results:
- Text: "No vendors match your search"
- Subtext: "Try adjusting your filters or search term"

---

## 9. Loading State

- Table body shows 5 skeleton rows
- Each cell has a gray shimmer placeholder (rounded rectangle)
- Skeleton animation: pulse

---

## 10. Shared Components to Build

These components will be reused across Vendor Management, API Management, and other screens.

### 10.1 `DataTable`
```
Props:
  columns: { key, label, width?, sortable?, render? }[]
  data: T[]
  loading: boolean
  emptyIcon?: LucideIcon
  emptyTitle?: string
  emptySubtitle?: string
  onRowClick?: (row: T) => void
```
- Renders the full table with header, body, alternating rows, hover
- Handles sorting internally (click column header to toggle asc/desc)
- Shows loading skeletons when `loading=true`
- Shows empty state when `data.length === 0`

### 10.2 `Pagination`
```
Props:
  currentPage: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
```
- Renders "Showing X-Y from Z" on left
- Page buttons on right with ellipsis logic

### 10.3 `StatusBadge`
```
Props:
  status: string
  variant?: 'vendor' | 'api'  (different color maps)
```
- Renders the colored pill badge

### 10.4 `SearchInput`
```
Props:
  value: string
  onChange: (value: string) => void
  placeholder?: string
```
- Input with search icon, debounced onChange

### 10.5 `SelectDropdown`
```
Props:
  value: string
  onChange: (value: string) => void
  options: { value: string, label: string }[]
  placeholder?: string
```
- Styled select matching the design system

### 10.6 `ActionButton`
```
Props:
  variant: 'view' | 'edit' | 'delete' | 'primary'
  onClick: () => void
  children: ReactNode
```
- View: outlined green
- Edit: text gray with pencil icon
- Delete: text red with trash icon
- Primary: solid dark blue (for "Add Vendor" etc.)

### 10.7 `FilterBar`
```
Props:
  filters: { key, label, options }[]
  values: Record<string, string>
  onChange: (key: string, value: string) => void
  visible: boolean
```
- Horizontal row of SelectDropdowns
- Animated show/hide

---

## 11. Data Flow

1. Page loads → `useQuery(['vendors'], vendorApi.list)` fetches all vendors
2. Full list stored in React Query cache
3. Client-side: search filter → status/type/risk filter → sort → paginate
4. No server-side pagination for prototype (all data loaded at once)

---

## 12. File Structure for Shared Components

```
src/components/shared/
  DataTable.tsx
  Pagination.tsx
  StatusBadge.tsx
  SearchInput.tsx
  SelectDropdown.tsx
  ActionButton.tsx
  FilterBar.tsx
```

These will be imported by:
- `src/pages/VendorList.tsx`
- `src/pages/VendorApiDashboard.tsx`
- `src/pages/ApiManagement.tsx`
- Any future list screens

---

## 13. Design Tokens (consistent across all screens)

```
Table header bg:     #f8fafc
Table header text:   #64748b, 12px, font-weight 600, uppercase tracking
Table row border:    #f1f5f9 (very subtle)
Table row alt bg:    #fafbfc
Table row hover:     #f0f4ff
Table text:          #374151, 13px
Table cell padding:  12px 16px

Button primary bg:   #1e3a5f
Button primary text: #ffffff
Button radius:       8px

Input border:        #d1d5db
Input focus ring:    #93c5fd (blue-300)
Input radius:        8px
Input padding:       8px 12px
Input font size:     13px

Card radius:         10px
Card border:         #e8ecf1
Card bg:             #ffffff
Card padding:        20px
```
