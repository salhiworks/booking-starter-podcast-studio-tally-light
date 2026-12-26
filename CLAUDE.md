# Podcast & Recording Studio "Tally Light" Starter — project rules

A one-page booking website for a podcast and recording studio with one treated room, shipped as
**Room Tone Studio** (a fictional one-room studio in Atlanta: a free studio walkthrough, audio
sessions of one and two hours, a two-hour video podcast, a voiceover & audiobook hour, a half day and
a full day — one show or client and one kind of session per booking, in the one room at one fixed
address) for the owner to make their own. Its identity lives in `src/site.config.ts`; `CUSTOMIZE.md`
is the prompt that personalizes it. Built around **@profitstudio/booking-engine** **2.0.1** (pinned;
lock in `booking-engine.lock.json`). The engine owns booking; this project owns the public design.

Read before changing anything:
- `BOOKING_ENGINE.md` — the engine's rules (engine-owned; `npx booking-engine sync` replaces it).
- `node_modules/@profitstudio/booking-engine/docs/INTEGRATION.md` — the full contract. It wins on technical points.
- `DESIGN.md` — the visual system. `PHOTOS.md` — photo sources and licences.

## The Live Demo layer — leave it alone

- `src/demo/` is the public Live Demo's in-browser engine and sample data. Only
  `npm run dev:demo` / `npm run build:demo` use it (`vite --mode demo` defines
  `__BOOKING_DEMO__`); in every other build it is compiled out. Never read, edit
  or "fix" it while customizing the website.
- Keep the `__BOOKING_DEMO__ ? … : …` branches as they are: the demo wording
  (no email is sent) must stay true in the demo, and the real wording in production.
- `src/demo/engine/` is vendored from the Niche Pack workspace — edit it there.
- `src/admin-main.tsx` passes `emailDelivery={__BOOKING_DEMO__ ? 'none' : undefined}`:
  only the demo's dashboard says no email is sent. Never set it on a real site.

## Engine boundaries (from BOOKING_ENGINE.md)

- All booking data goes through the ONE instance in `src/lib/engine.ts`. Never import
  `@supabase/supabase-js` for booking data, call `booking_*` RPCs or write SQL for booking tables.
- Never edit `supabase/migrations/*_booking_engine_*.sql`, `supabase/functions/booking-mailer/`,
  `booking-engine.lock.json` or `node_modules`.
- Only the publishable key may reach the website (`VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`,
  both or neither). Never a secret/`service_role` key, never an email provider key, in any file or `VITE_` variable.
- Show only the slots `getAvailability()` returns; send `slot.startsAt` back unchanged; show dates and
  times in `business.timezone`. Never compute availability in the browser — the calendar only reshapes
  engine data with the engine's helpers (`monthGrid`, `groupSlotsByPartOfDay`, `isFewLeft`, `nextAvailableDay`…).
  A long session (Half Day, Full Day) is offered only where the engine has room for all of it inside
  the opening hours — the site never shortens, splits or extends one.
- Label slot times with the server's business-local `slot.time` / `confirmation.time` via `formatClockTime`.
- Book in two steps: `requestBooking()` → code step → `verifyBooking()`. "Send a new code" =
  `resendVerificationCode()`; "Choose another time" = await `cancelBookingRequest()`, then reload availability.
- Handle `ok: false` on every call. Show success only after `verifyBooking()` returned `ok: true`
  (pending → "Request received — we'll check the calendar and confirm the time shortly.",
  confirmed → "Your session is booked."). Preview answers `PREVIEW_MODE`: say so honestly, never a success screen.
- Read the engine's answer strictly (`src/lib/bookingStatus.ts`): say "booked" only when `status === 'confirmed'`
  and "request received" only when it is `'pending'` — never treat "not pending" as booked. `BOOKING_INACTIVE`
  (the code was accepted earlier, but the request was declined, cancelled or not confirmed in time) is never a
  success: show "This request is no longer active. Please choose a new time or contact the business." with the
  reference, go back to the times, and forget the remembered code so no recovery path verifies it again.
