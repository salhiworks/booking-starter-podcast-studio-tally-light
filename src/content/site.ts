import { defineSiteContent } from '@profitstudio/booking-engine';

/**
 * What the owner may change in the dashboard (Website). The defaults are the website's own copy and
 * photos: until the owner publishes, the page shows exactly these. Sessions, rates, lengths, hours,
 * the address, phone and email are NOT here — they come from the engine.
 *
 * Never rename or reuse a field id once the site is live: the owner's text is stored under it. Add a
 * new id instead.
 *
 * This file is also imported by vite.config.ts (Node), so it imports nothing local. Default photo
 * `src` values are keys of src/content/photoVariants.ts.
 *
 * Tally Light: every section opens with a rundown line — its segment number (counted on the page) and
 * a short slug (`<section>.segment`) — and a small tally lamp. Headings may wrap words in *asterisks*:
 * those words are set in the accent colour.
 *
 * Copy rules (CLAUDE.md): one booking is the whole room for one show; no per-guest booking or price;
 * nothing paid online; editing, mixing and delivery agreed in person and quoted separately; no
 * invented client shows, download numbers, gear brands, awards, reviews or testimonials.
 */
const SAMPLE_HELP =
  'A “Sample photo” label stays on it until you replace it with your own photo — use only photos you took or have the right to use. Never present a stock photo as you, your studio or a client.';

type Img = { src: string; alt: string; width: number; height: number };
const P = (name: string, alt: string): Img => ({ src: `/photos/${name}-800.webp`, alt, width: 800, height: 1000 });
const L = (name: string, alt: string): Img => ({ src: `/photos/${name}-960.webp`, alt, width: 960, height: 640 });
const EMPHASIS = 'Wrap a word or two in *asterisks* to set them in your accent colour.';
const LINES = 'One per line.';
const SEGMENT = 'The short name on this section’s rundown line, beside its number and the tally lamp. Two or three words.';

