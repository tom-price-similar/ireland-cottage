# ireland-cottage — Build Brief

## Overview

A family intranet for a shared cottage in Grange, County Sligo, Ireland. The cottage is jointly owned by four families (all UK-based) and is being prepared for Airbnb rental. The intranet serves two audiences: family members (private dashboard) and future Airbnb guests (public info page).

**Stack:** Next.js (App Router), Supabase (auth, database, storage), Vercel deployment, Tailwind CSS.

**Repo name:** `ireland-cottage`

---

## Architecture

### Two-tier access model

1. **Public guest page** — unauthenticated, accessible at `/`. Contains wifi details, local points of interest, house rules, emergency contacts. This is a future phase but the routing and layout should accommodate it from the start.
2. **Family dashboard** — authenticated, accessible at `/dashboard`. All family features live here. Protected by Supabase Auth (magic link / email login).

### Auth

- Supabase Auth with **magic link** (passwordless email login).
- No registration flow — family members are pre-added to an `allowed_emails` table or Supabase auth whitelist. Only those emails can log in.
- Session persists via Supabase client. Middleware redirects unauthenticated users away from `/dashboard/*`.
- Store a `profiles` table with: `id` (references auth.users), `display_name`, `family_name` (e.g. "Price", "Devaney"), `email`, `avatar_url` (optional), `created_at`.

---

## Feature 1: Check-in / Check-out

**Route:** `/dashboard/checklist`

### Purpose

A step-by-step process that guides family members through opening up or closing down the house. Ensures nothing is missed (stopcock, immersion, locks, heating, etc.). The checklist is fixed — same steps every time.

### Data model

```
checklists
- id: uuid (PK)
- type: enum ('check_in', 'check_out')
- items: jsonb — ordered array of checklist items
- created_at: timestamp

checklist_completions
- id: uuid (PK)
- checklist_id: uuid (FK → checklists)
- completed_by: uuid (FK → profiles)
- type: enum ('check_in', 'check_out')
- completed_items: jsonb — array of { item_id, completed: boolean, completed_at }
- notes: text (optional, freeform)
- completed_at: timestamp
```

### UX flow

1. User selects "Opening Up" or "Closing Down".
2. Presented with a sequential, card-based flow — one step at a time, not a flat list. Each step has:
   - A title (e.g. "Turn on the stopcock")
   - A short description of what to do and where to find it
   - An optional image (supports 2+ images across the checklist — e.g. photo of stopcock location, photo of immersion switch)
   - A "Done" button to confirm and advance to the next step
3. User can go back to previous steps.
4. On final step, a summary screen shows all items with their status. User confirms completion.
5. Completion is logged: who, when, which type (check-in or check-out).
6. Dashboard shows a "Last opened by [Name] on [Date]" / "Last closed by [Name] on [Date]" status card.

### Seed data

Hardcode initial checklist items. Here are likely items (Tom to confirm/edit):

**Opening up:**
- Turn on stopcock (under kitchen sink)
- Switch on immersion heater (utility cupboard — photo needed)
- Check all taps run clear
- Turn on heating (once oil boiler is installed)
- Open windows briefly to air the house
- Check fridge/freezer
- Visual check for leaks or damage

**Closing down:**
- Turn off immersion heater
- Turn off heating
- Turn off stopcock
- Run taps to drain residual water
- Empty fridge, take out bins
- Close and lock all windows
- Lock front door, lock back door
- Check stove/fireplace is fully out (if used)

---

## Feature 2: Cost Tracker

**Route:** `/dashboard/costs`

### Purpose

Log all spending on the house. Track who spent what, on what, and in which category. Running total on dashboard. Eventually will link to Airbnb income to show profit/loss.

### Data model

```
costs
- id: uuid (PK)
- added_by: uuid (FK → profiles)
- amount: decimal (EUR)
- description: text
- category: enum ('materials', 'trades', 'furnishing', 'maintenance', 'utilities', 'other')
- date_spent: date
- created_at: timestamp
```