- `business.policies.onlineBookingEnabled === false` (or `BOOKING_DISABLED`) → contact details instead of the flow.
- The engine sends every booking email. Never add an email service to the website.
- Keep the packaged dashboard on `/admin/` (`admin/index.html` → `src/admin-main.tsx`). Never fork or restyle it:
  `src/admin-theme.css` sets only `--pbe-accent` / `--pbe-accent-text` per mode.

## What the engine does not do — never fake it

**One booking = one session: the whole room (with its engineer) for ONE show or client, for one
kind of session, on the studio's one calendar, at its fixed address.** Its length is the time in the
room, sound check included; the buffer after it is the reset (mics, cables, air) before the next
show. Prices are paid at the studio — never online, no deposits. Bookings confirm on the code
(`autoConfirm: true` in the preset); the owner may switch to reviewing requests in the dashboard, and
the flow then says "request".

**One room, no seats.** The room has a table and a few mics — that is a description of the room,
never a capacity. There are no per-guest prices, "spots left", second rooms, waitlists or shared
sessions on this site; the number of voices is something the client may write in the note, and it
changes nothing in the booking.

**In person only.** The engine's booking emails print the studio's address as the place of every
session and carry no link. Never offer or imply remote guests, a call-in line, live streaming, a
remote-recording platform or a meeting link, and never name a streaming or podcast-hosting service.

**One session, not a package.** Two sessions are two bookings — never present them as a season, a
bundle, a membership, a block of hours or a combined price. A weekly show books each session.

**Post-production is not booked here.** Editing, mixing, mastering, video cuts and how the files
reach the client are agreed with the engineer in person and quoted separately. The site never sells
them, never prices them and never promises a delivery time ("files in 24 hours").

**Kinds are read from names.** "Studio Walkthrough", "Audio Session · 1 Hour", "Audio Session · 2
Hours", "Video Podcast · 2 Hours", "Voiceover & Audiobook · 1 Hour", "Half Day · 4 Hours" and "Full
Day · 8 Hours" are ordinary engine services; the website only reads their KIND (intro · video ·
voice · block · audio, in that test order) from the words in the name (`src/lib/services.ts`) — to
group the booking sheet (see the room first · sessions), to list the walkthrough first and to label
each row of the rate sheet. **Plan a session** links each project to its sessions by name
(`plan.items[].sessions`: exact names or words from the start of a word, comma-separated), adds up
the plan (sound check + episodes × minutes + resets between them), picks the shortest of those
sessions long enough (`sessionForPlan`) and, when none is, says so and offers the longest. Its Book
writes `Plan (Interview podcast): 2 × 45-min episodes — about 1 h 55 min with sound check and resets.`
into the booking note. It is a guide, never a promise of what fits.

**Honest studio.** Never invent client shows, guests, download or listener numbers, charts, awards,
press, gear brands or models, an engineer's name or credits, years in business, reviews or
testimonials. Never promise "broadcast quality", a sound, an audience or a result. The *Good for:*
line names a situation ("a first episode") — never an outcome. Every stock photo is labelled and never
presented as the studio, its engineer or a client's show.

**Clients under 18.** A parent or guardian books with their own name, email and phone, receives every
email and stays for the session. The booking form asks for a name, an email and a phone number —
nothing else. The notes field is **Anything we should know (optional)** with the helper "For example
your show’s name, how many voices, or whether it’s filmed. Recording someone under 18? Add their
first name — a parent or guardian stays for the session. Please don’t include health or other
sensitive details." Never add a field for a date of birth, uploads, scripts, audio files or documents.

A new booking feature needs a new engine version — never custom database code or browser-side logic:

