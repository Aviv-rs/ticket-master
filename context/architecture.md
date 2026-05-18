# Architecture Context

## Repo Layout

Monorepo with two top-level apps:

```
./
├── README.md
├── Instructions.pdf              # original assignment brief
├── docker-compose.yml            # mssql + Laravel API container
├── context/                      # spec-driven workflow docs
├── server/                       # Laravel 10 API
└── client/                       # React 19 + Vite SPA
```

## Stack

### Server (`server/`)

| Layer       | Technology                | Role                                                    |
| ----------- | ------------------------- | ------------------------------------------------------- |
| Runtime     | PHP 8.2 (Docker)          | API process                                             |
| Framework   | Laravel 10                | Routing, validation, Eloquent ORM, scheduler            |
| Database    | SQL Server 2022 (Docker)  | Primary store; accessed via `pdo_sqlsrv` baked into the |
|             |                           | API container                                           |
| Test DB     | SQLite (in-memory)        | Used by PHPUnit for fast feature tests                  |
| Validation  | Laravel FormRequest + Zod-style inline `validate()` calls | Request shape enforcement |
| Scheduler   | `app/Console/Kernel.php`  | Hourly `tickets:reopen-stale` artisan command           |
| Tests       | PHPUnit                   | Feature tests under `server/tests/Feature/`             |

### Client (`client/`)

| Layer       | Technology                                        | Role                                                       |
| ----------- | ------------------------------------------------- | ---------------------------------------------------------- |
| Bundler     | Vite                                              | Dev server, HMR, production build                          |
| Framework   | React 19                                          | UI                                                         |
| Compiler    | React Compiler (via `@vitejs/plugin-react`)       | Auto-memoization at build time                             |
| Routing     | TanStack Router                                   | Typed URL search params + loaders + `<Link>`               |
| Data        | TanStack Query                                    | Cache, dedup, loading/error states                         |
| Styling     | Tailwind v4 + shadcn-style primitives over `@base-ui/react` | Token-driven dark theme                          |
| Validation  | Zod (v4) — `*.types.ts` per feature               | Wire-shape (`*DtoSchema`) → domain (`*Schema`) transforms  |
| Icons       | `lucide-react`                                    | Stroke-based; `currentColor`                               |
| Toasts      | Sonner + `next-themes`                            | User feedback for mutation failures                        |

## System Boundaries

### Server

- `server/routes/api.php` — flat list of ticket + user routes. No middleware groups.
- `server/app/Http/Controllers/TicketController.php` — thin controller. Each method parses + validates the request, delegates to `TicketService`, returns JSON. Catches `BusinessRuleException` → 422.
- `server/app/Services/TicketService.php` — business logic: list composition (filter + sort), status transitions (with the close-while-unassigned guard), assignment, and the auto-reopen sweep.
- `server/app/Exceptions/BusinessRuleException.php` — thrown by the service on a business-rule violation; caught by the controller.
- `server/app/Models/Ticket.php` — Eloquent model with `STATUSES` / `PRIORITIES` constants and the `assignee` relation.
- `server/app/Models/User.php` — bare Eloquent model (no auth traits).
- `server/app/Console/Commands/ReopenStaleHighPriorityTickets.php` — artisan command that calls `TicketService::reopenStaleHighPriority()` and reports the count.
- `server/database/migrations/` — `users` (trimmed: id, name, email, timestamps) + `tickets`.
- `server/database/seeders/` — `UserSeeder` + `TicketSeeder`; one ticket seeded with `updated_at` 50h in the past so the auto-reopen command has a target on a fresh database.

### Client

- `client/index.html`, `client/src/frontend.tsx`, `client/src/App.tsx` — SPA shell. `App` mounts `ThemeProvider`, `QueryClientProvider`, `RouterProvider`, and `Toaster`.
- `client/src/router.tsx` — TanStack Router: root route with `AppLayout` + `<Outlet />` and an index route at `/` that uses `validateSearch` + `stripSearchParams` for filter/sort URL state.
- `client/src/queryClient.ts` — shared `QueryClient` used by the router loader and the app.
- `client/src/features/users/users.types.ts` — `UserSchema` (DTO → domain transform). Shared by tickets feature for the `assignee` field and by the assignee dropdown.
- `client/src/features/tickets/` — vertical slice for the tickets feature.
  - `tickets.types.ts` — `TicketSchema` (DTO → camelCase domain), `TicketsSearchSchema`, `TICKETS_SEARCH_DEFAULTS`.
  - `tickets.queries.ts` — `ticketsQueryOptions(search)`; mutations land here as the dialog feature grows.
  - `components/TicketsPage.tsx` — page composition. Children (`TicketsTable`, `TicketFilters`, `TicketDialog`, `StatusBadge`) live alongside.
- `client/src/components/` — cross-feature shell (`AppLayout`, `TopBar`, `NotFound`, `PageLoader`).
- `client/src/components/ui/` — shadcn-style primitives. Add new ones via the shadcn CLI; do not hand-edit existing primitives.
- `client/src/assets/styles/index.css` — design tokens (CSS variables) + Tailwind v4 layer config.

## Data Flow

1. URL search params (`status`, `priority`, `user_id`, `sort`, `dir`) are parsed by `parseSearchParamsWithFallback` in `tickets.types.ts`.
2. The route loader calls `queryClient.prefetchQuery(ticketsQueryOptions(search))`; the page re-uses the same query options through `useQuery`.
3. `tickets.queries.ts` builds the URL and posts to `/api/tickets` (proxied to `http://localhost:8000` in dev). The response is parsed through `TicketSchema`, transforming snake_case to camelCase.
4. Components read camelCase domain objects; mutations invalidate `["tickets", search]`.

## Storage Model

- **SQL Server** (Docker volume `mssql-data`) — single source of truth. Schema lives in Laravel migrations.
- **TanStack Query cache** — in-memory; never persisted to localStorage.
- **URL search params** — canonical state for list filters + sort. Reload preserves the view.

## Auth and Access Model

No authentication. The brief doesn't require it. Endpoints are open; the React client and the API trust each other on the local network. CSRF is not in scope because no cookie-based session exists.

## Invariants

1. The `closed` status is never persisted while `assigned_user_id` is null — enforced at the controller layer; covered by a feature test.
2. Wire format on the network is snake_case (Laravel convention); React components only ever see the camelCase domain shape produced by `*Schema.transform()`.
3. Server modules under `server/` are never imported from the client and vice versa.
4. Filter / sort URL state is authoritative; the page does not hold a parallel copy in component state.
5. No hardcoded colors, hex, oklch, or font names in components — use tokens from `src/assets/styles/index.css`.
6. Tests run against SQLite in-memory; the docker stack runs SQL Server. Migrations stay portable between both.
