import type { Business, Service } from '@profitstudio/booking-engine';
import type { StartBooking } from '../App';
import { bookLink } from '../lib/bookLink';
import type { SiteValues } from '../lib/content';
import type { Resource } from '../lib/resource';
import { KIND_LABEL, durationSpoken, indexOrder, kindOf, minutesLabel, priceTerms, splitDescription } from '../lib/services';
import { Emphasis } from './Emphasis';
import { Notice } from './Notice';
import { Photo } from './Photo';
import { Segment } from './Segment';

interface SessionsProps {
  values: SiteValues;
  ownerFields: string[];
  services: Resource<Service[]>;
  business: Business | null;
  onRetry: () => void;
  onBook: StartBooking;
}

/**
 * 02 · Sessions & rates — a printed rate sheet laid out like a rundown: one row per engine service in
 * page order (the free walkthrough first, on a faint red wash). Each row: its number in mono, the kind,
 * the name, what it is and its "Good for" line, then the length and the rate in mono, and Book — the
 * whole row is the link. Under the sheet: editing and mixing are quoted separately; paid at the studio.
 * Every figure is live from the engine.
 */
export function Sessions({ values, ownerFields, services, business, onRetry, onBook }: SessionsProps) {
  const locale = business?.locale ?? 'en-US';
  const photo = values['sessions.photo'];
  return (
    <section className={`sessions section${photo ? ' sessions--photo' : ''}`} id="sessions" aria-labelledby="sessions-title">
      <div className="shell">
        <header className="sessions__head">
          <div className="sessions__words">
            <Segment n={2} label={values['sessions.segment']} />
            <h2 id="sessions-title" className="section-title" data-reveal="">
              <Emphasis text={values['sessions.title']} />
            </h2>
            {values['sessions.intro'] && <p className="section-intro">{values['sessions.intro']}</p>}
          </div>
          {photo && (
            <figure className="sessions__photo" data-reveal="">
              <Photo image={photo} sizes="(min-width: 1200px) 18vw, (min-width: 960px) 24vw, 1px" />
              {!ownerFields.includes('sessions.photo') && <figcaption className="photo-label">Sample photo</figcaption>}
            </figure>
          )}
        </header>

        {services.status === 'loading' && (
          <div className="ratesheet ratesheet--loading" aria-busy="true">
            <p className="sr-only" role="status">
              Loading sessions…
            </p>
            <span className="skeleton skeleton--block" aria-hidden="true" />
            <span className="skeleton skeleton--block" aria-hidden="true" />
          </div>
        )}
        {services.status === 'error' && services.error.code !== 'NOT_CONFIGURED' && (
          <Notice tone="error" action={{ label: 'Try again', onClick: onRetry }}>
            <p>We couldn’t load the sessions just now.</p>
          </Notice>
        )}
        {services.status === 'ready' && services.data.length > 0 && (
          <div className="ratesheet">
            <p className="ratesheet__cols" aria-hidden="true">
              <span>No.</span>
              <span>Session</span>
              <span>In the room</span>
              <span>Rate</span>
            </p>
            <ul className="ratesheet__rows" role="list">
              {indexOrder(services.data).map((s, i) => {
                const kind = kindOf(s);
                const price = priceTerms(s, locale);
                const { lead, goodFor } = splitDescription(s.description);
                return (
                  <li className={`rate${kind === 'intro' ? ' rate--start' : ''}`} key={s.id} data-reveal="">
                    <a className="rate__link" href="#book" onClick={bookLink(onBook, s.id)}>
                      <span className="rate__n" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="rate__body">
                        <span className="rate__kind">{KIND_LABEL[kind]}</span>
                        <span className="rate__name">{s.name}</span>
                        {lead && <span className="rate__text">{lead}</span>}
                        {goodFor && (
                          <span className="rate__for">
                            <span className="rate__for-label">Good for</span> {goodFor}
                          </span>
                        )}
                      </span>
                      <span className="rate__len">
                        <span aria-hidden="true">{minutesLabel(s.durationMinutes)}</span>
                        <span className="sr-only">, {durationSpoken(s.durationMinutes)}</span>
                      </span>
                      <span className="rate__price">
                        <span className="sr-only">, </span>
                        {price.kind === 'from' && <span className="rate__from">from </span>}
                        {price.amount}
                      </span>
                      <span className="rate__book">
                        Book<span className="sr-only"> {s.name}</span> <span aria-hidden="true">→</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {(values['sessions.extras'] || values['sessions.footnote']) && (
          <div className="sessions__foot">
            {values['sessions.extras'] && <p className="sessions__extras">{values['sessions.extras']}</p>}
            {values['sessions.footnote'] && <p className="sessions__small">{values['sessions.footnote']}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
