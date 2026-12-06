import { useEffect, useState } from 'react';
import type { Business, Service } from '@profitstudio/booking-engine';
import type { StartBooking } from '../App';
import { bookLink } from '../lib/bookLink';
import type { SiteValues } from '../lib/content';
import type { Resource } from '../lib/resource';
import { cheapest, durationSpoken, longest, minutesLabel, priceLabel, shortName } from '../lib/services';
import type { OpeningInfo } from '../lib/useOpening';
import { Emphasis } from './Emphasis';
import { Photo } from './Photo';
import { Lamp } from './Segment';

/** imagesizes must match the preload in index.html (the monitor spans the page, capped at --page-max). */
export const HERO_SIZES = '(min-width: 1712px) 1600px, 100vw';

interface HeroProps {
  values: SiteValues;
  ownerFields: string[];
  services: Resource<Service[]>;
  business: Business | null;
  opening: OpeningInfo;
  onBook: StartBooking;
}

/**
 * The first screen, on the deep blue of acoustic foam, laid out like a control room's PROGRAM
 * MONITOR: the booth photograph fills a wide screen across the page (16:9 where the screen allows,
 * lower on short laptops), the tally lamp and the studio clock in its top corner. On large screens
 * the words sit on the monitor as a lower-third plate — the kicker and the place, the headline (the
 * page's h1), one sentence, Book the room · Plan a session — and the three live facts run under the
 * monitor as a strip: the lowest rate with its length, the longest session, the lamp with today's
 * open status. Phones: words, actions, facts, then the monitor.
 */
export function Hero({ values, ownerFields, services, business, opening, onBook }: HeroProps) {
  const photo = values['hero.photo'];
  const own = ownerFields.includes('hero.photo');
  const kicker = values['hero.kicker'].trim();
  const place = values['hero.place'].trim();
  const secondary = values['hero.secondary'].trim();
  return (
    <section className={`hero${photo ? '' : ' hero--no-photo'}`} id="top" aria-labelledby="hero-title">
      <div className="hero__grid">
        <div className="hero__plate">
          {(kicker || place) && (
            <p className="hero__kicker">
              {kicker && <span>{kicker}</span>}
              {place && <span className="hero__place">{place}</span>}
            </p>
          )}
          <h1 id="hero-title" className="hero__title">
            <Emphasis text={values['hero.title']} />
          </h1>
          {values['hero.lede'] && <p className="hero__lede">{values['hero.lede']}</p>}
          <div className="hero__actions">
            <a className="btn btn--primary btn--large" href="#book" onClick={bookLink(onBook)}>
              {values['hero.cta']}
              <span className="btn__arrow" aria-hidden="true">
                →
              </span>
            </a>
            {secondary && (
              <a className="btn btn--ghost btn--large" href="#plan">
                {secondary}
              </a>
            )}
          </div>
        </div>
        <Facts services={services} business={business} opening={opening} onBook={onBook} />
        {photo && (
          <figure className="hero__figure monitor">
            <Photo image={photo} sizes={HERO_SIZES} priority className="frame--hero" />
            <MonitorCorner timezone={business?.timezone ?? null} open={opening.status?.open ?? null} />
            {!own && <figcaption className="photo-label">Sample photo</figcaption>}
          </figure>
        )}
      </div>
    </section>
  );
}

/**
 * The monitor's corner: the tally lamp (lit while the studio is open, dark when it is closed) and
 * the studio's own clock in its time zone, as a control room shows it. Decorative — the open status
 * is said in words in the facts, and the hours in Find the studio.
 */
function MonitorCorner({ timezone, open }: { timezone: string | null; open: boolean | null }) {
  const clock = useStudioClock(timezone);
  if (open === null && !clock) return null;
  return (
    <p className="monitor__corner" aria-hidden="true">
      {open !== null && <Lamp lit={open} />}
      <span className="monitor__pgm">PGM</span>
      {clock && <span className="monitor__clock">{clock}</span>}
    </p>
  );
}

/** "17:35 EST" in the studio's time zone, refreshed every 20 seconds (no ticking seconds). */
function useStudioClock(timezone: string | null): string | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 20_000);
    return () => window.clearInterval(id);
  }, []);
  if (!timezone) return null;
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short' }).formatToParts(now);
    const get = (type: string) => parts.find((x) => x.type === type)?.value ?? '';
    return `${get('hour')}:${get('minute')} ${get('timeZoneName')}`.trim();
  } catch {
    return null;
  }
}

/**
 * Three live facts, printed like the top of a rundown: the lowest rate (with its length) and the
 * longest session — each a link that opens that session — then the lamp with today's open status.
 */
function Facts({ services, business, opening, onBook }: { services: Resource<Service[]>; business: Business | null; opening: OpeningInfo; onBook: StartBooking }) {
  if (services.status === 'loading') return <div className="facts facts--loading" aria-hidden="true" />;
  const locale = business?.locale ?? 'en-US';
  const list = services.status === 'ready' ? services.data : [];
  const low = cheapest(list);
  const long = longest(list);
  const showLong = long && long.id !== low?.id && long.durationMinutes >= 120;
  return (
    <ul className="facts" role="list">
      {low && (
        <li>
          <a className="fact" href="#book" onClick={bookLink(onBook, low.id)}>
            <span className="fact__term">Sessions from</span>
            <span className="fact__value">
              {priceLabel(low, locale).replace(/^from /, '')}
              <span className="fact__unit">
                {' / '}
                <span aria-hidden="true">{minutesLabel(low.durationMinutes)}</span>
                <span className="sr-only">{durationSpoken(low.durationMinutes)}</span>
              </span>
            </span>
            <span className="sr-only"> — book {low.name}</span>
          </a>
        </li>
      )}
      {showLong && (
        <li>
          <a className="fact" href="#book" onClick={bookLink(onBook, long.id)}>
            <span className="fact__term">Up to</span>
            <span className="fact__value">
              <span aria-hidden="true">{minutesLabel(long.durationMinutes)}</span>
              <span className="sr-only">{durationSpoken(long.durationMinutes)}</span>
              <span className="fact__unit"> · {shortName(long.name)}</span>
            </span>
            <span className="sr-only"> — book {long.name}</span>
          </a>
        </li>
      )}
      {opening.status && (
        <li className="fact fact--status" data-open={opening.status.open}>
          <span className="fact__term">
            <Lamp lit={opening.status.open} />
            <span className="fact__air" aria-hidden="true">
              {opening.status.open ? 'Today' : 'Off air'}
            </span>
          </span>
          <span className="fact__value fact__value--status">{opening.status.text}</span>
        </li>
      )}
    </ul>
  );
}
