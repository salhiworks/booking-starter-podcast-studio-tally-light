import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { Business, Service } from '@profitstudio/booking-engine';
import type { StartBooking } from '../App';
import { bookLink } from '../lib/bookLink';
import type { SiteValues } from '../lib/content';
import type { Resource } from '../lib/resource';
import { durationLabel, durationSpoken, minutesLabel, priceTerms, rundown, servicesFor, sessionForPlan, splitDescription, timecode } from '../lib/services';
import { Emphasis } from './Emphasis';
import { Segment } from './Segment';

interface PlannerProps {
  values: SiteValues;
  services: Resource<Service[]>;
  business: Business | null;
  onBook: StartBooking;
}

const MAX_COUNT = 8;
const MINUTE_STEPS = [10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 120];
/** The owner types minutes as text: a whole number 5–240, otherwise 30. */
const toMinutes = (text: string) => {
  const n = Math.round(Number(String(text).replace(/[^\d.]/g, '')));
  return Number.isFinite(n) && n >= 5 && n <= 240 ? n : 30;
};
const toChoice = (text: string) => {
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const plural = (unit: string, count: number) => (count === 1 ? unit : /[^aeiou]y$/i.test(unit) ? `${unit.slice(0, -1)}ies` : `${unit}s`);

/**
 * 01 · Plan a session — "What are you making?". The owner's projects as one tab list (arrow keys,
 * Home, End); how many takes (a stepper, 1–8) and how long each (a select); the rundown that follows
 * with running timecodes (sound check, takes, resets between them — both lengths the owner sets); a
 * ring showing how much of the session the plan fills; and the session that holds it — the shortest
 * of that project's sessions long enough (`sessionForPlan`), with its LIVE length and rate and Book,
 * which writes the plan into the booking note. Longer than any of them → it says so plainly and offers
 * the longest, or a call. A guide, never a promise; nothing here changes what the engine books.
 */
export function Planner({ values, services, business, onBook }: PlannerProps) {
  const projects = values['plan.items'];
  const [active, setActive] = useState(0);
  const [count, setCount] = useState(2);
  const [chosen, setChosen] = useState<number | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  if (projects.length === 0) return null;

  const index = Math.min(active, projects.length - 1);
  const project = projects[index];
  const minutes = chosen ?? toMinutes(project.minutes);
  const unit = project.unit.trim() || 'episode';
  const plan = { count, minutes, setup: toChoice(values['plan.setup']), gap: toChoice(values['plan.gap']) };
  const { lines, total } = rundown(plan, unit);
  const list = services.status === 'ready' ? services.data : [];
  const candidates = servicesFor(list, project.sessions);
  const { service, fits } = sessionForPlan(candidates, total);
  const locale = business?.locale ?? 'en-US';
  const price = service ? priceTerms(service, locale) : null;
  const goodFor = service ? splitDescription(service.description).goodFor : null;
  const fill = service ? Math.min(1, total / service.durationMinutes) : 0;
  const steps = MINUTE_STEPS.includes(minutes) ? MINUTE_STEPS : [...MINUTE_STEPS, minutes].sort((a, b) => a - b);
  const note = `Plan (${project.name.trim()}): ${count} × ${minutes}-min ${plural(unit.toLowerCase(), count)} — about ${durationLabel(total)} with sound check and resets.`;

  const choose = (i: number) => {
    setActive(i);
    setChosen(null);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = projects.length - 1;
    // Move from the tab that has focus (normally the selected one).
    const at = tabs.current.indexOf(e.currentTarget);
    const from = at === -1 ? index : at;
    const moves: Record<string, number> = {
      ArrowRight: from === last ? 0 : from + 1,
      ArrowDown: from === last ? 0 : from + 1,
      ArrowLeft: from === 0 ? last : from - 1,
      ArrowUp: from === 0 ? last : from - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    choose(moves[e.key]);
    tabs.current[moves[e.key]]?.focus();
  };

  return (
    <section className="plan section" id="plan" aria-labelledby="plan-title">
      <div className="shell">
        <header className="plan__head">
          <Segment n={1} label={values['plan.segment']} />
          <h2 id="plan-title" className="section-title" data-reveal="">
            <Emphasis text={values['plan.title']} />
          </h2>
          {values['plan.intro'] && <p className="section-intro">{values['plan.intro']}</p>}
        </header>

        <div className="projects" role="tablist" aria-label="What you are making">
          {projects.map((p, i) => (
            <button
              key={`${i}-${p.name}`}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === index}
              aria-controls={`${id}-panel`}
              tabIndex={i === index ? 0 : -1}
              className="project-tab"
              onClick={() => choose(i)}
              onKeyDown={onKey}
            >
              <span className="project-tab__n" aria-hidden="true">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="project-tab__name">{p.name}</span>
            </button>
          ))}
        </div>

        <div className="planner" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`}>
          <div className="planner__controls">
            {project.text && <p className="planner__about">{project.text}</p>}
            <div className="planner__fields">
              <div className="field-group">
                <span className="field-label" id={`${id}-count-label`}>
                  How many {plural(unit.toLowerCase(), 2)}
                </span>
                <div className="stepper" role="group" aria-labelledby={`${id}-count-label`}>
                  <button type="button" className="stepper__btn" onClick={() => setCount((c) => Math.max(1, c - 1))} disabled={count <= 1} aria-label={`One ${unit.toLowerCase()} fewer`}>
                    <span aria-hidden="true">−</span>
                  </button>
                  <output className="stepper__value" aria-live="polite">
                    {count}
                  </output>
                  <button type="button" className="stepper__btn" onClick={() => setCount((c) => Math.min(MAX_COUNT, c + 1))} disabled={count >= MAX_COUNT} aria-label={`One ${unit.toLowerCase()} more`}>
                    <span aria-hidden="true">+</span>
                  </button>
                </div>
              </div>
              <label className="field-group">
                <span className="field-label">Minutes each</span>
                <span className="select">
                  <select value={minutes} onChange={(e) => setChosen(Number(e.target.value))}>
                    {steps.map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </span>
              </label>
            </div>

            <ol className="rundown" role="list" aria-label="Your rundown">
              {lines.map((line, i) => (
                <li key={i} className={`rundown__line rundown__line--${line.kind}`}>
                  <span className="rundown__at">{timecode(line.at)}</span>
                  <span className="rundown__label">{line.label}</span>
                  <span className="rundown__len">
                    <span aria-hidden="true">{minutesLabel(line.minutes)}</span>
                    <span className="sr-only">{durationSpoken(line.minutes)}</span>
                  </span>
                </li>
              ))}
              <li className="rundown__line rundown__line--end">
                <span className="rundown__at">{timecode(total)}</span>
                <span className="rundown__label">Wrap</span>
                <span className="rundown__len" />
              </li>
            </ol>
          </div>

          <div className="holds" aria-live="polite">
            <div className="ring" style={{ '--fill': fill } as CSSProperties} data-over={service && !fits ? 'true' : undefined} aria-hidden="true">
              <svg viewBox="0 0 120 120" focusable="false">
                <circle className="ring__track" cx="60" cy="60" r="52" />
                <circle className="ring__bar" cx="60" cy="60" r="52" pathLength="100" />
              </svg>
              <span className="ring__value">
                <span className="ring__time">{timecode(total)}</span>
                <span className="ring__of">{service ? `of ${minutesLabel(service.durationMinutes)}` : 'planned'}</span>
              </span>
            </div>
            <p className="holds__total">
              <span className="sr-only">Your plan comes to {durationSpoken(total)}. </span>
            </p>
            {services.status === 'loading' && <p className="holds__kind">Finding the session…</p>}
            {services.status !== 'loading' && !service && (
              <>
                <p className="holds__kind">Ask the studio</p>
                <p className="holds__text">No session for this project is listed online right now — call or email and we’ll plan it with you.</p>
              </>
            )}
            {service && price && (
              <>
                <p className="holds__kind">{fits ? 'The session that holds it' : 'Longer than one session'}</p>
                <p className="holds__name">{service.name}</p>
                {!fits && (
                  <p className="holds__text">
                    This plan runs past the longest session for this project. Book it for the first part and another day for the rest — or call and we’ll plan it with you.
                  </p>
                )}
                {fits && goodFor && <p className="holds__text">Good for: {goodFor}</p>}
                <dl className="holds__figures">
                  <div>
                    <dt>In the room</dt>
                    <dd>
                      <span aria-hidden="true">{minutesLabel(service.durationMinutes)}</span>
                      <span className="sr-only">{durationSpoken(service.durationMinutes)}</span>
                    </dd>
                  </div>
                  <div>
                    <dt>{price.label}</dt>
                    <dd>{price.amount}</dd>
                  </div>
                </dl>
                <a className="btn btn--primary" href="#book" onClick={bookLink(onBook, service.id, note)}>
                  Book this session<span className="sr-only">: {service.name}</span>
                  <span className="btn__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </>
            )}
          </div>
        </div>
        {values['plan.note'] && <p className="plan__note">{values['plan.note']}</p>}
      </div>
    </section>
  );
}
