# Tally Light — the design system

**The idea.** A treated room with the light on. Every recording studio has a tally light — the red
lamp over the door that says *on air, come in quietly* — and every show that records there arrives
with a rundown: the running order, each segment with its number and its length. This site is both:
cool studio-white pages with ink type, the deep blue of acoustic foam for the room itself, one tally
red, and a page that reads like a well-run rundown — segment numbers, lengths, a calm sense of time.
It should feel like a professional room run by someone who keeps time for you, not a nightclub and
not a gadget catalogue.

## Colour (`src/styles/tokens.css`)

| Token | Value | Role |
|---|---|---|
| `--paper` (desk white) | `#f3f5f6` | The reading pages — plan a session, sessions & rates, how a session runs, visit |
| `--paper-2` (panel grey) | `#e4e8ea` | Quiet panels — questions, the planner's rundown |
| `--raised` (white) | `#ffffff` | Cards, inputs, the booking sheet |
| `--spruce` (acoustic foam) | `#0f3d55` | The first screen, the room, the booking band, the sheet's header, the footer — the blue of the treated booth in the photographs |
| `--spruce-2` | `#144a66` | The facts strip under the program monitor |
| `--spruce-deep` (bezel) | `#0a2c3e` | The program monitor's bezel, its corner chip and the lower-third plate the headline sits on |
| `--ink` / `--ink-soft` / `--muted` | `#0f1d26` / `#2c3b45` / `#55636c` | Text on the light pages |
| `--accent` (tally red) | `#c51f2d` | **Owner-editable.** The tally lamp, every main button, emphasised words on the light pages, the chosen project, day and time, the planner's session ring. A DEEP colour carrying white text (checked at 4.5:1 against white). On the foam fields emphasised words use `--accent-on-ink` (the accent mixed 42 % into white, ≈5.5:1 on the foam). |

One accent only. The windscreens in the photographs are red and yellow; the page takes the red and
leaves the yellow to the photographs.

## Type

- **Unbounded** (variable, 200–900) — a wide, round-cornered display face with the presence of
  studio signage: the headline, section titles, the name in the footer. Set at 500–600, never
  italic (it has none): emphasis is colour, not slant.
- **Onest** (variable) — reading text, buttons, labels. Plain, warm, very legible at small sizes.
- **JetBrains Mono** (variable) — the rundown: segment numbers, lengths, running times, the
  planner's timecodes, prices in the rate sheet. Tabular figures, a clear zero.

## The one ornament: the tally lamp

A small rounded red lamp with "ON AIR" cut into it. It lights in three places, always with a reason:

1. **The first screen** — the program monitor's corner carries the lamp (lit while the studio is
   open, dark when closed) beside `PGM` and the studio clock in its own time zone; the facts strip
   repeats it with the live open status in words ("Open now · until 9:00 PM").
   **Find the studio** lights it again beside today's status, and today's lane runs in tally red.
2. **Every segment head** — each section opens with a rundown line (`02 · Sessions & rates`) and a
   small lamp that lights as the section comes on screen, the way the next segment goes live.
   Under reduced motion every lamp is simply lit.
3. **The mark** — the logo is the lamp seen from the front.

The lamps are decorative (`aria-hidden`); the status is also said in words.

## Layout idea: the rundown

The page is the studio's own running order. Each section is a segment with a number and a slug in
mono. **Sessions & rates** is a printed rate sheet laid out like a rundown (segment · session ·
length · rate), every figure live from the engine. The niche's own interactive, **Plan a session**,
turns a show plan into a rundown with running timecodes and the session that holds it.

## Sections

