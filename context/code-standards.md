# Code Standards

## Guiding Principle

Readable, self-explanatory code wins over clever abstractions. Every line must be defendable. Three obvious lines beat one clever one.

## General

- One module, one responsibility.
- Default to **no comments**. Add a one-liner only when the *why* is not obvious from the code. Never paraphrase what the next line does.
- Fix root causes; do not stack workaround branches.
- Delete dead code. Strip starter demo files as their replacements land.

## Naming

- **No single-letter variables.** Loop indices are `index`, callback args take meaningful names (`ticket`, `user`, `event`, `error`). One extra word is cheap; grepping for `t` is not.
- **Common industry terms over invented ones**: `Dto` for API wire shapes, plain noun (`Ticket`, `User`) for the domain shape. No `Wire`, `Raw`, `Outer`, `Inner`.
- **Files**: kebab-case with a `.layer` suffix for non-component files (`tickets.types.ts`, `tickets.queries.ts`); PascalCase for component files (`TicketsTable.tsx`).
- **Utility / helper modules**: use the `*.utils.ts` suffix (`http.utils.ts`, `format.utils.ts`). The suffix signals "stateless helpers" from the file tree alone. The third-party shadcn `src/lib/utils.ts` keeps its name (`cn` helper).
- **API paths**: lowercase, plural nouns. `/api/tickets`, `/api/users`.
- **Type names describe the thing, not the layer**: `Ticket`, `TicketsPage`, `TicketsSearch` — not `TicketDTO`, `ITicket`, `TicketModel`.

## TypeScript (client)

- `strict: true`. No `any`. Prefer `unknown` at boundaries and narrow.
- **Zod v4 idioms**: `z.email()` / `z.url()` / `z.uuid()` — not `z.string().email()`.
- Validate all external input at the system boundary. Each feature's `*.types.ts` owns its Zod schemas.
- **Wire vs domain split**: Laravel emits snake_case; React sees camelCase. Each feature exports a `*DtoSchema` (snake_case mirror of the API response) and a `*Schema` produced by `*DtoSchema.transform()` that flips field names. Components and hooks only ever consume the camelCase domain type.
- Discriminated unions over boolean flags when state has more than two shapes (`status: "open" | "in_progress" | "closed"`, not three booleans).

## React (React 19)

- Function components only.
- Hooks at the top, early returns next, JSX last.
- React Compiler is enabled and handles memoization. Do not write `useMemo` / `useCallback` defensively.
- List data goes through TanStack Query; components consume `ticketsQueryOptions(search)` via `useQuery`.
- Loading and error states are handled at the component closest to the data, not pushed to the page root.

## Data Layer (client)

- **No raw `fetch` in hooks or components.** Use `requestJson` from `src/lib/http.utils.ts`. It centralizes JSON parsing, error-message extraction (reads `body.message` from Laravel 422 responses), and throws a typed `HttpError`. Feature queries wrap it with their Zod schema for runtime validation.
- **API endpoints are constants, not magic strings.** Each feature exports an `<feature>Endpoints` object (`ticketsEndpoints.update(id)`, `usersEndpoints.list`). Components and hooks reference the constant — never inline the URL.
- **Query keys come from a factory, not inline tuples.** Each feature exports `<feature>Keys` with `all`, `lists()`, `list(params)`, `detail(id)` shapes (TanStack Query convention). Invalidation uses `queryClient.invalidateQueries({ queryKey: ticketsKeys.all })`; `useQuery` reads from `ticketsKeys.list(search)`. This keeps invalidation scopes explicit and prevents the "I edited the key in one place but not the other" bug.
- **Mutation hooks invalidate, they don't reach into the cache.** After a successful mutation, call the feature's invalidator (`useInvalidateTickets`) and let TanStack Query refetch. Optimistic updates are opt-in for specific hot paths, not the default.

## Laravel (server)

- **Service layer keeps controllers thin.** A controller method parses the request, calls a service, and returns the response. Business rules (close-without-assignee guard, auto-reopen logic, filter/sort composition) live in `app/Services/TicketService.php`. Services take primitives or models in and return models / collections — they never touch `Request` or `Response`.
- **Business-rule violations** throw a typed exception (`BusinessRuleException` or similar) that the controller catches and maps to a 422 `{ message }` response.
- **No repositories.** Services call Eloquent directly. Adding a repository on top of Eloquent for a project this size is ceremony with no payoff.
- **No global scopes, no model events.** Magic that fires invisibly is the opposite of readable.
- **Plain constants on the model** beat a separate enum file for three-value lists: `Ticket::STATUSES` and `Ticket::PRIORITIES`.
- **FormRequest where it earns its keep.** Use `StoreTicketRequest` + `UpdateTicketRequest` for body-shaped endpoints. For one-line bodies (`PATCH /status`, `PATCH /assign`), inline `$request->validate([...])` is fine.
- **Migrations stay portable**: no enum column types (SQL Server doesn't have them); use `string` + a validation rule. Tests run on SQLite, production runs on SQL Server — the migration must work on both.

## Styling

- Use design tokens defined in `client/src/assets/styles/index.css`. No hardcoded hex / rgb / oklch in components.
- Tailwind v4 utility classes only. No inline `style={{}}` except for truly dynamic values.
- Border radius: `rounded-md` for chips/badges/inputs, `rounded-lg` for cards/table panel, `rounded-xl` for modals.

## API Conventions

- Predictable shapes: list returns an array of tickets; single-resource endpoints return the ticket object with `assignee` eager-loaded.
- Business-rule rejections return 422 with `{ message: string }`.
- Validation errors come back as Laravel's default 422 with `{ message, errors }`.
- No mutating verbs beyond what's listed in `architecture.md`. The API is intentionally small.

## File Organization (client)

- `src/features/<feature>/` — vertical slice.
  - `<feature>.types.ts` — Zod schemas + types (Dto + domain + search params).
  - `<feature>.queries.ts` — TanStack Query `queryOptions` factory + mutation hooks.
  - `components/` — feature components.
- `src/components/` — cross-feature shell.
- `src/components/ui/` — shadcn primitives (read-only; add via the CLI).
- `src/lib/` — generic cross-feature utils (`cn` etc.).
- `src/assets/styles/` — global CSS + design tokens.

## File Organization (server)

- `app/Models/` — `User`, `Ticket`.
- `app/Http/Controllers/` — `TicketController`, `UserController`. Flat; no subdirectories until they earn their keep.
- `app/Http/Requests/` — `StoreTicketRequest`, `UpdateTicketRequest`.
- `app/Services/` — `TicketService` (list with filters/sort, status transitions, assign, auto-reopen sweep).
- `app/Exceptions/` — `BusinessRuleException` (mapped to 422 by `TicketController`).
- `app/Console/Commands/` — `ReopenStaleHighPriorityTickets` (delegates to `TicketService`).
- `database/migrations/`, `database/seeders/` — standard Laravel layout.
- `tests/Feature/TicketApiTest.php` — feature tests.
