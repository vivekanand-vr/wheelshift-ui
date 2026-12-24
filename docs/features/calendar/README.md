# Calendar

| Page                               | Screen                     | Needs         |
| ---------------------------------- | -------------------------- | ------------- |
| `/calendar`                        | Month                      | `events:read` |
| `/calendar?view=week`, `?view=day` | Seven columns, or one day  | `events:read` |
| `/calendar?event=5`                | One appointment in a panel | `events:read` |

`date=2026-12-24` chooses the day. A phone always shows a strip of the week with the chosen day below. Adding, editing and deleting need `events:write` and `events:delete` (all but inspector and finance).

## Good to know

- **Types** are free text in the API. The screens offer six, each with a colour; anything else counts as Other but keeps its name.
- **Days are local.** The API counts days in UTC, so the calendar asks for one more on each side and sorts events into the days of the user.
- **An event over midnight** is shown on the day it starts.
- **Filters** work on what is loaded; the API has none for a date range.
- **Double bookings are allowed.** The form and the panel show what else the vehicle is booked for on that day.
- **Vehicle, client and end** can be changed but not removed. Attendees can.
