/**
 * The studio's mark: the tally lamp seen from the front — a rounded housing on a short bracket, its
 * red face lit. Decorative (the name beside it is the text).
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
      <path d="M16 3v4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <rect x="3.5" y="7" width="25" height="15" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <rect className="mark__lamp" x="7" y="10.5" width="18" height="8" rx="2.5" />
      <path d="M11 26.5h10" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
