import { formatMoney } from '@profitstudio/booking-engine';
import type { Service } from '@profitstudio/booking-engine';

/**
 * The studio's sessions. The engine (2.0.1) has no service categories and no per-service metadata,
 * and a service's id is a database UUID this site cannot know when it is built — so everything is
 * read from the service's own engine data:
 *
 *   1. its KIND (intro · video · voice · block · audio), from its NAME, else its description, else
 *      "other" — it groups the booking sheet, labels each row of the rate sheet and lets "Plan a
 *      session" point at sessions by name;
 *   2. who it is GOOD FOR: the part after "Good for:" in the description;
 *   3. its LENGTH: the time in the room, sound check included; its PRICE: the price of THAT session,
 *      paid at the studio — never online, never a package, never editing or mixing.
 *
 * The site never invents a session: an owner who renames, removes or adds services sees exactly the
 * engine's list.
 */
export type SessionKind = 'intro' | 'video' | 'voice' | 'block' | 'audio' | 'other';

/** Checked in this order: "Video Podcast · 2 Hours" is video before audio; "Half Day" is a block. */
const KINDS: { id: Exclude<SessionKind, 'other'>; test: RegExp }[] = [
  { id: 'intro', test: /\b(walk-?through|tour|visit|consult\w*|discovery|intro\w*|first look|meet)\b/i },
  { id: 'video', test: /\b(video|filmed|film|camera|vodcast)\b/i },
  { id: 'voice', test: /\b(voice-?overs?|vo|audiobooks?|narrat\w*|dubbing|adr|voice)\b/i },
  { id: 'block', test: /\b(half[- ]day|full[- ]day|day rate|day|block|lockout)\b/i },
  { id: 'audio', test: /\b(audio|podcast|record\w*|session|hour|interview|sound)\b/i },
];

export const KIND_LABEL: Record<SessionKind, string> = {
  intro: 'Start here',
  audio: 'Audio',
  video: 'Video',
  voice: 'Voice',
  block: 'Long session',
  other: 'Session',
};

const norm = (s: string | null | undefined) => (s ?? '').trim().replace(/\s+/g, ' ');

function kindFromText(text: string): SessionKind | null {
  for (const k of KINDS) if (k.test.test(text)) return k.id;
  return null;
}

/** "Video Podcast · 2 Hours" → video; "Half Day · 4 Hours" → block; "Gift Card" → other. */
export function kindOf(service: Pick<Service, 'name' | 'description'>): SessionKind {
  return kindFromText(service.name) ?? kindFromText(lead(service.description)) ?? 'other';
}

/** The name without its length ("Audio Session · 2 Hours" → "Audio Session"), for tight places. */
export function shortName(name: string): string {
  const stripped = norm(name.replace(/\s*[·|—–-]\s*\d+(\.\d+)?\s*(h|hrs?|hours?|min\w*)\b.*$/i, '').replace(/\s*\([^)]*\)\s*/g, ' '));
  return stripped.length >= 3 ? stripped : norm(name);
}

/** For the booking sheet: the walkthrough first, then the sessions. */
export interface Kind {
  id: 'start' | 'sessions' | 'next';
  label: string;
  services: Service[];
}

export function kinds(services: readonly Service[]): Kind[] {
  const list = indexOrder(services);
  const intro = list.filter((s) => kindOf(s) === 'intro');
  const rest = list.filter((s) => kindOf(s) !== 'intro');
  const groups: Kind[] = [];
  if (intro.length) groups.push({ id: 'start', label: 'See the room first', services: intro });
  if (rest.length) groups.push({ id: 'sessions', label: 'Sessions', services: rest });
  return groups;
}

/** The services in page order: the owner's order, with the walkthrough first. */
export function indexOrder(services: readonly Service[]): Service[] {
  const rank = (s: Service) => (kindOf(s) === 'intro' ? 0 : 1);
  return services.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i).map((x) => x.s);
}

