# Frontend Changes for INSPECTION State

## Overview
The backend introduces an `INSPECTION` state between `APPROVED` and `BORROWED` in the rental lifecycle to support the physical handover confirmation flow.

## Current Frontend States
```
REQUESTED → APPROVED → BORROWED → RETURNED
```

## New Backend States
```
REQUESTED → APPROVED → INSPECTION → BORROWED → RETURNED → COMPLETED
                                  → CANCELLED (buyer rejected condition)
```

---

## Required UI Changes

### 1. Update `RentalStatus` type in `mockData.ts`
```diff
- export type RentalStatus = "REQUESTED" | "APPROVED" | "BORROWED" | "RETURNED";
+ export type RentalStatus = "REQUESTED" | "APPROVED" | "INSPECTION" | "BORROWED" | "RETURNED" | "COMPLETED" | "DAMAGED" | "DISPUTED" | "REJECTED" | "CANCELLED";
```

### 2. Add INSPECTION badge in `StatusBadge.tsx`
Add a new status color/label for `INSPECTION`:
```tsx
// Add to the status color map:
INSPECTION: "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
```

### 3. Update `MyRentals.tsx` — Buyer View
When a rental is in `APPROVED` status, show two buttons:
- **"Inspect Tool"** → calls `POST /api/rentals/:id/inspect`

When a rental is in `INSPECTION` status, show:
- **"Accept Condition"** → calls `POST /api/rentals/:id/accept-condition`  
  (with optional condition notes textarea)
- **"Reject Condition"** → calls `POST /api/rentals/:id/reject-condition`

### 4. Update `Dashboard.tsx` — Rental Actions
Update the `actions` map in `RentalItem`:
```diff
  const actions = {
    REQUESTED: isOwner ? ["Approve", "Decline"] : [],
-   APPROVED: isOwner ? ["Mark as Borrowed"] : [],
+   APPROVED: isOwner ? [] : ["Inspect Tool"],
+   INSPECTION: isOwner ? [] : ["Accept Condition", "Reject Condition"],
    BORROWED: isOwner ? ["Mark as Returned"] : [],
+   RETURNED: isOwner ? ["Complete", "Report Damage"] : [],
  };
```

### 5. Update `MyListings.tsx` — Seller View
When a rental is in `RETURNED` status, seller sees:
- **"Confirm OK"** → calls `POST /api/rentals/:id/complete`
- **"Report Damage"** → calls `POST /api/rentals/:id/damage` (with damage notes + cost)

### 6. Add COMPLETED/DAMAGED/DISPUTED status handling
Add badge colors and display for terminal states throughout the app.

---

## API Endpoints for Frontend Integration

| Action | Method | Endpoint | Actor |
|--------|--------|----------|-------|
| Approve rental | POST | `/api/rentals/:id/approve` | Seller |
| Reject rental | POST | `/api/rentals/:id/reject` | Seller |
| Start inspection | POST | `/api/rentals/:id/inspect` | Buyer |
| Accept condition | POST | `/api/rentals/:id/accept-condition` | Buyer |
| Reject condition | POST | `/api/rentals/:id/reject-condition` | Buyer |
| Return tool | POST | `/api/rentals/:id/return` | Buyer |
| Complete rental | POST | `/api/rentals/:id/complete` | Seller |
| Report damage | POST | `/api/rentals/:id/damage` | Seller |
| Raise dispute | POST | `/api/rentals/:id/dispute` | Either |

## Notes
- The `accept-condition` endpoint accepts optional `{ conditionNotes: string }` body
- The `damage` endpoint requires `{ damageNotes: string, damageCost: number }` body
- The `reject-condition` endpoint accepts optional `{ reason: string }` body
- The `dispute` endpoint requires `{ reason: string }` body
