import type { Preset } from '@profitstudio/booking-engine';

/**
 * Room Tone's own preset (INTEGRATION.md §5): the sample sessions, hours and policies preview mode
 * shows, and the starter set the dashboard offers an owner who has no services yet
 * (<BookingAdmin presets>). Prices are in US dollars, in cents.
 *
 * WHAT A BOOKING IS HERE. One booking = ONE session: a reserved block of the studio's one room (with
 * its engineer), for ONE show or client, for one kind of session, on the studio's one calendar, at the
 * studio's fixed address. The room seats a host and a few guests — that is a fact of the room, never
 * seats or capacity: there is no per-guest booking and no per-guest price. Its length is the time in
 * the room, sound check included; the buffer after it is the reset (mics, cables, air) before the next
 * show.
 *
 * WHAT A PRICE IS HERE. The engine has one price per service: the price of THAT session, paid at the
 * studio — never online, no deposits, no packages or memberships. Editing, mixing and how the files
 * reach the client are agreed with the engineer in person and quoted separately; the site never sells
 * them and never promises a delivery time.
 *
 * Honest copy: a description says what the session IS, never an outcome — no promised downloads,
 * charts, audiences or "broadcast quality". No invented client shows, gear brands, awards, reviews or
 * testimonials. A description may end with "Good for: …" — who it usually suits. The website shows it
 * as its own line.
 *
 * The website reads each session's KIND (intro · audio · video · voice · block) from its name
 * (src/lib/services.ts) — to group the booking sheet, to label the rate sheet and to let "Plan a
 * session" point at sessions by name.
 */
export const sitePreset = {
  id: 'podcast-studio',
  label: 'Podcast & Recording Studio',
  terminology: { customer: 'client', customers: 'clients', booking: 'session', bookings: 'sessions' },
  previewBusiness: {
    name: 'Sample Podcast Studio',
    currency: 'USD',
    locale: 'en-US',
    contact: {
      email: 'hello@example.com',
      phone: '+1 404-555-0100',
      address: '100 Example Street, Atlanta, GA',
    },
  },
  policies: {
    slotIntervalMinutes: 30,
    minNoticeMinutes: 720,
    maxAdvanceDays: 60,
    autoConfirm: true,
    requirePhone: true,
    pendingHoldMinutes: 720,
    verificationWindowMinutes: 15,
  },
  // One room: late mornings into the evening on weekdays (shows record after work too), a long
  // Saturday, closed on Sundays. A Full Day (8 h + reset) can start by 10:30 on any open day.
  workingHours: [
    { weekday: 1, start: '10:00', end: '21:00' },
    { weekday: 2, start: '10:00', end: '21:00' },
    { weekday: 3, start: '10:00', end: '21:00' },
    { weekday: 4, start: '10:00', end: '21:00' },
    { weekday: 5, start: '10:00', end: '21:00' },
    { weekday: 6, start: '10:00', end: '19:00' },
  ],
  services: [
    {
      name: 'Studio Walkthrough',
      description:
        'Twenty free minutes in the room before you book: sit at the mics, hear a short test of your voice, ask anything. Good for: first shows and careful planners',
      durationMinutes: 20,
      bufferAfterMinutes: 10,
      priceCents: 0,
      priceFrom: false,
    },
    {
      name: 'Audio Session · 1 Hour',
      description:
        'The room and an engineer for an hour: mics placed, levels set, takes and timing watched while you talk. Up to four voices at the table. Good for: one interview or a solo episode',
      durationMinutes: 60,
      bufferAfterMinutes: 15,
      priceCents: 9500,
      priceFrom: false,
    },
    {
      name: 'Audio Session · 2 Hours',
      description:
        'Two hours with the engineer at the desk — room for a long conversation, or two shorter episodes with a break between. Good for: two episodes, or one that runs long',
      durationMinutes: 120,
      bufferAfterMinutes: 15,
      priceCents: 17500,
      priceFrom: false,
    },
    {
      name: 'Video Podcast · 2 Hours',
      description:
        'The same conversation, filmed as well as recorded: cameras and lights are set in the room before you arrive. Good for: shows that publish on video',
      durationMinutes: 120,
      bufferAfterMinutes: 30,
      priceCents: 29000,
      priceFrom: false,
    },
    {
      name: 'Voiceover & Audiobook · 1 Hour',
      description:
        'One voice in the booth, your script on the stand, the engineer listening for every pickup. Good for: ads, explainer narration, audiobook chapters',
      durationMinutes: 60,
      bufferAfterMinutes: 15,
      priceCents: 8500,
      priceFrom: false,
    },
    {
      name: 'Half Day · 4 Hours',
      description:
        'Four hours of audio with the engineer — several episodes back to back, breaks whenever you need them. Good for: recording a month of episodes at once',
      durationMinutes: 240,
      bufferAfterMinutes: 30,
      priceCents: 32000,
      priceFrom: false,
    },
    {
      name: 'Full Day · 8 Hours',
      description:
        'The room and the engineer for a working day, audio only, a lunch break counted in the time. Good for: audiobooks, a season of episodes, long narration',
      durationMinutes: 480,
      bufferAfterMinutes: 30,
      priceCents: 58000,
      priceFrom: false,
    },
  ],
} satisfies Preset;
