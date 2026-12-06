/**
 * The tally lamp: a small rounded red lamp with ON AIR cut into it. Decorative — whatever it signals
 * is also said in words beside it. `lit` false draws it dark (the studio is closed).
 * `reveal` lets it light as its section comes on screen (site.css; lit from the start without
 * `html.js-reveal`, so reduced motion and no-JS show it lit).
 */
export function Lamp({ lit = true, reveal = false, className }: { lit?: boolean; reveal?: boolean; className?: string }) {
  return (
    <span className={`lamp${lit ? ' is-lit' : ''}${className ? ` ${className}` : ''}`} data-reveal={reveal ? '' : undefined} aria-hidden="true">
      <span className="lamp__face">On air</span>
    </span>
  );
}

/**
 * A section's rundown line: its segment number in mono, a slug the owner names, and the lamp that
 * lights as the segment goes live. Decorative numbering; the heading under it is the section's name.
 */
export function Segment({ n, label, tone }: { n: number; label: string; tone?: 'foam' }) {
  return (
    <p className={`segment${tone ? ` segment--${tone}` : ''}`}>
      <span className="segment__n" aria-hidden="true">
        {String(n).padStart(2, '0')}
      </span>
      {label.trim() && <span className="segment__label">{label.trim()}</span>}
      <Lamp reveal className="segment__lamp" />
    </p>
  );
}
