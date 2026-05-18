# Ticket Master

## Overview

A full-stack ticket-management system that mimics an internal-tools surface inside an organization. A Laravel API backed by SQL Server exposes CRUD over tickets; a React SPA lets users list, filter, create, edit, and change the status of tickets through a clean dialog-based UI.

Every file, every dependency, every line must be defendable in a live conversation. AI-generated code the developer cannot explain is a regression, not a contribution.

## Goals

1. Cover every required item in the assignment brief (`./Instructions.pdf` at repo root):
   - **Part A** — Laravel REST API for Tickets + Users with the required filters, sort, and business rules.
   - **Part B** — Refactor of the provided `getOpenTickets()` snippet, written up in the README.
   - **Part C** — Frontend that lists tickets, creates new tickets, and changes their status.
2. Deliver the chosen bonuses (Part D):
   - React frontend (covers Part C).
   - AWS deployment write-up in the README.
3. Keep the codebase small, idiomatic, and explainable: flat controllers, no service/repository layers, no clever abstractions.
4. Use SQL Server via Docker so a reviewer can run `docker compose up` and have the entire backend stack live.

## Required Behavior

### Entities

- **User**: `id`, `name`, `email`, `createdAt`.
- **Ticket**: `id`, `title`, `description`, `status` (`open` / `in_progress` / `closed`), `priority` (`low` / `medium` / `high`), `assignedUserId`, `assignee`, `createdAt`, `updatedAt`.

### API

- `GET /api/tickets` — list with optional filters (`status`, `priority`, `user_id`) and sort (`sort=created_at|priority`, `dir=asc|desc`).
- `POST /api/tickets` — create.
- `PATCH /api/tickets/{id}` — update fields.
- `PATCH /api/tickets/{id}/status` — change status.
- `PATCH /api/tickets/{id}/assign` — set the assigned user.
- `GET /api/users` — list users for the assignee dropdown.

### Business Rules

1. A ticket cannot transition to `closed` while `assignedUserId` is null.
2. Any `priority = high` ticket that has not been touched for over 48 hours is automatically returned to `open`. Implemented as a Laravel artisan command on the hourly scheduler.

### Frontend Flow

1. User opens `/` — the tickets table renders, defaulted to sort by `created_at desc`.
2. The filter bar above the table exposes status / priority / assignee selects. URL search params reflect the active filters so the view is shareable.
3. Click on a row opens an edit dialog. The dialog exposes title, description, priority, assignee, and (in edit mode) status.
4. "New ticket" button opens the same dialog in create mode.
5. Server-rejected closes (no assignee) surface as a toast; a client-side warning prevents most accidental attempts.

## Scope

### In Scope

- One page (`/`), one resource (tickets), the API contract above.
- Dark-mode-only theme driven by design tokens in `src/assets/styles/index.css`.
- Single-dialog create + edit (no inline cell editing).
- Feature tests for the key flows (create, filter, status guard, assign, sort, auto-reopen).
- Dockerized backend: SQL Server container + PHP container with `pdo_sqlsrv` baked in.

### Out of Scope

- Authentication, multi-tenancy, role-based access.
- Light theme, i18n, charts, dashboards.
- Inline cell editing, drag-and-drop reordering, attachments, comments.
- A separate Node.js stats service (listed as optional in the brief and not chosen).

## Success Criteria

1. `docker compose up -d` starts SQL Server + the Laravel API; `docker compose exec app php artisan migrate --seed` populates the database.
2. `bun install && bun run dev` in `client/` boots the SPA at `http://localhost:5173` with no console warnings; API calls are proxied to `http://localhost:8000`.
3. `php artisan test` passes all feature tests.
4. `php artisan tickets:reopen-stale` flips qualifying high-priority tickets back to `open` and logs the count.
5. Filter + sort URL state survives a reload and is shareable.
6. Attempting to close an unassigned ticket returns 422 with a clear message; the UI surfaces it as a toast.
7. The README documents install, run, project structure, the Part B refactor, the AWS deployment notes, and the complex query.
