# Dashboard

Each role has its own dashboard with live data from the API.

| Dashboard     | Endpoint                   | Permission                 |
| ------------- | -------------------------- | -------------------------- |
| Business      | `/dashboard/admin`         | `dashboards:admin`         |
| Sales         | `/dashboard/sales`         | `dashboards:sales`         |
| Inspector     | `/dashboard/inspector`     | `dashboards:inspector`     |
| Finance       | `/dashboard/finance`       | `dashboards:finance`       |
| Store manager | `/dashboard/store-manager` | `dashboards:store-manager` |

`/dashboard/me` returns the user's own dashboard, and the page opens with it. Users who hold several dashboard permissions, such as admins, get a switcher. The choice is kept in the URL as `?view=FINANCE`.

## Files

```
features/dashboard/
├── api.ts                    # Queries
├── types/index.ts            # Types derived from the generated API types
├── utils.ts                  # Vehicle names and links, plurals
└── components/
    ├── DashboardFeature.tsx  # Picks the dashboard, switcher, refresh
    ├── DashboardSkeleton.tsx
    ├── AdminDashboard.tsx … StoreManagerDashboard.tsx
    └── widgets/              # KpiCard, Widget, CountBars, MonthlyChart, …
```

## Good to know

- The API caches dashboards for up to 5 minutes. The page says so.
- The API leaves out empty fields. Format values with `lib/format.ts`, which shows a dash for a missing value and `₹0` for a real zero.
- Finance figures per vehicle include profit only for users who may see purchase prices.
- `MaybeLink` turns a figure into a link only when the user may open the page behind it.
- Vehicle rows link to the vehicle lists until Stage 2 adds detail pages (`vehicleHref` in `utils.ts`).
- The API spec mixes up two schemas that are both called `PersonalStats` (sales and inspector). `types/index.ts` corrects the inspector one by hand.
