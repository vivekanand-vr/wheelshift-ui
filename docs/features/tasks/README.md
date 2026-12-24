# Tasks

| Page               | Screen                                     | Needs        |
| ------------------ | ------------------------------------------ | ------------ |
| `/tasks`           | Board: To do, In progress, In review, Done | `tasks:read` |
| `/tasks?view=list` | The same tasks as a sortable list          | `tasks:read` |
| `/tasks?task=5`    | One task in a panel beside either of them  | `tasks:read` |

`/tasks/5` leads to the panel as well. Filters live in the URL, so `/tasks?assignee=me` is a link to one's own tasks.

## Who may do what

| Action                            | Super admin, admin, store manager | Assignee                        | Others |
| --------------------------------- | --------------------------------- | ------------------------------- | ------ |
| Add a task and choose who does it | Yes                               | Yes                             | Yes    |
| Move                              | To any status                     | To do → In progress → In review | No     |
| Edit                              | Yes                               | Yes                             | No     |
| Assign, unassign, delete          | Yes                               | No                              | No     |

The permission behind the first column is `tasks:assign` (`tasks:delete` for deleting). A single task comes with `allowedActions`; the board does not, so `movesOf` in `features/tasks/utils.ts` repeats the rule for moves.

## Good to know

- **Moving:** drag a card with the mouse, or use the menu on it, which also serves keyboards and phones. Columns that are not allowed fade. The card moves at once and goes back when the API refuses.
- **Order within a column** is not saved; the API has no such field.
- **The board shows** up to 100 tasks per column and 20 in Done, and says how many more there are. With a search text it shows up to 50 per column, because the board endpoint knows no text.
- **No filter by due date:** the dates of the search endpoint mean the day a task was created. The list can be sorted by due date instead.
- **A due date** is the end of that day in the time zone of the user. It can be changed but not removed.
- **A done task cannot be deleted.** Move it back first.
