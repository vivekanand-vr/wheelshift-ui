# Inventory

Cars, motorcycles, locations and vehicle models.

| Page              | Screens                                       | Change it with                            |
| ----------------- | --------------------------------------------- | ----------------------------------------- |
| `/cars`           | List, detail, add in six steps, edit, move    | `cars:write`, `cars:delete`               |
| `/motorcycles`    | The same                                      | `motorcycles:write`, `motorcycles:delete` |
| `/locations`      | Cards with free space, detail with vehicles   | `storage:create`, `:update`, `:delete`    |
| `/vehicle-models` | Car and motorcycle models, edited in a dialog | `vehicle-models:write`, `:delete`         |

## One feature for both kinds of vehicle

`features/vehicles` serves cars and motorcycles. What differs is in two places:

- `lib/constants/vehicles.ts`: paths, names and permissions of each kind.
- `features/vehicles/fields.ts`: the fields of each kind.

`toVehicle` turns both API records into one `Vehicle`. Fields that only one kind has stay in `vehicle.data`.

## Field lists

A `FieldDef` list (`lib/fields.ts`) describes the simple fields of a record. It drives the inputs (`FieldInputs`), the validation, the request body and the detail page. To add a field, add one entry. For a record with only a few fields, `RecordFormDialog` is the whole form: see locations and models.

## Good to know

- **Purchase price.** The API sends it only to users with `inventory:value`. Others can enter it for a new vehicle; when they edit one, the field is left out and the saved value stays.
- **Clearing a value.** The API ignores empty values on update. Text can be emptied, but numbers, dates, choices and the number plate cannot, so the form says so instead of silently keeping the old value.
- **Only changes are sent** when a vehicle is edited. Locations and models are always sent in full, because the API checks the whole record.
- **Moving** is the only way to change the location of a saved vehicle, so every change is in its history.
- **Buttons** on the detail page follow `allowedActions`. Reserving, new leads and inspections join them in later stages.
- **Similar vehicles** show only while the AI service is available.
