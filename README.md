# Ticket Master

A small ticket-management system: a Laravel API backed by SQL Server, a React SPA, and a Docker stack to run them.

## Stack

| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Backend  | PHP 8.2, Laravel 10                                              |
| Database | SQL Server 2022 (Docker)                                         |
| Frontend | React 19, Vite, TypeScript, TanStack Router + Query, Tailwind v4 |
| Tests    | PHPUnit (feature tests), SQLite in-memory                        |

## Prerequisites

- Docker + Docker Compose
- Bun ≥ 1.3 (for the client)

## Run

### Backend (Docker)

```sh
docker compose up -d --build
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate --seed
```

The API listens on `http://localhost:8000`.

> The first build takes a few minutes — the API container compiles `pdo_sqlsrv` and `sqlsrv` PECL extensions and installs the Microsoft ODBC driver. Subsequent builds are cached.

### Frontend

```sh
cd client
bun install
bun run dev
```

The client serves on `http://localhost:5173` and proxies `/api/*` to the backend.

**Don't have Bun?** Install in one line (`curl -fsSL https://bun.sh/install | bash`), or fall back to npm — the scripts are npm-compatible:

```sh
cd client
npm install
npm run dev
```

## Database Connection Note

`server/.env.example` ships with `DB_TRUST_SERVER_CERTIFICATE=true`. This is **for local Docker only**. The SQL Server container generates a self-signed certificate; TLS stays on (encrypted bytes on the wire) but the chain isn't validated because there's no PKI locally. In any environment with a real CA-issued cert (RDS, a managed instance, etc.) set `DB_TRUST_SERVER_CERTIFICATE=false`.

## Project Structure

```
./
├── docker-compose.yml        # mssql + Laravel API
├── context/                  # spec-driven workflow docs
├── server/
│   ├── Dockerfile            # php:8.2-cli + msodbcsql18 + pdo_sqlsrv
│   ├── app/Models            # User, Ticket
│   ├── app/Http/Controllers  # TicketController, UserController
│   ├── app/Services          # TicketService (business rules)
│   ├── app/Console/Commands  # ReopenStaleHighPriorityTickets
│   ├── database/migrations
│   └── tests/Feature
└── client/
    └── src/features
        ├── tickets/          # TicketsPage, table, filters, dialog
        └── users/            # shared User schema + queries
```

## Tests

```sh
docker compose exec app php artisan test
```

## Useful Commands

```sh
docker compose exec app php artisan tickets:reopen-stale    # manual trigger
docker compose exec app php artisan schedule:work           # run scheduler in dev
docker compose exec app php artisan migrate:fresh --seed    # reset DB
```

## Sections to expand as the build lands

- Part B — `getOpenTickets()` refactor write-up
- Complex query callout
- AWS deployment notes
