import type { SiteValues } from '../lib/content';
import { Emphasis } from './Emphasis';
import { Photo } from './Photo';
import { Segment } from './Segment';

/**
 * 04 · How a session runs — the steps as a rundown: each with its time in mono (T−10, 00:00, 00:15,
 * Wrap) on a thin running line, beside a portrait of a printed rundown on the table. Editing, mixing
 * and delivery are agreed in person (the owner's words say so); nothing here promises a turnaround.
 */
export function How({ values, ownerFields }: { values: SiteValues; ownerFields: string[] }) {
  const items = values['how.items'];
  const photo = values['how.photo'];
  return (
    <section className={`how section${photo ? '' : ' how--text'}`} id="how" aria-labelledby="how-title">
      <div className="shell how__grid">
        <div className="how__body">
          <Segment n={4} label={values['how.segment']} />
          <h2 id="how-title" className="section-title" data-reveal="">
            <Emphasis text={values['how.title']} />
          </h2>
          {items.length > 0 && (
            <ol className="cues" role="list">
              {items.map((item, i) => (
                <li className="cue" key={`${i}-${item.title}`} data-reveal="">
                  <span className="cue__time">{item.time || String(i + 1).padStart(2, '0')}</span>
                  <div className="cue__body">
                    <h3 className="cue__title">{item.title}</h3>
                    {item.text && <p className="cue__text">{item.text}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
        {photo && (
          <figure className="how__photo" data-reveal="">
            <Photo image={photo} sizes="(min-width: 960px) 34vw, 100vw" />
            {!ownerFields.includes('how.photo') && <figcaption className="photo-label">Sample photo</figcaption>}
          </figure>
        )}
      </div>
    </section>
  );
}