const segment = <S extends string>(section: S, value: string) =>
  ({ type: 'text', id: `${section}.segment` as `${S}.segment`, label: 'Rundown line', help: SEGMENT, default: value, maxLength: 28 }) as const;

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your name or logo and the tally red.',
      fields: [
        {
          type: 'text',
          id: 'brand.wordmark',
          label: 'Name',
          help: 'Shown beside the lamp in the header and very large in the footer. Up to 40 characters, so your full name fits.',
          default: 'Room Tone',
          maxLength: 40,
          required: true,
        },
        { type: 'text', id: 'brand.descriptor', label: 'Line beside the name', help: 'Two or three words.', default: 'Podcast studio', maxLength: 28 },
        {
          type: 'image',
          id: 'brand.logo',
          label: 'Logo',
          help: 'Optional. A wide logo on a transparent background, drawn for a DARK background (the header sits on the deep blue at the top of the page). It replaces the lamp and name in the header.',
          default: null,
          aspectRatio: 4,
        },
        {
          type: 'color',
          id: 'brand.accent',
          label: 'Accent colour',
          help: 'The tally red: the lamps, the main buttons, highlighted words, the chosen project, day and time. It carries white text, so pick a DEEP colour — tally red (the original), a deep magenta, a dark orange-red. Light colours are refused.',
          default: '#c51f2d',
          contrastWith: '#ffffff',
          minContrast: 4.5,
        },
      ],
    },
    {
      id: 'hero',
      label: 'First screen',
      description: 'The headline, the main photograph and the two actions. The facts under the buttons come from your Services and opening hours.',
      fields: [
        { type: 'text', id: 'hero.kicker', label: 'What you do', default: 'Podcast & voiceover studio', maxLength: 44 },
        { type: 'text', id: 'hero.place', label: 'Where you are', default: 'Old Fourth Ward, Atlanta', maxLength: 40 },
        { type: 'text', id: 'hero.title', label: 'Headline', help: EMPHASIS, default: 'Bring the conversation. *The room is ready.*', maxLength: 64, required: true },
        {
          type: 'longText',
          id: 'hero.lede',
          label: 'One sentence',
          default: 'One treated room, an engineer at the desk and four mics on arms — booked by the hour, the half day or the day.',
          maxLength: 150,
          rows: 2,
        },
        { type: 'text', id: 'hero.cta', label: 'Main button', default: 'Book the room', maxLength: 28, required: true },
        { type: 'text', id: 'hero.secondary', label: 'Second link', help: 'Leads to “Plan a session”.', default: 'Plan a session', maxLength: 32 },
        {
          type: 'image',
          id: 'hero.photo',
          label: 'Main photo (wide 16:9)',
          help: `Wide (16:9). It fills the program monitor across the first screen, with the headline set over its lower left on large screens (keep faces in the upper part); short laptop screens trim its top and bottom. A recording in your room reads best. ${SAMPLE_HELP}`,
          default: {
            src: '/photos/hero-booth-1600.webp',
            alt: 'Two women talk and laugh at a white table in a booth lined with deep blue acoustic foam, each at a microphone on an arm, one with a red windscreen and one with a yellow.',
            width: 1600,
            height: 1067,
          },
          aspectRatio: 16 / 9,
        },
      ],
    },
    {
      id: 'plan',
      label: 'Plan a session',
      description:
        'Visitors pick what they are making, how many episodes and how long each, and see a rundown and the session that holds it, with its live length and rate. Each project names the sessions it can use.',
      fields: [
        segment('plan', 'Plan a session'),
        { type: 'text', id: 'plan.title', label: 'Heading', help: EMPHASIS, default: 'What are you *making?*', maxLength: 48, required: true },
        { type: 'text', id: 'plan.intro', label: 'Line under the heading', default: 'Tell us roughly, and we’ll draw the rundown and the session that holds it.', maxLength: 110 },
        {
          type: 'list',
          id: 'plan.items',
          label: 'Projects',
          help: 'Up to five. “Sessions” names the sessions this project can use, separated by commas (a session’s name or the start of it); the planner picks the shortest one that is long enough.',
          itemLabel: 'Project',
          maxItems: 5,
          fields: [
            { type: 'text', id: 'name', label: 'Name', default: '', maxLength: 28, required: true },
            { type: 'text', id: 'text', label: 'One line', default: '', maxLength: 90 },
            { type: 'text', id: 'sessions', label: 'Sessions', help: 'Session names, separated by commas.', default: '', maxLength: 120, required: true },
            { type: 'text', id: 'unit', label: 'What one take is called', help: 'Episode, chapter, script…', default: '', maxLength: 16 },
            { type: 'text', id: 'minutes', label: 'Usual minutes each', help: 'A number of minutes, 5 to 240. The visitor can change it.', default: '30', maxLength: 3, required: true },
          ],
          default: [
            { name: 'Interview podcast', text: 'A host and up to three guests around the table.', sessions: 'Audio Session, Half Day, Full Day', unit: 'episode', minutes: '45' },
            { name: 'Video podcast', text: 'The same conversation, filmed as well as recorded.', sessions: 'Video Podcast', unit: 'episode', minutes: '40' },
            { name: 'Solo episode', text: 'One voice, one mic, your outline on the table.', sessions: 'Audio Session, Half Day', unit: 'episode', minutes: '30' },
            { name: 'Voiceover or audiobook', text: 'Scripts or chapters read in the booth, pickups as you go.', sessions: 'Voiceover, Half Day, Full Day', unit: 'chapter', minutes: '20' },
          ],
        },
        { type: 'choice', id: 'plan.setup', label: 'Sound check', help: 'Counted at the start of every plan.', default: '15', options: [{ value: '0', label: 'None' }, { value: '5', label: '5 minutes' }, { value: '10', label: '10 minutes' }, { value: '15', label: '15 minutes' }, { value: '20', label: '20 minutes' }, { value: '30', label: '30 minutes' }] },
        { type: 'choice', id: 'plan.gap', label: 'Reset between takes', help: 'Counted between two episodes.', default: '10', options: [{ value: '0', label: 'None' }, { value: '5', label: '5 minutes' }, { value: '10', label: '10 minutes' }, { value: '15', label: '15 minutes' }, { value: '20', label: '20 minutes' }, { value: '30', label: '30 minutes' }] },
        {
          type: 'text',
          id: 'plan.note',
          label: 'Small print under the plan',
          default: 'A guide, not a promise — the engineer keeps time with you on the day, inside the session you book.',
          maxLength: 130,
        },
      ],
    },
    {
      id: 'sessions',
      label: 'Sessions & rates',
      description: 'The words around your sessions. Names, descriptions, lengths and rates are edited in Services — keep descriptions to a sentence or two.',
      fields: [
        segment('sessions', 'Sessions & rates'),
        { type: 'text', id: 'sessions.title', label: 'Heading', help: EMPHASIS, default: 'By the hour, *or by the day.*', maxLength: 48, required: true },
        { type: 'text', id: 'sessions.intro', label: 'Line under the heading', default: 'One booking is the whole room for one show — no per-guest charge.', maxLength: 100 },
        {
          type: 'text',
          id: 'sessions.extras',
          label: 'Editing and mixing',
          default: 'Editing, mixing and how your files reach you are agreed with the engineer in person and quoted separately — nothing is ordered online.',
          maxLength: 160,
        },
        { type: 'text', id: 'sessions.footnote', label: 'Small print', default: 'Paid at the studio by card. Nothing is paid online — no deposits, no packages.', maxLength: 140 },
        {
          type: 'image',
          id: 'sessions.photo',
          label: 'Photo (portrait 4:5)',
          help: `Shown beside the heading on wide screens. Remove it for text only. ${SAMPLE_HELP}`,
          default: P('voice-script', 'A woman with silver-blonde hair and headphones smiles toward someone off camera, a yellow-windscreened microphone in front of her and a pencil in her hand.'),
          aspectRatio: 4 / 5,
        },
      ],
    },
    {
      id: 'room',
      label: 'The room',
      description: 'What is in the room and who it suits, over a wide photograph.',
      fields: [
        segment('room', 'The room'),
        { type: 'text', id: 'room.title', label: 'Heading', help: EMPHASIS, default: 'Four mics, one table, *no echo.*', maxLength: 56, required: true },
        {
          type: 'longText',
          id: 'room.text',
          label: 'A few sentences',
          help: 'In your own words. Name equipment only if you really have it.',
          default: 'A small, independent studio on the second floor of an old warehouse. One booth treated wall to wall, one engineer, and coffee on while you settle in.',
          maxLength: 260,
          rows: 3,
        },
        {
          type: 'list',
          id: 'room.items',
          label: 'In the room',
          help: 'Up to four short lines.',
          itemLabel: 'Line',
          maxItems: 4,
          fields: [
            { type: 'text', id: 'title', label: 'Title', default: '', maxLength: 32, required: true },
            { type: 'text', id: 'text', label: 'Sentence', default: '', maxLength: 90 },
          ],
          default: [
            { title: 'A treated booth', text: 'Foam on every wall, so the street and the room stay out of your recording.' },
            { title: 'Four mics on arms', text: 'One for each voice at the table, placed before you sit down.' },
            { title: 'Headphones for everyone', text: 'Every voice hears the conversation as it is being recorded.' },
            { title: 'An engineer at the desk', text: 'Levels, takes and the clock watched, so you can just talk.' },
          ],
        },
        { type: 'longText', id: 'room.for', label: 'Who it suits', help: LINES, default: 'Interview shows\nVideo podcasts\nFirst episodes\nVoiceover artists\nAuthors reading their books\nCompany podcasts', maxLength: 200, rows: 5 },
        {
          type: 'image',
          id: 'room.photo',
          label: 'Photo (wide 2:1)',
          help: `Wide (2:1), running the width of the page. Your room reads best. ${SAMPLE_HELP}`,
          default: { src: '/photos/room-wide-1440.webp', alt: 'A booth lined with deep blue acoustic foam: two women at a white table with microphones on arms, one reading from a sheet, the other laughing.', width: 1440, height: 720 },
          aspectRatio: 2,
        },
      ],
    },
    {
      id: 'how',
      label: 'How a session runs',
      description: 'The steps of a session, each with a time on the rundown, beside a photograph.',
      fields: [
        segment('how', 'How a session runs'),
        { type: 'text', id: 'how.title', label: 'Heading', help: EMPHASIS, default: 'You talk. *We keep time.*', maxLength: 48, required: true },
        {
          type: 'list',
          id: 'how.items',
          label: 'Steps',
          help: 'Up to five. The time is printed on the rundown beside each step (T−10, 00:00…).',
          itemLabel: 'Step',
          maxItems: 5,
          fields: [
            { type: 'text', id: 'time', label: 'Time', default: '', maxLength: 8 },
            { type: 'text', id: 'title', label: 'Title', default: '', maxLength: 32, required: true },
            { type: 'text', id: 'text', label: 'Sentence', default: '', maxLength: 150 },
          ],
          default: [
            { time: 'T−10', title: 'Arrive a little early', text: 'Ten minutes to find the door, hang your coat and pour a coffee. Your session starts at the time you booked.' },
            { time: '00:00', title: 'Sound check', text: 'The first minutes of your session: mics placed for each voice, levels set, a few words each.' },
            { time: '00:15', title: 'Record', text: 'Talk as you would at a table. The engineer watches levels and the clock, and says when a take needs another go.' },
            { time: 'Wrap', title: 'Before you leave', text: 'Editing, mixing and how your files reach you are agreed with the engineer, in person, and quoted separately.' },
          ],
        },
        {
          type: 'image',
          id: 'how.photo',
          label: 'Photo (portrait 4:5)',
          help: `Portrait (4:5). Remove it for text only. ${SAMPLE_HELP}`,
          default: P('rundown-sheet', 'Close-up of two hands with dark red nail polish and rings resting on a printed podcast planner on a white table.'),
          aspectRatio: 4 / 5,
        },
      ],
    },
    {
      id: 'faq',
      label: 'Before you come',
      description: 'Short answers and policies. Until you edit them they are labelled “Sample policies”.',
      fields: [
        segment('faq', 'Before you come'),
        { type: 'text', id: 'faq.title', label: 'Heading', help: EMPHASIS, default: 'What people ask *before we roll.*', maxLength: 44, required: true },
        {
          type: 'list',
          id: 'faq.items',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 10,
          fields: [
            { type: 'text', id: 'question', label: 'Question', default: '', maxLength: 90, required: true },
            { type: 'longText', id: 'answer', label: 'Answer', default: '', maxLength: 400, rows: 3 },
          ],
          default: [
            { question: 'How many people fit?', answer: 'The table seats four, each at their own mic. One booking is the whole room for your show — there’s no charge per guest.' },
            { question: 'Can a guest join remotely?', answer: 'Ask before you book. Tell us how your guest will join and we’ll tell you honestly what the room can do for that conversation.' },
            { question: 'Do you edit and mix?', answer: 'Editing, mixing and how your files reach you are agreed with the engineer in person and quoted separately. Nothing is ordered or paid online.' },
            { question: 'Who owns the recordings?', answer: 'You do. The studio claims no rights to your show and doesn’t publish anything recorded here.' },
            { question: 'Can I book a package or a regular slot?', answer: 'Each booking is one session. Recording every week? Book a few weeks ahead; you pay session by session.' },
            { question: 'Cancelling or paying?', answer: 'Please give 24 hours’ notice. Sessions are paid at the studio by card, never online.' },
            { question: 'Under 18?', answer: 'A parent or guardian books with their own details and stays at the studio for the session.' },
          ],
        },
      ],
    },
    {
      id: 'book',
      label: 'Booking',
      description: 'The closing booking band and the top of the booking sheet.',
      fields: [
        { type: 'text', id: 'book.title', label: 'Heading', help: EMPHASIS, default: 'See you *in the booth.*', maxLength: 56, required: true },
        { type: 'text', id: 'book.intro', label: 'Line under the heading', default: 'A 6-digit code from your email confirms it. No account, nothing to pay online.', maxLength: 120 },
        {
          type: 'image',
          id: 'book.photo',
          label: 'Photo (wide)',
          help: `Wide (3:2), shown in the closing booking band. Remove it for text only. ${SAMPLE_HELP}`,
          default: L('book-mugs', 'Two women sit side by side at a white table in a blue foam booth, each raising a mug toward the camera, microphones on arms in front of them.'),
          aspectRatio: 3 / 2,
        },
      ],
    },
    {
      id: 'visit',
      label: 'The studio address',
      description: 'Hours, address, phone and email come from your Business settings. Add how to find the studio.',
      fields: [
        segment('visit', 'Find the studio'),
        { type: 'text', id: 'visit.title', label: 'Heading', help: EMPHASIS, default: 'Up the stairs, *door on the left.*', maxLength: 48, required: true },
        {
          type: 'longText',
          id: 'visit.note',
          label: 'Finding the studio',
          default: 'Second floor, the black door beside the print shop — ring Studio 4. Street parking on Krog Street; the BeltLine’s Eastside Trail is a short walk.',
          maxLength: 240,
          rows: 3,
        },
        {
          type: 'image',
          id: 'visit.photo',
          label: 'Address card photo (wide 3:2)',
          help: `Wide (3:2), at the top of the address card beside the week’s hours. Your door or your room reads best. ${SAMPLE_HELP}`,
          default: P('visit-laugh', 'A woman with long dark hair and headphones laughs at a microphone with a red windscreen, deep blue acoustic foam behind her.'),
          aspectRatio: 3 / 2,
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [{ type: 'text', id: 'footer.tagline', label: 'Line under the name', default: 'A treated room for podcasts and voiceover, by the hour or the day.', maxLength: 90 }],
    },
    {
      id: 'seo',
      label: 'Search & sharing',
      description: 'Search engines and link previews show new text after the website is next deployed.',
      fields: [
        {
          type: 'text',
          id: 'seo.title',
          label: 'Page title',
          help: 'Search engines and link previews show new text after the website is next deployed.',
          default: 'Room Tone — podcast & voiceover studio in Atlanta',
          maxLength: 80,
          required: true,
        },
        {
          type: 'longText',
          id: 'seo.description',
          label: 'Page description',
          help: 'One or two sentences for search results. Updated after the next deploy.',
          default: 'A treated recording room with an engineer in Atlanta’s Old Fourth Ward — podcast, video podcast and voiceover sessions by the hour, half day or day. Book online.',
          maxLength: 180,
          rows: 3,
          required: true,
        },
      ],
    },
  ],
});
