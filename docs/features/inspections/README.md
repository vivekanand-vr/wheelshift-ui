# Inspections

| Page                                                      | Screen                                          | Needs                |
| --------------------------------------------------------- | ----------------------------------------------- | -------------------- |
| `/inspections/queue`                                      | Cars in stock that need an inspection           | `inspections:read`   |
| `/inspections`, `/inspections/motorcycles`                | Past inspections, latest first                  | `inspections:read`   |
| `/inspections/new?car=22` (or `?motorcycle=14`)           | New inspection; without a vehicle it asks first | `inspections:create` |
| `/inspections/cars/[id]`, `/inspections/motorcycles/[id]` | Detail; `/edit` changes it                      | `inspections:update` |

The detail page of a vehicle has an Inspections tab as well.

## Two kinds, one feature

Cars get notes and motorcycles get ratings, because the API stores them that way. `fields.ts` lists the fields of each kind; `toInspection` turns both records into one `Inspection`.

## Good to know

- **The queue holds cars only.** The API has no such list for motorcycles, although the dashboard figures count them.
- **One filter at a time.** Each filter of the history is an address of its own in the API, so choosing a date replaces the list or condition, and the other way round.
- **Names in the history.** An inspection holds only the VIN, so each row loads its vehicle (`VehicleCell`).
- **The inspector is whoever files the inspection.** For cars the API sets it. For motorcycles the form must send `inspectorId`: without it the API answers 400. Changing it later answers 500, so the form does not offer that.
- **A failed inspection** notifies the store managers but does not change the vehicle. The detail page offers "Move to maintenance" to those who may do it.
- **No drafts.** Unsaved input is lost when the page closes; the form warns first.