- several rooms, per-guest capacities or shared sessions;
- remote guests, live streams or a meeting link;
- linked or recurring bookings, seasons, packages, memberships, hour bundles or gift cards;
- deposits, cancellation fees, editing add-ons or any online payment;
- client accounts, file delivery, uploads or a project portal.

Proposed engine work: `docs/ENGINE-PROPOSAL-podcast-studio.md` in the Niche Pack workspace.

## Where things live

| What | Where |
|---|---|
| Engine instance (preview: name, `America/New_York`, placeholder contact) | `src/lib/engine.ts` |
| This site's preset (sample sessions, hours, policies; "clients"/"sessions") — also the dashboard's starter set | `src/lib/preset.ts` (`sitePreset`) |
| Kind from the name, its label (`KIND_LABEL`), page order (`indexOrder`), booking-sheet groups (`kinds`), `servicesFor` (words → sessions), the planner's rundown (`rundown`) and pick (`sessionForPlan`), "Good for:" parsing, length, timecode and price terms | `src/lib/services.ts` |
| What the owner can edit (every text and photo — name, descriptor, each section's segment label, hero (kicker, place, headline, sentence, buttons, photo), the planner (title, intro, projects — name, line, sessions, what one take is called, usual minutes — sound check, reset, note), the rate sheet's words and photo, the room (text, what's in it, who it suits, photo), how a session runs (cues with their times, photo), questions & policies, booking words and photo, studio note and photo, logo, accent colour) | `src/content/site.ts` (`defineSiteContent`) |
| Content store + brand → CSS variable (`--accent`) | `src/lib/content.ts` |
| Design tokens — the ONLY file with raw colours, fonts, sizes, spacing (and the lamp) | `src/styles/tokens.css` |
| Base / page / booking styles (tokens only) | `src/styles/base.css`, `site.css`, `booking.css` (note: booking.css owns `.sheet` (the booking dialog), `.rail`, `.parts`, `.part`, `.pick`, `.time`, `.summary`, `.step-title`, `.cal`, `.field` — the page uses its own names: `.lamp`, `.segment`, `.facts`, `.planner`, `.project-tab`, `.rundown`, `.ring`, `.holds`, `.ratesheet`, `.rate`, `.inputs`, `.suits`, `.cues`, `.cue`) |
| Sections | `src/components/*.tsx` (Header, Hero `#top` (the program monitor — photo, lamp and studio clock — the lower-third plate with the h1 and actions, the live facts strip), Planner `#plan` (the projects as a tab list, the rundown, the ring, the session that holds it), Sessions `#sessions` (the rate sheet), Room `#room`, How `#how`, GoodToKnow `#questions`, BookingSection `#book`, Visit `#visit` (the week as a rundown of lanes plus an sr-only hours table, the address card), Footer (the name huge, the lamp)); the lamp and segment numbers `Segment.tsx`, the mark `Mark.tsx` (a tally lamp), emphasis `Emphasis.tsx`; scroll reveals `src/lib/reveal.ts` (`data-reveal`); the section list for header, phone menu and footer is `src/lib/nav.ts` |
| Booking sheet (a modal `<dialog>` at `#book`; Back/Esc/✕ close it) + the `#book` band | `src/App.tsx` (open/close + history, `startBooking(serviceId, note)`), `src/components/booking/BookingSheet.tsx`, `BookingSection.tsx`, `src/lib/dialog.ts` |
| Booking flow | `src/components/booking/` (BookingFlow = state + engine calls, root `#book-flow`; DayPicker, TimePicker, DetailsForm, CodeStep, Summary, Done) |
| "Open now" + hours changes | `src/lib/useOpening.ts`, `src/lib/hours.ts` |
| Photo variant map | `public/photos/`, `src/content/photoVariants.ts` (generated by `concepts/podcast-studio-tally-light/photo-pipeline/photos.mjs`) |
| Content baked into `index.html` at build | `vite.config.ts` (`publishedSiteContent`) |

## Rules for future changes

- **The business name goes in whole.** Never shorten it, cut it with an ellipsis or make it tiny to fit: up to 40 characters have their own setting. `src/lib/nameFit.ts` marks a longer name on `<html data-name="medium|long">`, and the end of `src/styles/site.css` sets it, header and footer. If you change the header, look at it with a long name at 320, 390, 768 and 1280 px.
- **Content fields:** render values as text (never `dangerouslySetInnerHTML`), images from the resolved
  `src`/`alt`. Never rename or reuse a field id on a live site — add a new id. Sessions, prices,
  lengths, hours, the address, phone and email are NOT content: they come from the engine. The
  planner's minutes, sound check and reset are content (a planning aid), never a booking length.
- `src/content/site.ts` is also imported by `vite.config.ts` (Node): keep it free of local imports.
- **Every Book button** calls `startBooking()` (App): it opens the sheet, or — while online booking is off,
  unconfigured or failing — leads to the `#book` section and its contact details. A row's, a fact's
  or the planner's Book passes THAT service's engine id — never a stored price or id.
- **Lengths and prices:** always from the engine (`minutesLabel`, `durationLabel`, `priceLabel`, `priceTerms`).
  Never hard-code a session, length, price or id in copy (questions, projects and cues included).
- **Sample photos:** every photo carries a "Sample photo" label until the owner replaces that field
  (`ownerFields`). Never present a stock photograph as the studio, its engineer or a client.
- **Default photos:** add variants to `public/photos/` via the photo pipeline, keep the default `src`
  in `site.ts` equal to a key in `photoVariants.ts`, record the source in `PHOTOS.md`. If the
  first-screen default changes, update the `<link rel="preload">` in `index.html` (`imagesizes` must
  match `HERO_SIZES` in `src/components/Hero.tsx`).
- **Policies:** Questions shows a "Sample policies" label until the owner edits `faq.items`.
- **Copy:** short, calm, exact — a sentence where one will do. No "broadcast quality", "go viral",
  "top-charting", "industry-leading", gear name-dropping, no pressure, no promised outcomes, no fake
  urgency, no invented scarcity.
- **Style:** plain CSS with the tokens; no UI kit. 44 px tap targets, visible focus, the
  `prefers-reduced-motion` path, every text/background pair at 4.5:1 (`contrast.mjs` in the concept
  folder). The accent is owner-editable and is a DEEP colour that always carries white text (the editor
  checks 4.5:1 against white): the tally lamp, main buttons, emphasised words (on paper through the
  accent itself, on the foam through `--accent-on-ink`), the chosen project, day and time, the
  planner's ring. The paper pages and the foam bands are fixed.
- **Composition (DESIGN.md):** studio-white pages, acoustic-foam blue bands, one accent (tally red);
  Unbounded for the headline, section titles and the footer name, Onest for reading, JetBrains Mono
  for segment numbers, timecodes, lengths and rates; the tally lamp as the one ornament; every section
  opens with its segment number and lamp; every section inside the one centred shell (`.shell`,
  `--page-max`). The first screen on wide screens is exactly one screen tall. Motion — lamps lighting,
  photographs settling, the ring filling — is off under `prefers-reduced-motion`; never hide content
  without `html.js-reveal`.
- The public site stays one page (sections + in-page booking flow); no client-side path routes.

## Commands

```bash
npm run dev                              # http://localhost:5403 (preview mode without a backend)
npm run build                            # tsc -b && vite build (multi-page: / and /admin/)
npm run lint                             # oxlint (supabase/functions is ignored)
npm run dev:demo                         # the Live Demo: in-browser engine + dashboard, nothing sent
npm run build:demo                       # the public Live Demo build — never the production site
npx booking-engine doctor                # project check
npx booking-engine doctor --dist dist    # after a build: scans the output for secrets
```

Connecting a backend (Supabase, email) follows INTEGRATION.md §11 — only with the owner's go-ahead.
