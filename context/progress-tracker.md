# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

Server side complete and committed. Client data layer (queries, mutations, util) in place; tickets feature components remain.

## Current Goal

**Unit 11 — README finalization + end-to-end verification.**

## Build Order

Each unit is one verifiable PR-sized change. Do not start the next unit until the current one is verified end to end.

1. ~~Server: strip starter + scaffold ticket domain.~~
2. ~~Server: docker stack.~~
3. ~~Server: TicketService + controller.~~
4. ~~Server: auto-reopen command + schedule.~~
5. ~~Server: feature tests.~~
6. ~~Server: seeders.~~
7. ~~Client: mutation hooks + users query.~~
8. **Client: `TicketsTable` + `StatusBadge` + `PriorityBadge`.** Table column set (Title, Status, Priority, Assignee, Created). Sortable: Created, Priority. Row click opens the edit dialog. Badges using the semantic tokens.
9. **Client: `TicketFilters`.** Three selects (status / priority / assignee) above the table. Each select drives a URL search param via `useNavigate`. Selecting "Any" clears that param.
10. **Client: `TicketDialog`.** Single dialog reused for create + edit. Fields: title, description, priority, assignee, status (edit only). Client-side warning when status is `closed` and assignee is empty. Submits a create or update mutation; surfaces server 422s via toast.
11. **Verification + README finalization.** Walk the success criteria in `project-overview.md`. Root `README.md` covers install/run, project structure, Part B code-refactor write-up, the complex-query callout, the auto-reopen rule, and the AWS deployment section.

## Completed