### UX

1. Dashboard card shows: **Total spent to date** (sum of all costs), with a small breakdown by category.
2. "Add cost" form: amount (€), description, category (dropdown), date (defaults to today).
3. Cost list below — sortable by date, filterable by category and by person.
4. Each entry shows: description, amount, category tag, who added it, date.
5. Only the person who added an entry can edit/delete it.

### Future hooks (do not build yet, but design schema to accommodate)

- `income` table for Airbnb revenue entries (or API integration).
- Profit/loss calculation: total income - total costs.
- Per-family balance view (who's owed what).

---

## Feature 3: Room Quiz

**Route:** `/dashboard/quiz`

### Purpose

A structured walkthrough of each room in the house. Family members look at photos of each room and flag anything that needs buying or fixing. Flagged items automatically become to-do items (Feature 4). This drives the Airbnb readiness effort.

### Data model

```
rooms
- id: uuid (PK)
- name: text (e.g. "Living Room", "Kitchen", "Bedroom 1", "Bathroom")
- description: text (optional)
- display_order: integer
- created_at: timestamp

room_photos
- id: uuid (PK)
- room_id: uuid (FK → rooms)
- image_url: text (Supabase Storage or hardcoded path)
- caption: text (optional)
- display_order: integer
- created_at: timestamp

quiz_responses
- id: uuid (PK)
- room_id: uuid (FK → rooms)
- room_photo_id: uuid (FK → room_photos, nullable)
- submitted_by: uuid (FK → profiles)
- description: text — what needs doing
- type: enum ('purchase', 'diy', 'cosmetic', 'structural')
- priority: enum ('low', 'medium', 'high')
- auto_created_todo_id: uuid (FK → todos, nullable) — links to the auto-generated todo
- created_at: timestamp
```

### UX flow

1. User enters the quiz. Sees a list of rooms, each showing how many photos it has and how many items have already been flagged.
2. User selects a room. Presented with photos of that room — swipeable/scrollable gallery.
3. Below/alongside each photo, user can "Flag an item":
   - Description: what needs doing (freetext)
   - Type: purchase / DIY / cosmetic / structural
   - Priority: low / medium / high
4. On submit, the item is saved as a quiz response AND automatically creates a corresponding todo item (Feature 4) with a reference back to the room and photo.
5. Summary view: all flagged items across all rooms, grouped by room. Shows who flagged each one and when.

### Initial content

Hardcode rooms and placeholder images. Tom will replace images later. Rooms likely include: Living Room, Kitchen, Bedroom 1, Bedroom 2, Bathroom, Utility/Boiler Area, Exterior Front, Exterior Back.

---

## Feature 4: Airbnb Readiness Todos

**Route:** `/dashboard/todos`

### Purpose

A shared to-do list of things that need doing before the house can go on Airbnb. Anyone can add items. Items can also be auto-created from the Room Quiz (Feature 3).

### Data model

```
todos
- id: uuid (PK)
- title: text
- description: text (optional)
- added_by: uuid (FK → profiles)
- assigned_to: uuid (FK → profiles, nullable)
- status: enum ('todo', 'in_progress', 'done')
- priority: enum ('low', 'medium', 'high')
- category: enum ('purchase', 'diy', 'cosmetic', 'structural', 'admin', 'other')
- source: enum ('manual', 'quiz') — where it came from
- quiz_response_id: uuid (FK → quiz_responses, nullable) — if auto-created from quiz
- room_id: uuid (FK → rooms, nullable) — if linked to a room
- completed_by: uuid (FK → profiles, nullable)
- completed_at: timestamp (nullable)
- created_at: timestamp
```

### UX

1. Dashboard card shows: **X items remaining** with a progress bar (done / total).
2. Full todo list: grouped by status (To Do, In Progress, Done).
3. Each item shows: title, category tag, priority, who added it, source badge ("from quiz" or "manual"), which room (if applicable).
4. "Add todo" button — quick form: title, description (optional), category, priority.
5. Any family member can change status of any item (move to in progress, mark done).
6. Items auto-created from the quiz show a link back to the room photo they came from.
7. Filter by: status, category, priority, room, person.

---

## Dashboard Home

**Route:** `/dashboard`

### Layout

A clean, card-based dashboard showing at-a-glance status of everything:

1. **House status card** — "Last opened by [Name] on [Date]" / "Last closed by [Name] on [Date]". Quick link to start a check-in or check-out.
2. **Costs summary card** — Total spent (€), small category breakdown or sparkline. Link to full costs page.
3. **Airbnb readiness card** — Progress bar: X of Y items done. Link to todos. Highlight any high-priority items.
4. **Room quiz card** — "X rooms reviewed, Y items flagged". Link to start/continue the quiz.
5. **Recent activity feed** — last 5-10 actions across all features (cost added, todo completed, quiz item flagged, check-in completed).

---

## Public Guest Page (Phase 2 — scaffold only)

**Route:** `/`

For now, just scaffold the route and a placeholder page. The eventual content will include: wifi name and password, house rules, local points of interest, emergency contacts, check-in/check-out instructions for guests (different from family version). No auth required.

---

## Design Direction

- Clean, minimal, functional. No heavy branding.
- Light background, dark text. Subtle card borders.
- Mobile-first — family members will use this on their phones while at the cottage.
- Use Tailwind CSS utility classes. No component library needed — keep it simple.
- Typography: system font stack or Inter.
- Colour palette: keep it neutral. A single accent colour for CTAs and status indicators.

---

## Technical Notes

### Supabase setup

- Enable Row Level Security (RLS) on all tables.
- RLS policies: authenticated users can read all family data, can only edit/delete their own entries (costs, quiz responses). Checklist completions are insert-only (no edits).
- Supabase Storage bucket for room photos and checklist images.
- `allowed_emails` table or Supabase auth config to restrict sign-ups to known family emails.

### Vercel deployment

- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-side only).
- Deploy from GitHub repo `ireland-cottage`.