1. **First screen (foam) — the program monitor.** Not a split: the booth photograph fills one wide
   monitor across the page (a 6 px `--spruce-deep` bezel; 16:9 where the screen is tall enough,
   lower on short laptops so the whole first screen stays one screen tall), with the lamp, `PGM` and
   the studio clock in its top-right corner like a control room's program feed. The words sit on the
   monitor's lower left as a **lower-third plate** (solid `--spruce-deep`, a tally-red rule on its
   left edge): kicker and place, the headline "Bring the conversation. *The room is ready.*" (h1),
   one sentence, Book the room · Plan a session. Under the monitor the three live facts run as a
   **strip** (`--spruce-2`): the lowest hourly rate with its length, the longest session, the lamp
   with the open status. The plate leaves the upper part of the picture — the faces — clear (the
   photo sits at 50 % 72 % from 960 px). Both actions and the open status are in the first screen
   at 1280 × 720, 960 × 640 and on phones. Phones: words, actions, facts, then the monitor (16:9,
   full width, the corner kept); phones shorter than 700 px put the facts before the sentence.
2. **01 · Plan a session (paper)** — "What are you making?": the owner's projects (interview
   podcast, video podcast, solo episode, voiceover or audiobook) as one tab list; how many episodes
   (a stepper) and how long each (a select); the rundown that follows — 00:00 Sound check, 00:15
   Episode 1, 01:00 Reset, 01:10 Episode 2 … — and a ring showing how full the session is; the
   session that holds it (the shortest of that project's sessions long enough), with its live length
   and price, and Book, which writes the plan into the booking note. Longer than any session → it
   says so and points to the longest session or a call. A guide, never a promise.
3. **02 · Sessions & rates (paper)** — the rate sheet: the free walkthrough first on a faint red
   wash, then each session as a rundown row — number, name, what it is, *Good for*, length, rate,
   Book. Under it: one booking is the whole room for one show; paid at the studio.
4. **03 · The room (foam)** — a wide photograph of the booth; what is in the room as four short
   lines; who it suits as plain pills.
5. **04 · How a session runs (paper)** — four steps with their timecodes (T−10 arrive, 00:00 sound
   check, record, wrap) beside a photograph of a rundown sheet on the table; editing, mixing and how
   files reach you are agreed in person and quoted separately.
6. **05 · Before you come (panel grey)** — "What people ask *before we roll.*": short answers,
   labelled "Sample policies" until edited.
7. **Book (foam)** — "See you *in the booth.*" over a wide photograph, the three booking steps and
   the main action → **06 · Find the studio (paper)** — the heading full width, then **the week as
   a rundown**: seven lanes (Mon–Sun) on one time axis from the week's earliest opening to its
   latest closing, hour lines on the track, each day's hours a foam-blue segment with its times in
   mono, today's segment in tally red and marked "Today", a closed day a dashed empty lane; the lamp
   and the live open status above it, the next two weeks' changes under it. The same hours are a
   plain table for screen readers (the lanes are `aria-hidden`). Beside it (under it on phones) the
   **address card**: the owner's photograph (3:2), the address, phone, email, Get directions, and
   Finding it → **Footer (foam)** — the name set huge in Unbounded, the lamp beside it.

## Motion

Section lamps light as their segment arrives (a short fade); photographs settle in; the planner's
ring fills when the plan changes. All off under `prefers-reduced-motion` — lamps are lit, nothing
moves, nothing is hidden without `html.js-reveal`.

## Layout

One centred shell (`--page-max: 100rem`). Breakpoints: 640, 960 (header nav — the line beside the
name hides until 1150 px so the nav fits —, the program monitor with its plate and facts strip, the
planner in two columns, the rate sheet as a grid, the week beside the address card), 1200 (wider
margins). The monitor's height is `min(16:9, 100svh − header − --hero-chrome)`, so the first screen
is one screen tall from 960 × 640 to 2560 × 1440; short laptops (≤ 860 px tall, and again at
≤ 700 px) shrink the plate's headline and sentence so the faces stay clear and the actions show.
Photographs have a small 6 px corner (a monitor's, not a card's); buttons are rounded rectangles like
studio hardware keys, not pills. 44 px targets everywhere; no horizontal overflow from 320 px.