/** The first service of a kind, in page order. */
export function firstOfKind(services: readonly Service[], kind: SessionKind): Service | null {
  return indexOrder(services).find((s) => kindOf(s) === kind) ?? null;
}

/** Lower-case words, accents and punctuation dropped: "Voiceover & Audiobook" → "voiceover audiobook". */
export const words = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Every service the owner's words point at ("Audio Session, Half Day, Full Day"): for each
 * comma-separated name, the services whose name equals it or contains it from the start of a word.
 * In page order, no duplicates, never the walkthrough. Empty when nothing matches.
 */
export function servicesFor(services: readonly Service[], sessionWords: string): Service[] {
  const wanted = sessionWords
    .split(/[,;\n]+/)
    .map(words)
    .filter(Boolean);
  if (!wanted.length) return [];
  return indexOrder(services).filter((s) => {
    if (kindOf(s) === 'intro') return false;
    const name = words(s.name);
    return wanted.some((w) => name === w || new RegExp(`(^| )${escape(w)}( |$)`).test(name));
  });
}

export interface Described {
  lead: string;
  /** "One interview or a solo episode" — the part after "Good for:", or null. */
  goodFor: string | null;
}

const GOOD_FOR = /(?:^|[\s.])(?:good for|best for|ideal for)\s*:\s*/i;

function lead(description: string | null | undefined): string {
  return splitDescription(description).lead;
}

/** "…while you talk. Good for: one interview" → { lead: "…while you talk.", goodFor: "One interview" }. */
export function splitDescription(description: string | null | undefined): Described {
  const text = (description ?? '').trim();
  const m = GOOD_FOR.exec(text);
  if (!m) return { lead: text, goodFor: null };
  const raw = text.slice(m.index + m[0].length).trim().replace(/\.$/, '');
  return {
    lead: text.slice(0, m.index + (m[0].startsWith('.') ? 1 : 0)).trim(),
    goodFor: raw ? raw[0].toUpperCase() + raw.slice(1) : null,
  };
}

/** Kept for the shared booking flow: every session is in the studio's room, so there is no format to show. */
export function formatOf(_service: Pick<Service, 'description'>): { kind: 'studio'; label: string } | null {
  return null;
}

/** The booking sheet shows the session's full name. */
export function splitName(name: string): { base: string; size: string | null } {
  return { base: name, size: null };
}

export type Role = SessionKind;
export function roleOf(service: Pick<Service, 'name'>): Role {
  return kindOf({ name: service.name, description: null });
}

/** "45 min", "1 h 30 min", "2 h" — the session's length, straight from the engine. */
export function durationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** "20 min", then "1 h", "2 h", "8 h". */
export function minutesLabel(minutes: number): string {
  return minutes < 60 ? `${minutes} min` : durationLabel(minutes);
}

