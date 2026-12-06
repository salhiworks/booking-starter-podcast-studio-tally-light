import { formatClockTime, weekdayOf } from '@profitstudio/booking-engine';
import type { CSSProperties } from 'react';
import type { Business } from '@profitstudio/booking-engine';
import type { SiteValues } from '../lib/content';
import { weekTimeline, weeklyRows } from '../lib/hours';
import type { OpeningInfo } from '../lib/useOpening';
import type { Resource } from '../lib/resource';
import { telHref } from '../lib/contact';
import { engine } from '../lib/engine';
import { Notice } from './Notice';
import { Photo } from './Photo';
import { Emphasis } from './Emphasis';
import { Lamp, Segment } from './Segment';

/** The Live Demo and preview mode show a fictional studio: say so next to its details. */
const SAMPLE_BUSINESS = __BOOKING_DEMO__ || engine.mode === 'preview';

interface VisitProps {
  values: SiteValues;
  ownerFields: string[];
  business: Resource<Business>;
  opening: OpeningInfo;
  onRetry: () => void;
}

/**
 * 06 · Find the studio — the studio's week as a rundown: seven lanes on one time axis, each day's
 * open hours as a segment (today's in the tally red), the lamp with the open status above it and the
 * next two weeks' changes under it; a plain table carries the same hours for screen readers. Beside
 * it the address card: the owner's photograph, the address, phone and email from the engine, the way
 * to the door in the owner's words.
 */
export function Visit({ values, ownerFields, business, opening, onRetry }: VisitProps) {
  const photo = values['visit.photo'];
  return (
    <section id="visit" className="visit section" aria-labelledby="visit-title">
      <div className="shell">
        <header className="visit__head">
          <Segment n={6} label={values['visit.segment']} />
          <h2 id="visit-title" className="section-title" data-reveal="">
            <Emphasis text={values['visit.title']} />
          </h2>
          {SAMPLE_BUSINESS && (
            <p className="sample-note">
              <span className="tag">Sample</span>
              {__BOOKING_DEMO__ ? 'This demo shows a fictional studio' : 'Preview shows a fictional studio'} — its address, phone and email are
              examples.
            </p>
          )}
        </header>
        <div className="visit__layout">
          <Week business={business} opening={opening} onRetry={onRetry} />
          <aside className="visit__card" aria-label="Address">
            {photo && (
              <figure className="visit__photo">
                <Photo image={photo} sizes="(min-width: 1080px) 30vw, (min-width: 640px) 60vw, 92vw" />
                {!ownerFields.includes('visit.photo') && <figcaption className="photo-label">Sample photo</figcaption>}
              </figure>
            )}
            <div className="visit__card-body">
              <Address business={business} />
              {values['visit.note'] && (
                <div className="visit__col">
                  <h3>Finding it</h3>
                  <p className="prewrap">{values['visit.note']}</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

type Loaded = Pick<VisitProps, 'business' | 'opening' | 'onRetry'>;

function Week({ business, opening, onRetry }: Loaded) {
  if (business.status === 'loading') {
    return (
      <div className="visit__col week" aria-busy="true">
        <h3>Studio hours</h3>
        <span className="skeleton skeleton--row" />
        <span className="skeleton skeleton--row" />
      </div>
    );
  }
  if (business.status === 'error') {
    if (business.error.code === 'NOT_CONFIGURED') {
      return (
        <div className="visit__col week">
          <h3>Studio hours</h3>
          <p className="quiet-state">Studio hours and contact details will be listed here soon.</p>
        </div>
      );
    }
    return (
      <div className="visit__col week">
        <Notice tone="error" action={{ label: 'Try again', onClick: onRetry }}>
          <p>We couldn't load the hours just now.</p>
        </Notice>
      </div>
    );
  }

  const b = business.data;
  const rows = weeklyRows(b.openingHours, b.locale);
  const { lanes, from, to } = weekTimeline(b.openingHours, b.locale);
  const span = Math.max(60, to - from);
  const step = span <= 6 * 60 ? 60 : span <= 12 * 60 ? 120 : 180;
  const ticks: number[] = [];
  for (let t = from; t <= to; t += step) ticks.push(t);
  const at = (m: number) => `${((m - from) / span) * 100}%`;
  const todayWeekday = opening.today ? weekdayOf(opening.today) : null;
  return (
    <div className="visit__col week">
      <h3>Studio hours</h3>
      {opening.status && (
        <p className="open-status" data-open={opening.status.open}>
          <Lamp lit={opening.status.open} />
          {opening.status.text}
        </p>
      )}
      <table className="sr-only">
        <caption>Studio hours</caption>
        <tbody>
          {rows.map((row) => {
            const isToday = todayWeekday !== null && row.weekdays.includes(todayWeekday);
            return (
              <tr key={row.label}>
                <th scope="row">
                  {row.label}
                  {isToday && ' (today)'}
                </th>
                <td>{row.hours}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="week__rundown" aria-hidden="true" style={{ '--hour-width': `${(60 / span) * 100}%` } as CSSProperties}>
        <div className="week__axis">
          {ticks.map((t, i) => (
            <span
              key={t}
              className={`week__tick${i % 2 ? ' week__tick--minor' : ''}${t === from ? ' week__tick--first' : ''}${t + step > to ? ' week__tick--last' : ''}`}
              style={{ left: at(t) }}
            >
              {formatClockTime(`${String(Math.floor(t / 60) % 24).padStart(2, '0')}:00`, b.locale, { hour: 'numeric' })}
            </span>
          ))}
        </div>
        {lanes.map((lane) => {
          const isToday = lane.weekday === todayWeekday;
          return (
            <div className={`lane${isToday ? ' lane--today' : ''}${lane.ranges.length ? '' : ' lane--closed'}`} key={lane.weekday}>
              <span className="lane__day">
                {lane.short}
                {isToday && <span className="lane__today">Today</span>}
              </span>
              <span className="lane__track">
                {lane.ranges.length === 0 && <span className="lane__closed">Closed</span>}
                {lane.ranges.map((r) => {
                  const wide = (r.to - r.from) / span >= 0.42;
                  return (
                    <span className={`lane__seg${wide ? '' : ' lane__seg--narrow'}`} key={r.from} style={{ left: at(r.from), width: `${((r.to - r.from) / span) * 100}%` }}>
                      <span className="lane__time">{r.label}</span>
                    </span>
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>
      {opening.changes.length > 0 && (
        <div className="hours-changes">
          <h4>Changes in the next two weeks</h4>
          <ul role="list">
            {opening.changes.map((change) => (
              <li key={change.date}>
                <span>{change.label}</span> <span>{change.hours}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Address({ business }: Pick<VisitProps, 'business'>) {
  if (business.status === 'loading') {
    return (
      <div className="visit__col" aria-busy="true">
        <h3>Address</h3>
        <span className="skeleton skeleton--row" />
      </div>
    );
  }
  if (business.status === 'error') return null;
  const b = business.data;
  const { address, phone, email } = b.contact;
  return (
    <div className="visit__col">
      <h3>Address</h3>
      <address className="contact">
        <span className="contact__name">{b.name}</span>
        {address && <span className="prewrap">{address}</span>}
        {phone && (
          <a href={telHref(phone)}>
            <span className="sr-only">Phone: </span>
            {phone}
          </a>
        )}
        {email && (
          <a href={`mailto:${email}`}>
            <span className="sr-only">Email: </span>
            {email}
          </a>
        )}
      </address>
      {address && (
        <a
          className="link-button contact__directions"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions<span className="sr-only"> (opens a map in a new tab)</span>
        </a>
      )}
    </div>
  );
}
