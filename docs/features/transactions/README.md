# Transactions

| Page                 | Screen                                       | Needs               |
| -------------------- | -------------------------------------------- | ------------------- |
| `/transactions`      | Totals of a period, filters, all ledger rows | `transactions:read` |
| `/transactions/[id]` | Amount, vendor, receipts, vehicle            | `transactions:read` |

Adding needs `transactions:create` (super admin, admin, finance), editing `transactions:update` (super admin, finance) and deleting `transactions:delete` (super admin).

## Good to know

- **Rows of a sale are locked.** A sale creates, changes and deletes its own row, so the page links to the sale instead of offering Edit and Delete.
- **The API is less strict than the screens.** On edit it accepts a future date and the type Sale, and it lets a super admin delete the row of a sale. The form and the page prevent all three.
- **Plus and minus.** Amounts are always positive. Sales and deposits are money in; purchases, repairs and refunds are money out. Fees have no sign, because the API uses that type for rent and salaries as well.
- **The totals follow the period, not the type or the method,** because the API cannot narrow them. Without dates they cover all time.
- **Without a vehicle** a row is general: rent, salaries, overheads. On edit, the vehicle and the payment method can be changed but not removed.
- **A row can block a delete.** A vehicle with transactions cannot be deleted, nor can a sale when another row was recorded for its vehicle afterwards.
- **Days are UTC days on the server,** as in the sales list. In India, a row of before 05:30 counts for the day before. The form stores past days at noon, so they are safe.
- **No list per vehicle:** the API has no such filter.
