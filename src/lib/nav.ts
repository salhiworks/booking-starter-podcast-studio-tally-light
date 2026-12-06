/** The page's sections, in order — the header, the phone menu and the footer all list these. */
export const NAV: readonly { href: string; label: string; header?: false }[] = [
  { href: '#plan', label: 'Plan a session' },
  { href: '#sessions', label: 'Sessions & rates' },
  { href: '#room', label: 'The room' },
  { href: '#how', label: 'How it runs', header: false },
  { href: '#questions', label: 'Questions', header: false },
  { href: '#visit', label: 'Find us' },
];