- Context files synced to the real project (project-overview, architecture, code-standards, ui-context, ai-workflow-rules, this file).
- **Client scaffold.** Switched the BloxTax-derived Bun-native server entry to plain Vite as the bundler — Bun stays as the package manager and script runner. `vite.config.ts` with React + React Compiler plugin + `@tailwindcss/vite` + `@/` alias + dev proxy to `http://localhost:8000`. `tsconfig.json` split into root + app + node references. `index.html` moved to the client root. `frontend.tsx` stripped of the old Bun HMR call. Drizzle, the old `Bun.serve` entry, and the transactions feature removed. `bun run dev` boots cleanly.
- **Tickets feature scaffold.** `features/users/users.types.ts` exports `UserSchema` (DTO → camelCase domain via `transform`). `features/tickets/tickets.types.ts` exports `StatusSchema`, `PrioritySchema`, `TicketSchema` (DTO → camelCase), `TicketsSearchSchema`, `TICKETS_SEARCH_DEFAULTS`, `parseSearchParamsWithFallback`. `tickets.queries.ts` exports `ticketsQueryOptions(search)` with response parsing through Zod. Placeholder `TicketsPage` mounted at `/`. Router wired with `validateSearch` + `stripSearchParams` + loader prefetch so URL filter/sort state is live from day one.
- **Unit 1 — Server: strip starter + scaffold ticket domain.** Deleted Quiz models / controllers / migrations / seeders and the Sanctum auth scaffolding (login controller, personal-access-tokens migration, package dep, sanctum config, cors `sanctum/csrf-cookie` path). Trimmed the `users` migration to `id, name, email, timestamps`. `Ticket` model with `STATUSES`/`PRIORITIES` constants, `assignee` BelongsTo, integer cast on `assigned_user_id`. `tickets` migration with the indexes for `status+priority` and `assigned_user_id`. Updated `composer.json` (`php: ^8.2`, dropped Sanctum), regenerated lock + vendor inside the container.
- **Unit 2 — Server: docker stack.** Root `docker-compose.yml` brings up `mssql` (SQL Server 2022, healthcheck via `sqlcmd`) + `app` (Laravel API). `server/Dockerfile` bakes in `msodbcsql18` + `pecl install sqlsrv pdo_sqlsrv` so the reviewer only needs `docker compose up`. Layers ordered cheapest-changing → most-changing for cache reuse. `server/docker-entrypoint.sh` runs `docker/ensure-database.php` (creates the `tickets` database on the `master` connection if missing), then `php artisan migrate --force`, then `php artisan serve`. `.env.example` documents `DB_TRUST_SERVER_CERTIFICATE=true` for local Docker only, with a note in the README explaining the trade-off.
- **Unit 3 — Server: TicketService + controller + routes + requests.** `app/Services/TicketService.php` owns `query(filters, sort, dir)`, `create`, `update`, `changeStatus`, `assign`, `reopenStaleHighPriority`. `changeStatus` throws `BusinessRuleException` when closing a ticket with no assignee. The Laravel exception handler (`app/Exceptions/Handler.php`) renders that exception globally as 422 with `{message}` so controllers stay free of try/catch. `TicketController` is a thin delegator; `UserController` exposes the assignee dropdown list. `StoreTicketRequest` + `UpdateTicketRequest` for body-shaped endpoints; inline `$request->validate(...)` for the one-rule status/assign endpoints. Routes are flat in `routes/api.php`. Smoke-tested the close-while-unassigned path returns 422 with the expected message; closing after assignment returns 200; invalid `priority` returns Laravel's 422 validation error shape.
- **Unit 4 — Server: complex list query.** The "complex query" referenced by the assignment lives in `TicketService::query`: when `sort=priority`, the service composes `ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END` so priority sorts logically (high → medium → low) instead of alphabetically (high → low → medium). Filters and direction whitelisted in the same method. Documented in the README write-up alongside the Part B refactor.
- **Unit 5 — Server: auto-reopen command + scheduler.** `app/Console/Commands/ReopenStaleHighPriorityTickets.php` (`tickets:reopen-stale`) delegates to `TicketService::reopenStaleHighPriority`, reports the count, returns `Command::SUCCESS`. Registered in `app/Console/Kernel.php` to run hourly. Manual run against a seeded stale ticket flipped `in_progress` → `open` as expected.
- **Unit 6 — Server: feature tests.** `tests/Feature/TicketApiTest.php` (8 tests) covers create, filter (status + priority), close-while-unassigned (422), close-while-assigned (200), assign, sort-by-priority ordering, the auto-reopen artisan command, and invalid-priority validation. `phpunit.xml` runs tests against SQLite in-memory for speed (the production stack still uses SQL Server). Trade-off noted in the README. Fixed a subtle bug: `Ticket::create` only returns the columns you set, so the JSON response was missing `status`/`description` defaults — service now calls `->refresh()->load('assignee')` so the response shape is complete.
- **Unit 6.5 — Seeders.** `database/factories/TicketFactory.php` with a `staleHighPriority()` state that backdates `updated_at` by 50 hours. `TicketSeeder` seeds 15 random tickets plus one deliberately stale high-priority titled "Stale fire — auto-reopen demo" so the auto-reopen command has a target on a fresh DB. Wired into `DatabaseSeeder`.
- **Brand swap.** Replaced the BloxTax-inherited "crypt.io" wordmark + logo with a Ticket Master mark (folded-ticket SVG, two-tone teal on a rounded square) and the wordmark `Ticket<span text-primary>Master</span>`. Same `logo.svg` is wired as the favicon via `<link rel="icon">` in `index.html`.
- **Unit 8 — Client: visual primitives + table.** `StatusBadge` (color-coded pill with leading dot — success/info/muted-foreground). `PriorityIndicator` (3-bar visual + label — warning/info/muted-foreground). `AssigneeCell` (shadcn `Avatar` with initials fallback + deterministic OKLCH hue per `user.id`, em-dash for null). `TicketsTable` (shadcn `Table` primitives, columns ID/Title/Status/Priority/Assignee/Updated, sortable Priority + Updated via internal `SortHeader` adapting BloxTax's `aria-sort` pattern, row click invokes `onRowClick`). `TicketsTableSkeleton` mirrors column widths. `TicketsEmptyState.tsx` exports `TicketsEmpty` / `TicketsFilterEmpty` / `TicketsError`. `src/lib/format.utils.ts` adds `formatShortDate` + `getInitials`. shadcn `avatar` + `dialog` primitives added via the CLI.
- **Unit 9 — Client: filters + page integration.** `TicketFilters` — three shadcn selects (status / priority / assignee, assignee list via `useUsers`) plus a "Clear filters (N)" ghost button when any filter is active. Sentinel `"all"` value maps back to `undefined` so the search schema only ever stores real filter values. `TicketsPage` rewrite reads typed search via `useSearch({ from: "/" })`, writes via `useNavigate`. Sort toggles between asc/desc on the active field. Branches: pending → skeleton, error → error, success + empty + filters → filter-empty, success + empty + no filters → empty, success + rows → table.
- **Unit 10 — Client: TicketDialog.** Single component handles create + edit, derived from whether `ticket` prop is non-null. Fields: title (`Input`), description (`Textarea`), priority + assignee + status (`Select`, status edit-only). Local `useState` per field — no react-hook-form for five fields. Submit dispatches `useCreateTicket` (create) or `useUpdateTicket` + `useChangeStatus` (edit) sequentially when both base fields and status changed. Inline `dialog-warn`-style alert when status is `closed` and `assignedUserId` is null; server still enforces the rule, the client just nudges early. Errors surface via `sonner` `toast.error(err.message)` extracted from `HttpError`.
- **Unit 7 — Client: mutation hooks + users query.** New `src/lib/http.utils.ts` — `requestJson` centralizes fetch + JSON parsing + Laravel-style error message extraction; throws a typed `HttpError`. `features/tickets/tickets.queries.ts` exports `ticketsEndpoints` (object of API paths), `ticketsKeys` (factory: `all` / `lists()` / `list(search)`), the list `queryOptions`, and mutation hooks `useCreateTicket` / `useUpdateTicket` / `useChangeStatus` / `useAssign`. Each mutation hits the endpoint via `requestJson`, parses the response through `TicketSchema` (DTO → camelCase), and invalidates `ticketsKeys.all` on success. `features/users/users.queries.ts` mirrors the same shape with `usersEndpoints`, `usersKeys`, and a `useUsers` hook (5-min stale time — the assignee list barely changes). New client conventions captured in `code-standards.md` § Data Layer.

## In Progress

- None.

## Next Up

- Unit 11 — End-to-end verification + README finalization (Part B refactor write-up, complex-query callout, AWS deployment section).

## Open Questions / Deferred

- **Pagination**: list endpoint currently returns the full filtered set. If seed volume grows, switch to page-number paging on `GET /api/tickets`.
- **Optimistic updates**: mutations will rely on invalidation when they land in Unit 7. Adding optimistic updates for the inline status quick-change (if it ends up shipping) would be cheap; for the dialog edit it's not worth the complexity.
- **Light theme**: tokens are theme-neutral so a `.light { ... }` block + a header toggle drops in later without touching consumers. Persistence + flash-on-load handling are open.
- **Container platform**: SQL Server image is `linux/amd64`; Apple Silicon runs it under Rosetta emulation. Works fine for dev; production would deploy x86_64 or use Azure SQL Edge.

## Architecture Decisions

- **No authentication.** The brief does not require it; carrying auth scaffolding from the starter would be dead weight that hurts review.
- **Service layer in Laravel.** Controllers parse, delegate, respond. `TicketService` owns the business rules. `BusinessRuleException` rendered globally as 422 in `Handler.php` so controllers are pure delegation.
- **SQL Server in Docker, SQLite in tests.** Production uses SQL Server via Docker so reviewers don't need a local install. Tests run on SQLite in-memory for speed. Migrations stay portable.
- **`pdo_sqlsrv` baked into the API container.** Reviewer runs `docker compose up`; no manual PECL / ODBC steps.
- **Encrypt-yes + Trust-cert-yes for local SQL Server.** Connection is TLS-encrypted; chain validation skipped because the container ships a self-signed cert. README documents flipping `DB_TRUST_SERVER_CERTIFICATE=false` in any environment with a real CA-issued cert.
- **`ensure-database.php` in the entrypoint.** SQL Server doesn't auto-create databases on connect. The entrypoint creates `tickets` against `master` if it doesn't exist, then migrates. Idempotent — no-op after first boot because the `mssql-data` volume persists the database.
- **Plain `string` columns for `status` and `priority`** with `in:` validation. SQL Server has no native enum type; one migration that works on both backends is easier to defend than a SQL-Server-specific solution. `Ticket::STATUSES` / `Ticket::PRIORITIES` constants are the single source of truth referenced in validation, controller, and tests.
- **`Ticket::create()->refresh()` after insert.** Eloquent only returns the columns you passed in; refresh re-reads the row so DB defaults (`status='open'`) make it into the JSON response.
- **Integer cast on `assigned_user_id`** — SQL Server returns numeric columns as PHP strings; the cast keeps the wire shape consistent with the (integer) ID schema.
- **Bun as the client package manager + script runner.** Vite is the bundler underneath. The earlier "switched to Vite" framing was about replacing the Bun-native `Bun.serve` HTTP server, not Bun itself. README documents an npm fallback (`npm install && npm run dev`) for reviewers without Bun installed.
- **TanStack Router for URL state.** Five typed search params (`status`, `priority`, `user_id`, `sort`, `dir`) need validation + typed access on both the loader and component side. Hand-rolling `URLSearchParams` would cost more than the router does.
- **Zod (v4) for wire-shape validation + DTO → domain transforms.** A single schema gives parsing, coercion, and a typed camelCase domain shape that components consume. Wire format stays snake_case so the API contract is conventional Laravel.
- **React Compiler enabled** via `@vitejs/plugin-react` + `babel-plugin-react-compiler`. Auto-memoization removes the need for manual `useMemo` / `useCallback`.
- **Shared HTTP helper in `src/lib/http.utils.ts`.** Centralizes fetch + JSON parsing + Laravel error-message extraction. Throws `HttpError` (typed status + message). Feature queries wrap it with Zod for runtime validation. Avoids `fetch` boilerplate scattered across hooks.
- **Endpoint constants + query-key factories per feature.** `<feature>Endpoints` and `<feature>Keys` exported from each feature's queries file. Pays back the moment a route or key needs to change — one edit instead of grep-and-replace.

## Session Notes

- Container `app` failed to boot the first time because `.env` shipped with `DB_CONNECTION=sqlite` (Laravel default) and Laravel's Dotenv read it before the compose env vars took effect. Fix: align `.env` to the SQL Server values from `.env.example` and `php artisan config:clear` once.
- First Docker build pulled `php:8.2-cli` and resolved to Debian trixie (13); the Microsoft repo line targeted bookworm (12), so the install failed. Pinned base image to `php:8.3-cli-bookworm` (8.2 → 8.3 because `pdo_sqlsrv` latest requires PHP ≥ 8.3 anyway).
- `Hook::renderable(BusinessRuleException ...)` keys on the request's `expectsJson()` so HTML requests still fall through to Laravel's default rendering.
