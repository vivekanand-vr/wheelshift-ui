# End-to-end Tests

They run in a real browser against a real backend, so use a development database.

```bash
npm run build
npm run test:e2e               # everything, about five minutes
npm run test:e2e -- sales      # one file
npm run test:e2e -- --ui       # step by step
```

The backend must be running with its demo users. The tests start the built app themselves, or use the one that already runs on port 3000. They use the installed Edge on Windows and Chrome elsewhere.

| File                | What it does                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| `store.spec.ts`     | Store manager adds a car with a photo, moves it, sends it to maintenance and back                |
| `inspector.spec.ts` | Inspector files an inspection from the queue                                                     |
| `sales.spec.ts`     | Salesperson: client, lead, reservation, deposit, sale                                            |
| `finance.spec.ts`   | Finance finds the locked row of a sale and adds a repair                                         |
| `admin.spec.ts`     | Admin adds an employee with a role and a limit, and finds all of it in the audit log             |
| `sharing.spec.ts`   | A shared record opens for somebody without the role                                              |
| `everyone.spec.ts`  | A task arrives live; a new password signs out other devices                                      |
| `screens.spec.ts`   | Each demo role opens every page of its menu: accessible, also in dark mode, and fits a tablet    |
| `states.spec.ts`    | The same for records and forms; missing records and a failing server are explained on every page |

## Writing one

- `as("sales")` signs a demo user in and returns the page.
- `data` makes records through the API. They are deleted after the test, and the test fails if one could not be. For a record made in the browser, call `data.removeLater(path)`.
- `checkScreen(page, name)` runs the checks for accessibility (axe, WCAG 2.1 AA) and tablet width.

## Settings

| Variable       | Default                        |
| -------------- | ------------------------------ |
| `E2E_BASE_URL` | `http://localhost:3000`        |
| `E2E_API_URL`  | `http://localhost:8080/api/v1` |
| `E2E_PASSWORD` | The password of the demo users |
| `E2E_CHANNEL`  | `msedge` or `chrome`           |
