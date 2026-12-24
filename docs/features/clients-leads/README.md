# Clients and leads

The API calls a lead an "inquiry".

| Page            | Screen                                                                   | Needs            |
| --------------- | ------------------------------------------------------------------------ | ---------------- |
| `/clients`      | All clients; search or filter by status                                  | `clients:read`   |
| `/clients/[id]` | Contact details, leads, reservations, purchases, appointments, documents | `clients:read`   |
| `/leads`        | All leads with their filters                                             | `inquiries:read` |
| `/leads/[id]`   | Message, response, client, vehicle, next contact, score                  | `inquiries:read` |

"New lead" is on the leads page, the client page and the vehicle page. All three open `LeadFormDialog`; the last two fill in what is known.

## Status of a lead

Open → In progress → Responded → Closed. A lead can be closed at any point, and never opened again.

- A response can be written once the lead is in progress. "Mark responded" saves the text and the status in one call.
- A responded lead can no longer be converted to a reservation, so the page warns first. When the vehicle is taken, the page says why the lead cannot be converted and links to the reservation or to available vehicles.
- The buttons follow `allowedActions` of the lead.

## Good to know

- **New clients are sent with `status: ACTIVE`.** Without it the API saves none, and the client cannot get leads.
- **Search or status.** The API cannot combine them for clients, so one replaces the other.
- **Client and vehicle of a lead are fixed.** The API still wants both ids with every update (`partiesOf`).
- **The next contact and the assignee can be changed, not cleared.** The API ignores empty values for them.
- **The score needs the AI service.** While `aiAvailable` is false, the column and the card are not shown.
- **Delete is not offered for clients with purchases,** because the API would delete their sales as well. Set such a client inactive instead.
- **Links to a filtered list** can use `assignee=me` and `followUp=TODAY` or `WEEK`; the dashboard does.
