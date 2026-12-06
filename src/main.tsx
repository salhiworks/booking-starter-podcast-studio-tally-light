import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Unbounded (variable weight): the wide, round display face of studio signage — the headline,
// section titles and the name in the footer. It has no italic: emphasis is colour. Onest (variable
// weight): reading text, buttons and labels. JetBrains Mono (variable weight): the rundown —
// segment numbers, lengths, timecodes and rates, with tabular figures and a clear zero.
import '@fontsource-variable/unbounded/wght.css';
import '@fontsource-variable/onest/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/site.css';
import './styles/booking.css';
import { App } from './App';
import { engine } from './lib/engine';
import type { DemoEngine } from './demo/engine';

if (__BOOKING_DEMO__) void import('./demo/engine/DemoBar').then((m) => m.mountDemoBar(engine as DemoEngine, 'site'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
