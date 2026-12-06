import type { SiteValues } from '../lib/content';
import { Emphasis } from './Emphasis';
import { Photo } from './Photo';
import { Segment } from './Segment';

/**
 * 03 · The room — on the foam blue: the heading and a few sentences in the owner's words, the wide
 * photograph of the booth running the width of the page, then what is in the room as up to four
 * short lines (numbered like inputs on a desk) and who it suits as plain labels. Names no equipment
 * the owner has not written.
 */
export function Room({ values, ownerFields }: { values: SiteValues; ownerFields: string[] }) {
  const items = values['room.items'];
  const suits = values['room.for']
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const photo = values['room.photo'];
  return (
    <section className={`room section${photo ? '' : ' room--text'}`} id="room" aria-labelledby="room-title">
      <div className="shell">
        <header className="room__head">
          <div>
            <Segment n={3} label={values['room.segment']} tone="foam" />
            <h2 id="room-title" className="section-title" data-reveal="">
              <Emphasis text={values['room.title']} />
            </h2>
          </div>
          {values['room.text'] && <p className="room__text prewrap">{values['room.text']}</p>}
        </header>
        {photo && (
          <figure className="room__photo" data-reveal="">
            <Photo image={photo} sizes="(min-width: 1600px) 96rem, 92vw" />
            {!ownerFields.includes('room.photo') && <figcaption className="photo-label">Sample photo</figcaption>}
          </figure>
        )}
        {items.length > 0 && (
          <ul className="inputs" role="list">
            {items.map((item, i) => (
              <li className="input" key={`${i}-${item.title}`} data-reveal="">
                <span className="input__n" aria-hidden="true">
                  CH {i + 1}
                </span>
                <h3 className="input__title">{item.title}</h3>
                {item.text && <p className="input__text">{item.text}</p>}
              </li>
            ))}
          </ul>
        )}
        {suits.length > 0 && (
          <div className="suits">
            <h3 className="suits__label">Good for</h3>
            <ul className="suits__list" role="list">
              {suits.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
