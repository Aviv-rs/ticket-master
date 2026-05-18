# AI Workflow Rules

## Approach

Build this project incrementally using a spec-driven workflow. The files in `context/` define **what** to build, **how** to build it, and **what state** progress is in. Always implement against these specs. Do not infer or invent behavior from scratch. If a spec is silent, ask — do not guess.

The developer will be interviewed on this codebase. Every file, every dependency, every line must be defendable in a live conversation. AI-generated code the developer cannot explain is a regression, not a contribution.

## Scoping Rules

- Work on one feature unit at a time. A unit is a single bullet from the **Build Order** in `progress-tracker.md`.
- Prefer small, verifiable increments over large speculative changes. Each unit should be runnable end-to-end before the next begins.
- Do not combine unrelated system boundaries (e.g. UI + new server route + DB migration) in one step.
- If a change cannot be verified end to end in under 5 minutes, the scope is too broad — split it.

## When to Split Work

Split an implementation step if it combines:

- Frontend feature work and a new server endpoint.
- A new migration and the UI that consumes it.
- Token / theme changes and component changes.
- Behavior not clearly defined in `project-overview.md` or `architecture.md`.

## Handling Missing Requirements

- Do not invent product behavior not defined in the context files.
- If a requirement is ambiguous, resolve it in the relevant context file *before* implementing.
- If a requirement is missing, log it under **Open Questions** in `progress-tracker.md` and pause that unit until it's answered.

## Protected Files

Do not modify these unless explicitly instructed:

- `client/src/components/ui/*` — shadcn primitives. Add new ones via the shadcn CLI; do not hand-edit existing primitives.
- `client/package.json`, `server/composer.json` — only modify via `bun add` / `composer require`. No hand-edits.

## Naming Discipline

- Common industry terms only. `Dto` for wire shapes, plain noun for domain types. No invented vocabulary (`Wire`, `Raw`, `Outer`).
- No single-letter variables — not even in `.transform((t) => ...)` callbacks. Spell `(ticket)` / `(user)`.
- API paths are lowercase plural nouns; no abbreviations a non-engineer wouldn't recognize.
- The codebase makes no reference to the hiring organization, to other take-home assignments, or to absolute machine paths. The product name is **Ticket Master**.

## External Dependencies

Every new dependency needs a one-line justification in **Architecture Decisions** in `progress-tracker.md` before being installed. If the justification is "I want it," do not install it.

## Comments

Default to no comments. Add one only when the *why* is not obvious from the code. Never paraphrase what the next line obviously does — code should be self-explanatory through naming.

## Keeping Docs in Sync

Update the relevant context file in the same commit any of these change:

- System architecture or boundaries → `architecture.md`.
- Storage decisions, invariants → `architecture.md`.
- Code conventions → `code-standards.md`.
- Visual tokens, layout patterns, copy voice → `ui-context.md`.
- Feature scope, success criteria → `project-overview.md`.
- Implementation status → `progress-tracker.md` (every unit).

## Before Moving to the Next Unit

1. The current unit works end to end within its defined scope.
2. No invariant in `architecture.md` is violated.
3. `progress-tracker.md` has been updated: completed item moved to **Completed**, next unit set as **Current Goal**.
4. `docker compose up` boots the backend cleanly; `bun run dev` boots the client cleanly; `php artisan test` is green.
5. The diff is something the developer can walk a panel through, line by line, without notes.
