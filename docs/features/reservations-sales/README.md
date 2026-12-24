# Reservations and sales

| Page                 | Screen                                                         | Needs               |
| -------------------- | -------------------------------------------------------------- | ------------------- |
| `/reservations`      | Tabs: active, expiring soon, completed, expired, cancelled     | `reservations:read` |
| `/reservations/[id]` | Progress, deposit, expiry, client, vehicle                     | `reservations:read` |
| `/sales`             | Sales by seller or period; totals for `sales:totals`           | `sales:read`        |
| `/sales/[id]`        | Price breakdown, documents, ledger row for `transactions:read` | `sales:read`        |

## From lead to sale

Lead → reservation → deposit paid → sale. Each step is a dialog:

| Step                       | Dialog                               | Where                                                                    |
| -------------------------- | ------------------------------------ | ------------------------------------------------------------------------ |
| Convert a lead             | `ConvertLeadDialog`                  | Lead page                                                                |
| Reserve without a lead     | `ReservationFormDialog`              | Reservations page, vehicle page; "Reserve again" on an ended reservation |
| Mark the deposit paid      | none                                 | Reservation page                                                         |
| Complete the sale          | `SaleFormDialog` with a reservation  | Reservation page                                                         |
| Sell without a reservation | `SaleFormDialog`, with a review step | Sales page                                                               |

## Good to know

- **A deal changes nearly everything:** the vehicle, its location, the client, the lead, the ledger and the dashboards. `useRefreshDeals` therefore reloads all data on screen.
- **Selling a reserved vehicle completes its reservation,** also when it is for another client. The new sale form warns about it.
- **A reservation holds until the end of its last day,** in the time zone of the user.
- **Reservations expire on the server,** so lists and details reload when the window gets the focus.
- **The deposit is not in the ledger.** Paying it back after a cancellation is up to the team; the cancel dialog says so.
- **Filters of the sales list.** The API filters by seller or by period, not both. It also has no totals per seller, so the totals hide then. Without a period they cover the last 12 months.
- **Days of the sales filter are UTC days on the server.** In India, a sale before 05:30 counts for the day before.
- **What cannot change:** client and vehicle of both records, and the seller of a sale.
- **The API sends no `allowedActions` for sales,** so those buttons follow the permissions.
- **Records that do not name each other:** the page finds the sale of a reservation through the client (`useSaleOf`), and the reservation of a vehicle through the active list (`useHoldingReservation`).
