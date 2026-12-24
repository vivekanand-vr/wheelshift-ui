# Notifications

| Where                     | Screen                                                      |
| ------------------------- | ----------------------------------------------------------- |
| Bell in the header        | Unread count, the latest eight, "Mark all as read"          |
| `/notifications`          | All of them, by day                                         |
| `/settings/notifications` | On or off per event and channel, daily summary, quiet hours |

Everybody has these; no permission is needed. Clicking one marks it as read and opens its record, if the user may open it.

## Live messages

`useLiveNotifications` runs once, in the layout for signed-in users:

1. It asks for a ticket (`POST /notifications/stream-ticket`) and opens `/notifications/stream/me?ticket=…`. A ticket works once, so every new connection needs another one. That is why the browser's own reconnect is not used.
2. A message shows a toast with "Open" and reloads what is on screen, since the record has changed too.
3. After a failure it waits 2, 4, 8 … seconds, one minute at most.
4. A tab in the background closes its connection, because browsers allow only a few per server. It connects again when it is shown.

The unread count is also asked for every minute, in case the connection is down.

## Settings

- The API keeps one row per event and channel. The row of an event wins over the one for all events (`ALL`), then the default: in app and phone on, email off.
- **A save replaces the whole row,** so frequency and severity are always sent.
- Daily summary, quiet hours and time zone are stored in every row. The screen has them once and writes them to all rows.
- **Daily summaries leave at 9:00 UTC.** The screen shows that in local time.
- Only events that the backend really sends are listed. To add one, extend `EVENT_GROUPS` in `features/notifications/utils.ts`, and `PATHS` when it is about a new kind of record.
- The spec calls quiet hours an object, but the API reads `"22:00"` and answers `"22:00:00"`. The types in the feature correct that.
