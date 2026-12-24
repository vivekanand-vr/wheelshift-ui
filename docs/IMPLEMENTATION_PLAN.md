# WheelShift UI: Implementation Plan

Web app only; the mobile app is a separate product. Screen IDs (V1, L2, …) refer to `SCREENS.md` in the backend repo, `docs/design/`. Endpoints and rules per screen are in the backend's `docs/FRONTEND_IMPLEMENTATION_PLAN.md`.

## 1. Where we are

Checked on 24 December 2026 in a browser against the running backend, with all six demo users, after Stage 9.

| UI area              | State | Notes                                                                                                      |
| -------------------- | ----- | ---------------------------------------------------------------------------------------------------------- |
| Login, session       | Works | All six demo users sign in and out                                                                         |
| Passwords, profile   | Works | Forgot, reset and set password; name, phone, photo; change password; sign out everywhere; theme; phones    |
| Employees            | Works | Accounts, performance, roles, extra permissions and limits to locations or departments                     |
| Roles, sharing       | Works | What each role may do, read-only. "Share access" on records opens one record to a person or a role         |
| Audit log, templates | Works | Who changed what, with filters. The texts of notifications, with their versions                            |
| Tasks                | Works | Board and list. Only permitted moves are offered, by dragging or from the menu of a card                   |
| Calendar             | Works | Month, week and day; on a phone a week strip. Filters by type and attendee                                 |
| Notifications        | Works | Bell, inbox, live messages and settings per event and channel                                              |
| Dashboards           | Works | All five show live data; admins can switch between them                                                    |
| Menu                 | Works | Follows the permissions of the user                                                                        |
| Inventory            | Works | Cars, motorcycles, locations and vehicle models                                                            |
| Inspections          | Works | Cars to inspect, history, form, detail, and the tab on the vehicle page                                    |
| Clients, leads       | Works | Lists, forms, details, assign and respond. The AI score is hidden while the AI service is off              |
| Reservations, sales  | Works | Convert a lead, deposit, cancel, complete the sale, direct sale, edit and delete, for cars and motorcycles |
| Transactions         | Works | Totals by period, filters, receipts, add, edit and delete. Rows of a sale are locked                       |

### Backend bugs fixed

| #   | Bug                                                                                                  | Fix                                                                                                               |
| --- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| B1  | Login and change password returned 400 unless `rememberMe` was sent                                  | The field is optional; missing means false                                                                        |
| B2  | Motorcycles could not be reserved                                                                    | Migration V48 makes `reservations.car_id` nullable                                                                |
| B3  | A deleted car sale stayed, and the car could not be sold again                                       | The car lets go of the sale before the delete                                                                     |
| B4  | A car that was ever moved could not be deleted                                                       | Migration V49: its movement history is deleted with it, as for motorcycles                                        |
| B5  | Notifications never arrived live, and were cancelled in the end                                      | The job loads its event eagerly, because the senders read it outside a transaction (found in Stage 7)             |
| B6  | The last sign-in of an employee was never saved                                                      | Saved at every sign-in (found in Stage 8)                                                                         |
| B7  | A changed data limit was logged under its own number, so it was missing from the log of the employee | Logged under the number of the employee (found in Stage 8)                                                        |
| B8  | A record shared for writing could be changed, but nothing told the UI so                             | `allowedActions` contains `EDIT` for such records, now also on clients, sales and transactions (found in Stage 8) |

B1–B4 are on the backend branch `fix/frontend-blockers`, which was not merged into `master` on 24 December. Without it nobody can sign in.

### Postman result

90 of about 3,870 assertions fail, down from 135; 17 of 24 collections are fully green. What remains is in 09, 10, 11, 12, 14, 19 and 23. Most of it comes from outdated tests: they create an inquiry or sale without a vehicle, expect the employee password to be required, or expect empty fields as `null` where the API leaves them out. The collections need updating in the backend repo.

## 2. Stages

Each stage ends with something usable. Build them in order; later screens reuse earlier ones.

### Stage 0: Repair (done)

