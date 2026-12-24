# Administration

| Page                  | Screen                                                        | Needs                         |
| --------------------- | ------------------------------------------------------------- | ----------------------------- |
| `/employees`          | Everybody who works here                                      | `employees:read`              |
| `/employees/5`        | Performance, roles, extra permissions, data access (`?tab=…`) | `employees:read`              |
| `/access-control`     | What each role may do                                         | `rbac:read`                   |
| `/audit-log`          | Who changed what, with filters by person, action and record   | `audit-logs:read`             |
| `/settings/templates` | What the notifications say                                    | `notification-templates:read` |

"Share access" is a button on cars, clients, leads, reservations, sales and transactions. It needs `rbac:acl:manage`.

## Four ways to give access

| What             | Where                         | Example                                         |
| ---------------- | ----------------------------- | ----------------------------------------------- |
| Role             | Employee, "Roles"             | Works as a store manager                        |
| Extra permission | Employee, "Extra permissions" | May also add transactions                       |
| Limit            | Employee, "Data access"       | Sees only the vehicles of one location          |
| Share            | "Share access" on a record    | Opens this one sale, although the role does not |

Roles and what they may do come from the backend and cannot be edited here.

## Rules

The API enforces them. `features/access-control/rules.ts` repeats them, so that the page can say why something is off.

- Nobody changes their own access.
- Only a super admin changes the account or access of a super admin, or gives and takes the roles admin and super admin.
- People pass on only permissions that they hold themselves. The `rbac:` permissions are left to super admins.
- Every change of access asks for the name of the employee, because it takes effect at once.

## Good to know

- **A new employee** gets an email with a link to choose a password, unless one is set in the form.
- **Resetting a password** signs the person out everywhere.
- **A share** with Write also allows editing, but never deleting. The record does not appear in the lists of the other person, so send them the link.
- **"Changes"** on an employee opens the audit log of that employee. The log cannot be sorted, because the API always sends the latest entry first.
- **Templates** contain placeholders such as `{{taskTitle}}`. The form lists those that are known for the event and warns about others. A second template for the same event and channel becomes its next version.
