# UI Context

## Theme

Dark mode in v1. The product is a dense, technical workspace for scanning ticket data — layered near-black backgrounds, vivid status colors used sparingly, no decorative gradients or imagery in product chrome. Token names are theme-neutral so a future `.light` overrides block + header toggle adds light support without touching components. `<html>` carries `class="dark"`.

## Design Tokens

All colors, radii, fonts, and motion live as CSS custom properties in `client/src/assets/styles/index.css` using shadcn/ui's standard token names. Components read tokens through Tailwind utilities or `var(--token)` — **never** hardcoded hex, rgb, or oklch values inline.

## Colors

| Role                           | CSS Variable               | Usage                                                  |
| ------------------------------ | -------------------------- | ------------------------------------------------------ |
| Page background                | `--background`             | Outer page chrome                                      |
| Page foreground / primary text | `--foreground`             | Default text color                                     |
| Card / panel surface           | `--card`                   | Tickets table panel, filter bar, dialog background     |
| Card foreground                | `--card-foreground`        | Text on card surfaces                                  |
| Popover surface                | `--popover`                | Dropdowns, select menus                                |
| Popover foreground             | `--popover-foreground`     | Text inside popovers                                   |
| Primary accent                 | `--primary`                | Primary buttons, focus ring base                       |
| Primary foreground             | `--primary-foreground`     | Text/icon on primary surface                           |
| Secondary surface              | `--secondary`              | Secondary buttons, subtle fills                        |
| Muted surface                  | `--muted`                  | Empty states, table header bg, skeleton rows           |
| Muted foreground               | `--muted-foreground`       | Helper text, column labels                             |
| Accent                         | `--accent`                 | Hover layers on rows, popover items                    |
| Border                         | `--border`                 | Universal 1px divider color                            |
| Input border                   | `--input`                  | Form control borders                                   |
| Focus ring                     | `--ring`                   | 2px focus outline                                      |
| Destructive                    | `--destructive`            | Error states, close-status confirmations               |
| Success                        | `--success`                | `Open` status badge                                    |
| Warning                        | `--warning`                | `High` priority badge                                  |
| Info                           | `--info`                   | `In progress` status badge                             |

Status colors use semantic names instead of the shadcn default `--chart-N` slots — clearer intent at the call site.

## Typography

| Role      | Font                    | CSS Variable  | Where                              |
| --------- | ----------------------- | ------------- | ---------------------------------- |
| UI / body | Inter Variable          | `--font-sans` | Everything by default              |
| Mono      | JetBrains Mono Variable | `--font-mono` | Ticket IDs, timestamps in detail   |

Loaded as local variable fonts via `@font-face` in `src/assets/styles/index.css`. Sizes follow Tailwind's scale; body is `text-sm`, table rows use `text-[13px]`. Weights: 400 body, 500 strong, 600 numeric emphasis. No 700 in product chrome.

## Border Radius

| Context                       | Class          |
| ----------------------------- | -------------- |
| Inline (chips, badges)        | `rounded-md`   |
| Inputs, buttons               | `rounded-md`   |
| Cards, table panel            | `rounded-lg`   |
| Modals, popovers              | `rounded-xl`   |
| Avatars                       | `rounded-full` |

## Status & Priority Badges

| Status        | Token           | Tone                       |
| ------------- | --------------- | -------------------------- |
| `open`        | `--success`     | Inbound / fresh            |
| `in_progress` | `--info`        | Active / being worked on   |
| `closed`      | `--muted`       | Terminal / archived        |

| Priority      | Token           | Tone                       |
| ------------- | --------------- | -------------------------- |
| `low`         | `--muted`       | Default / informational    |
| `medium`      | `--secondary`   | Standard                   |
| `high`        | `--warning`     | Needs attention            |

## Component Library

shadcn/ui primitives in `client/src/components/ui/`. Add new ones via the shadcn CLI; do not hand-edit. Feature composition (`TicketsTable`, `TicketFilters`, `TicketDialog`, `StatusBadge`) lives under `client/src/features/tickets/components/`.

## Layout Patterns

- **Page chrome**: `TopBar` (`h-16`) with brand + page title + "New ticket" action. No sidebar in v1.
- **Content**: a centered `max-w-screen-2xl` panel containing the filter bar, the table panel, and (later) pagination.
- **Filter bar**: horizontal row of selects (status / priority / assignee) above the table on desktop.
- **Table panel**: card-styled (`--card` + 1px border + `rounded-lg`), full panel width, sticky `<thead>`. Click a row to open the edit dialog.
- **Dialog (`TicketDialog`)**: centered overlay, `rounded-xl`, max-width `~520px`. Used for both create and edit; mode is determined by whether a ticket is passed in.

## Interaction States

- Hover (rows): brighten background one step toward `--accent`; brighten border ~6% lightness.
- Hover (buttons): brighten background by ~5% lightness.
- Press (buttons): `transform: scale(0.98)` for 80ms.
- Focus (`:focus-visible`): 2px solid `--ring`, 2px offset.
- Motion: standard easing `cubic-bezier(0.4, 0, 0.2, 1)`, durations 150ms (micro), 200ms (state), 300ms (layout). No spring/bounce.

## Formatting

- Dates: short locale string in the table (`Jan 4, 2026`); ISO + relative ("2 days ago") in the detail view.
- Null assignee: em-dash `—` (U+2014).
- Status / priority labels in UI: Title Case (`Open`, `In progress`, `High`). Wire values stay snake_case (`in_progress`).

## Icons

`lucide-react`. Stroke-based, 1.5px weight, `currentColor`. Sizes: `h-3.5 w-3.5` (14), `h-4 w-4` (16, default), `h-5 w-5` (20). Icon-only buttons require `aria-label`.

## Copy Voice

Dispassionate, terse. Sentence case for headings and buttons. No marketing tone, no exclamations, no emoji in product surfaces. Empty states are one short sentence + an action.
