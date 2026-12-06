# Make this starter yours — the Claude Code prompt

Fill in the five lines at the top, then paste the whole prompt into a Claude Code session opened in
this folder. It changes identity and words only, so it finishes in one short session.

```text
Customize this podcast & recording studio starter for my studio.

Studio name: <YOUR STUDIO NAME>
City and area: <CITY, AREA, STATE>
Time zone (IANA): <e.g. America/Chicago>
What I record most: <e.g. interview podcasts, video podcasts, audiobooks, voiceover>
The room, in a few words: <e.g. one treated room on the second floor, a table for four, filmed with two cameras>

Follow CLAUDE.md (already loaded in this session — no need to open it again).
Open and change only these files; don't explore the rest of the project:
1. src/site.config.ts — name, timezone, and fictional previewContact details in my city.
2. index.html and admin/index.html — the studio name, city and description in <title>,
   the meta description and the og tags.
3. src/content/site.ts — rewrite every DEFAULT text for my studio: the name and the line beside it,
   each section's segment label, the kicker, the place, the headline, the sentence, main button and
   second link; "Plan a session" (heading, line, the projects — name, one line, the sessions it can
   use by name or a word from them, what one take is called, the usual minutes — the sound check, the
   reset and the note under it); the rate sheet's heading, line, the line about editing and mixing and
   the small print; the room (my own words, what's in it as short lines, who it suits); how a session
   runs (the cues with their times); the questions & policies (my real policies — cancellations,
   payment, under-18s, what we do after the session); the booking heading and introduction; the
   studio note; the footer line and the search title and description.
   Keep field ids, types, limits and photos. Keep the sample photos (they stay labelled "Sample
   photo" until I upload my own).
   Keep the honesty rules: one booking is the whole room for one show or client, in person at my one
   studio; no per-guest prices, second rooms, seasons, packages, memberships or hour bundles; no
   remote guests, live streams or meeting links; editing, mixing and delivery are agreed in person
   and quoted separately, with no promised turnaround; no gear brands, client shows, download or
   listener numbers, awards, credits, reviews or testimonials unless I tell you they are true; never
   promise "broadcast quality", an audience or a result; nothing is paid online and there are no
   deposits; no session lengths or prices written into the copy.
   Keep the copy SHORT — a sentence where the sample has one.
4. Only if tally red clearly doesn't fit my brand (otherwise skip this step): change the default of
   brand.accent in src/content/site.ts (a DEEP colour that keeps white text at 4.5:1 — a deep blue, a
   bottle green, an aubergine) and both colours in src/admin-theme.css. The white pages and the
   foam-blue bands are part of the design and stay.

Do not change the layout, the booking flow, src/lib/engine.ts, src/lib/preset.ts,
src/lib/services.ts, src/demo/, supabase/, booking-engine.lock.json or package.json. Do not invent
sessions, prices, opening hours, gear or credits I haven't told you about — sessions, prices and
hours are set in the dashboard. When done, run npm run build and fix any error, then show me the
result with npm run dev.
```

## After the prompt

- **Your sessions:** dashboard → Services. One booking is the whole room for one show or client and
  one kind of session. The length is the time in the room, sound check included; the buffer after it
  is the reset before the next show.
  - **Kinds.** The page reads each session's kind from the words in its name (then its description):
    *walkthrough, tour, visit, consultation, intro* → **Start here** (its own group in the booking
    sheet, listed first); *video, filmed, camera* → **Video**; *voiceover, audiobook, narration,
    voice* → **Voice**; *half day, full day, day rate, block* → **Long session**; *audio, podcast,
    recording, session, hour, interview* → **Audio**. Anything else is a plain session.
  - **Descriptions.** Keep them to one or two short sentences: the rate sheet shows the part before
    "Good for:" and the "Good for" line under it.
  - **Prices.** A fixed price is the session; tick "from" if the price is agreed before you start; 0 is
    shown as *Free* (the walkthrough). Nothing is paid online. Editing and mixing are not sessions —
    quote them in person.
  - **Who it's for.** End a description with `Good for:` — `Good for: a first episode`. Describe a
    situation, never a promised result.
  - **Long sessions.** A Half Day or Full Day is offered only at start times where the whole session
    fits inside your opening hours — open long enough on the days you want to sell them.
- **Plan a session:** Website → that section. Each project names its sessions by their exact names or
  words from them ("Audio Session, Half Day"); the page adds up the plan — sound check, the episodes,
  a reset between them — and offers the shortest of those sessions long enough, with its live length
  and rate and a Book button that writes the plan into the booking note. A plan longer than every
  session says so. A project whose sessions you no longer offer keeps its words and shows no Book
  button.
- **Headings:** wrap a word or two in *asterisks* to set them in your accent colour.
- **Photos:** Website → each section. Use only your own photos. The "Sample photo" label disappears
  from each one you replace.
- **Clients under 18:** a parent or guardian books with their own details and stays for the session;
  the booking note asks only for a first name — never health or other sensitive details.
- **Online booking:** dashboard → Settings, once email sending works (see BOOKING_ENGINE.md).