### File structure (suggested)

```
/app
  /page.tsx                    — public guest page (placeholder)
  /dashboard
    /page.tsx                  — dashboard home
    /checklist/page.tsx        — check-in/check-out
    /costs/page.tsx            — cost tracker
    /quiz/page.tsx             — room quiz
    /todos/page.tsx            — airbnb readiness todos
  /login/page.tsx              — magic link login
/components
  /dashboard                   — dashboard-specific components
  /ui                          — shared UI components (cards, buttons, forms)
/lib
  /supabase.ts                 — Supabase client setup
  /types.ts                    — TypeScript types matching DB schema
/supabase
  /migrations                  — SQL migration files for all tables
  /seed.sql                    — seed data (checklist items, rooms)
```

### Migration order

1. `profiles` table + trigger to auto-create on auth signup
2. `checklists` + `checklist_completions`
3. `costs`
4. `rooms` + `room_photos`
5. `quiz_responses`
6. `todos`
7. RLS policies for all tables
8. Seed data

---

## What's out of scope (for now)

- Airbnb API integration / income tracking
- Per-family balance / split calculations
- Guest page content (wifi, POIs, etc.)
- CMS for managing room photos (hardcoded initially)
- Push notifications
- Image upload for receipts on costs

---

## Build sequence (suggested)

1. **Scaffold:** Next.js project, Supabase connection, auth (magic link), protected routes, basic layout.
2. **Dashboard home:** Card layout with placeholder data.
3. **Check-in/Check-out:** Checklist flow, completion logging, status display.
4. **Cost tracker:** Add/list costs, running total, category breakdown.
5. **Todos:** CRUD, status changes, filtering.
6. **Room quiz:** Room gallery, flagging flow, auto-create todos.
7. **Wire up dashboard:** Real data in all dashboard cards, activity feed.
8. **Polish:** Mobile responsiveness, loading states, error handling.