- [x] Backend: B1–B4 (see above)
- [x] Unwrap the response envelope in one place in `lib/api`, and fix login and access control
- [x] Remove role and permission editing; keep read-only views
- [x] Correct the task statuses and priorities; remove the bulk-update call
- [x] Limit ACL types to car, client, inquiry, reservation, sale, transaction
- [x] Show the API's `detail` on errors, not "Request failed with status code 400"
- [x] Stop logging part of the access token in `lib/api/axios.ts`
- [x] Fix the Jest config

**Done when:** all six demo users can sign in, and tasks and access control work without console errors.

### Stage 1: Foundation

- [x] Generate API types from `/api-docs`; stop writing them by hand
- [x] Gate menus and buttons on `permissions`, not on role names
- [x] New sidebar from the design brief. Orders → Sales, Products → Cars, Team → Employees; drop Analytics (not in the design)
- [x] Shared parts: data table with URL filters, form with server errors, status badge, action bar (`allowedActions`), confirm dialog, file upload, ₹ and date formats
- [x] Pickers: employee, client, location, vehicle
- [x] Connect the five dashboards to live data (D1–D5)

**Done when:** each role sees its own menu and a live dashboard.

### Stage 2: Inventory

- [x] Locations (S1, S2) and vehicle models (M1): simple screens that prove the shared parts
- [x] Cars: list, detail, add/edit, move (V1–V4), then the same for motorcycles. Then link the dashboard rows to the detail pages (`vehicleHref`)

**Done when:** a store manager adds a car with photos, moves it and sees the move in its history. Purchase price is visible to admins only.

### Stage 3: Inspections

- [x] To inspect, history, form, detail (I1–I4), and the tab on the vehicle page

**Done when:** an inspector files an inspection with photos and it appears on the vehicle.

### Stage 4: Clients and leads

- [x] Clients (C1, C2). Send `status: ACTIVE` on create: without it the API saves none, and such a client is missing from the picker and cannot get a lead
- [x] Leads with AI score, assign, respond (L1–L3). Hide the score when AI is off

**Done when:** sales creates a client and a lead, assigns it and answers it.

### Stage 5: Reservations and sales

- [x] Convert lead → reservation; list, detail, deposit, cancel (R1, R2)
- [x] Convert reservation → sale; direct sale, list, detail (X1–X3)

**Done when:** lead → reservation → deposit → sale works end to end for a car and a motorcycle. **This is the first release worth showing to users.**

### Stage 6: Finance

- [x] Transactions with summary, filters and receipts (F1, F2). Rows created by a sale are locked

**Done when:** finance sees the ledger row of a sale and adds a repair cost.

### Stage 7: Daily work

- [x] Tasks: use the board endpoint and allow only permitted moves (T1, T2)
- [x] Calendar (K1)
- [x] Notifications: bell, inbox, live updates, preferences (N1, N2)
- [x] Profile, forgot, reset and set password (A2–A4)

**Done when:** assigning a task shows a live notification that opens the task.

### Stage 8: Administration

- [x] Employees: detail with performance, roles, extra permissions, data access (E1, E2)
- [x] Permission matrix, read-only (P1), and "Share access" on records
- [x] Audit log and notification templates (G1, G2)

**Done when:** an admin creates an employee, assigns a role and a location limit, and sees both in the audit log.

### Stage 9: Release

- [x] End-to-end tests for the main journey of each role (`npm run test:e2e`)
- [x] Accessibility, tablet layout, and empty, error and no-access states on every screen

## 3. Done, for every module

- Types come from the API, with no `any`
- Loading, empty, error and no-access states exist
- Checked with all six demo roles
- Unit tests pass, and the module's Postman collection passes

## 4. Decisions needed

| Question                                             | Suggested                                          |
| ---------------------------------------------------- | -------------------------------------------------- |
| May Finance see the amount of vehicle purchase rows? | Yes; they cannot do the books without it           |
| Is the currency rupees?                              | Yes, `₹5,19,000`                                   |
| Is there a brand (colours, logo, font)?              | Use the design brief's neutral look until there is |
