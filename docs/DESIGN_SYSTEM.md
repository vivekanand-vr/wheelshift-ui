# Design system

Every page is built from the same tokens and the same few components. Use these
before writing styles of your own.

## Colours

All colours are CSS variables in `app/globals.css`, once for light and once for
dark. Components use their class names (`bg-card`, `text-success`), so a change
there reaches every page. The palette is grey: surfaces, buttons, links and the
menu are neutral greys, and only states (success, warning, error) and the kinds
of appointments have a hue. `info` is grey too. Do not use Tailwind's own palette (`bg-blue-600`,
`text-gray-500`) or hex values in components.

| Names                                                 | Use                                                      |
| ----------------------------------------------------- | -------------------------------------------------------- |
| `background`, `card`, `popover`                       | The page, what lies on it, what floats above it          |
| `foreground`, `muted-foreground`                      | Text, and quieter text                                   |
| `muted`, `secondary`, `accent`                        | Quiet areas, tab bars, hover and selection               |
| `primary`                                             | Main buttons, the active menu item, switched-on controls |
| `link`                                                | Links and highlighted text (`primary` is only for fills) |
| `success`, `warning`, `info`, `destructive`           | Text and icons of a state                                |
| `success-soft`, `warning-soft`, `info-soft`, `…-soft` | The fill behind that text                                |
| `destructive-solid`                                   | The red button that confirms a deletion                  |
| `sidebar-*`                                           | The menu, which is dark in both themes                   |
| `chart-1` to `chart-5`                                | Series of a chart, in this order                         |
| `event-*`                                             | Kinds of appointments in the calendar                    |

Text needs a contrast of at least 4.5:1 on its background in both themes; the
end-to-end tests check it. Colour never stands alone: a state also has a word.

## Text

Geist Sans, and Geist Mono (`font-mono`) for VINs, number plates and codes.

| What                 | Classes                                       |
| -------------------- | --------------------------------------------- |
| Page title           | `PageHeader`: `text-2xl font-semibold`        |
| Card title           | `SectionCard`: `text-base font-semibold`      |
| Main figure          | `text-3xl` (records), `text-2xl` (dashboards) |
| Body, inputs, tables | `text-sm`                                     |
| Labels and notes     | `text-xs font-medium text-muted-foreground`   |

Money and counts get `tabular-nums`.

## Pages

`Container` is the frame of every page: full width, with the outer padding and
the space between the parts. Pages set no margins or maximum widths themselves.

```tsx
<Container>
  <PageHeader
    back={{ href: "/leads", label: "Leads" }}
    title={lead.clientName}
    meta={<StatusBadge status={lead.status} />}
    actions={<ActionBar … />}
  />
  <SplitLayout aside={<ClientCard … />}>
    <SectionCard title="Message">…</SectionCard>
  </SplitLayout>
</Container>
```

| Component               | Use                                                         |
| ----------------------- | ----------------------------------------------------------- |
| `PageHeader`            | Title, status row, way back and actions of any page         |
| `SectionCard`           | A titled card; `flush` for lists and tables                 |
| `SplitLayout`           | Main part with a narrow column beside it                    |
| `Facts`                 | Labels with values, in as many columns as fit               |
| `RecordTabs`            | Parts of a record. `LinkTabs` switches between views        |
| `StatusBadge`           | A status from the API. `ToneBadge` for anything else        |
| `Note`, `Warning`       | Why something is so; what to know before saving             |
| `EmptyState`            | Nothing here yet. `QuietCard` for one line inside a record  |
| `FormDialog`            | Forms in a dialog; the buttons stay in view                 |
| `FieldInputs`           | Form fields; the columns follow the space                   |
| `DataTable`/`FilterBar` | Lists. `advanced: true` puts a filter behind "More filters" |

## Buttons

One `default` button per page: what people do most. Others are `outline`.
Deleting starts from `destructive-outline`; the solid `destructive` one is only
in the dialog that confirms it.

## Messages

`toast.success`, `.error`, `.warning` and `.info` from `sonner` get the icon and
the colour of their tone, and follow the theme. Write what happened in a few
words without an exclamation mark: "Client saved", "Could not save the client".
