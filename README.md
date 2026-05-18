# Ticket Master

A small ticket-management system: a Laravel API backed by SQL Server, a React SPA, and a Docker stack to run them.

## Stack


| Layer    | Technology                                                       |
| -------- | ---------------------------------------------------------------- |
| Backend  | PHP 8.3, Laravel 10                                              |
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
docker compose exec app php artisan db:seed
```

The container's entrypoint copies `.env.example` to `.env` on first boot, generates an `APP_KEY` if missing, and runs migrations. Only the seed step is left for spinning up the database.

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
│   ├── Dockerfile            # php:8.3-cli + msodbcsql18 + pdo_sqlsrv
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

## Auto-reopen rule

High-priority tickets untouched for 48h flip back to `open`. The schedule is registered in `app/Console/Kernel.php` (`tickets:reopen-stale` → hourly).

To verify it: the seeder includes a deliberately stale high-priority ticket. Run the command manually and the count printed is the rows it flipped:

```sh
docker compose exec app php artisan tickets:reopen-stale
```

In production this is invoked by a platform scheduler (system cron / EventBridge / k8s CronJob) hitting `php artisan schedule:run` every minute, not a long-running container.

## Part B - `getOpenTickets()` refactor write-up

This code was asked to be refactored:

```php
public function getOpenTickets()
{
    $tickets = DB::select("SELECT * FROM tickets WHERE status = 'open'");
    return $tickets;
}
```

The refactored version + explanation:

```php
public function getOpenTickets($pageSize, $nextId)
{
    return Ticket::with('assignee')
        ->where('status', Ticket::STATUS_OPEN)
        ->where('id', '>', $nextId)
        ->orderBy('id')
        ->limit($pageSize)
        ->get();
}
```

Changed according to best practices:

1. Used eloquent model using the ::with method, gives us prepared statements
  and a single db query for getting the asignee relation for free. (instead of joining/  
   making a query loop, eloquent selects the tickets then does select  from users where  
   id IN (...ticket user ids))
2. Used orderBy id desc, which will show the user the most up-to-date tickets first
  (could also used date, but would still need id to keep stable)
3. Cursor based pagination - in case the row count grows, we need to keep our query
  lightweight and fast for our users, cursor based pagination is immune to db growth,
   unlike limit/offset pagination (allthough does have its trade offs if we want specific
   pages).
4. Used a constant for the open status instead of magic string - hard coded strings,
  could lead to typos and potential bugs.  

5. Optional*: select explicitly needed columns from the entity (e.g: id, title, description, status, assignee..) instead  
of taking all of them.