/** The same, for screen readers. */
export function durationSpoken(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${minutes} minutes`;
  const hours = `${h} hour${h > 1 ? 's' : ''}`;
  return m ? `${hours} ${m} minutes` : hours;
}

/** A running time on the rundown: 0 → "00:00", 75 → "01:15", 495 → "08:15". */
export function timecode(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** What the booking's LENGTH means: the time in the room, sound check included. */
export interface TimeTerms {
  role: Role;
  label: string;
  note: string | null;
}

export function timeTerms(service: Pick<Service, 'name' | 'description'>): TimeTerms {
  const role = kindOf(service);
  if (role === 'intro') return { role, label: 'In the room', note: 'A look around and a short voice test' };
  return { role, label: 'In the room', note: null };
}

type PriceInput = Pick<Service, 'priceCents' | 'priceFrom' | 'currency' | 'name' | 'description'>;

/** Whole dollars print without ".00" — "$95", not "$95.00". */
const money = (cents: number, currency: string, locale: string) => formatMoney(cents, currency, locale).replace(/([.,])00(?!\d)/, '');

/**
 * What the engine's price MEANS here — the price of THIS session, paid at the studio:
 *   free    → no charge (the walkthrough)
 *   from    → a starting price (the owner's choice; agreed before the session starts)
 *   fixed   → the session's price
 *   request → no price shown: ask the studio
 * Never a package, a membership, editing or mixing.
 */
export interface PriceTerms {
  kind: 'free' | 'from' | 'fixed' | 'request';
  label: string;
  amount: string;
  note: string | null;
}

export function priceTerms(service: PriceInput, locale: string): PriceTerms {
  if (service.priceCents === null) return { kind: 'request', label: 'Rate', amount: 'Ask us', note: null };
  if (service.priceCents === 0) return { kind: 'free', label: 'Rate', amount: 'Free', note: 'No charge' };
  const amount = money(service.priceCents, service.currency, locale);
  if (service.priceFrom) return { kind: 'from', label: 'Rate from', amount, note: 'The rate is agreed with you before the session starts' };
  return { kind: 'fixed', label: 'Rate', amount, note: null };
}

/** One line: "$95", "from $85", "Free", "Ask us". */
export function priceLabel(service: PriceInput, locale: string): string {
  const t = priceTerms(service, locale);
  if (t.kind === 'from') return `from ${t.amount}`;
  return t.amount;
}

/** The lowest priced service in a list, or null. */
export function cheapest(services: readonly Service[]): Service | null {
  const priced = services.filter((s) => s.priceCents !== null && s.priceCents > 0);
  priced.sort((a, b) => (a.priceCents ?? 0) - (b.priceCents ?? 0));
  return priced[0] ?? null;
}

/** The longest bookable session (not the walkthrough), or null. */
export function longest(services: readonly Service[]): Service | null {
  const list = services.filter((s) => kindOf(s) !== 'intro');
  return list.reduce<Service | null>((best, s) => (!best || s.durationMinutes > best.durationMinutes ? s : best), null);
}

/* ── Plan a session ──────────────────────────────────────────────────────────── */

export interface PlanInput {
  /** How many episodes (chapters, scripts…). */
  count: number;
  /** Minutes each. */
  minutes: number;
  /** Sound check at the start, in minutes. */
  setup: number;
  /** A reset between two episodes, in minutes. */
  gap: number;
}

export interface RundownLine {
  at: number;
  minutes: number;
  label: string;
  kind: 'setup' | 'take' | 'gap';
}

/** The plan as a rundown: sound check, then each episode with a reset between. */
export function rundown(plan: PlanInput, unit: string): { lines: RundownLine[]; total: number } {
  const lines: RundownLine[] = [];
  let at = 0;
  if (plan.setup > 0) {
    lines.push({ at, minutes: plan.setup, label: 'Sound check', kind: 'setup' });
    at += plan.setup;
  }
  const name = unit.trim() || 'Episode';
  const label = name[0].toUpperCase() + name.slice(1);
  for (let i = 0; i < plan.count; i++) {
    if (i > 0 && plan.gap > 0) {
      lines.push({ at, minutes: plan.gap, label: 'Reset & water', kind: 'gap' });
      at += plan.gap;
    }
    lines.push({ at, minutes: plan.minutes, label: plan.count > 1 ? `${label} ${i + 1}` : label, kind: 'take' });
    at += plan.minutes;
  }
  return { lines, total: at };
}

/**
 * The session that holds the plan: of the given sessions, the SHORTEST whose length is at least the
 * plan's total (ties: the cheaper). `fits: false` with the longest one when nothing is long enough.
 */
export function sessionForPlan(candidates: readonly Service[], total: number): { service: Service | null; fits: boolean } {
  if (!candidates.length) return { service: null, fits: false };
  const long = candidates
    .filter((s) => s.durationMinutes >= total)
    .sort((a, b) => a.durationMinutes - b.durationMinutes || (a.priceCents ?? 0) - (b.priceCents ?? 0));
  if (long.length) return { service: long[0], fits: true };
  return { service: longest(candidates), fits: false };
}
