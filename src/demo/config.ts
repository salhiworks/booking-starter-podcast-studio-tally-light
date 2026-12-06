import type { DemoConfig } from './engine';
import { sitePreset } from '../lib/preset';

/**
 * The public Live Demo's sample business (`npm run dev:demo` / `npm run build:demo`).
 * Only demo builds read this file. Customizing the real website? Leave src/demo/ alone.
 * Room Tone Studio is fictional. Sample notes are ordinary scheduling notes — a show's working
 * title, how many voices, whether it's filmed; never anything sensitive, never a real show.
 */
export const demoConfig: DemoConfig = {
  id: 'podcast-studio-tally-light',
  preset: sitePreset,
  business: {
    name: 'Room Tone Studio',
    timezone: 'America/New_York',
    email: 'hello@roomtone.example',
    phone: '+1 404-555-0142',
    address: '180 Krog Street NE, Studio 4, Atlanta, GA 30307',
  },
  ownerEmail: 'owner@roomtone.example',
  referencePrefix: 'RT',
  sampleNotes: [
    'Three voices: me and two guests. Recording two episodes back to back.',
    'Our first episode — we would love a few minutes to get used to the mics.',
    'Plan (Voiceover or audiobook): 4 × 20-min chapters. Script is printed.',
  ],
  // The site caches published content under this key (createSiteContentStore's default).
  resetKeys: ['pbe-site-content'],
  customers: [
    { name: 'Danielle Moore', email: 'danielle.moore@example.com', phone: '+1 404 555 0113' },
    { name: 'Andre Whitfield', email: 'andre.whitfield@example.com', phone: '+1 404 555 0127' },
    { name: 'Kiara Patel', email: 'kiara.patel@example.com', phone: '+1 404 555 0134' },
    { name: 'Owen Gallagher', email: 'owen.gallagher@example.com', phone: '+1 404 555 0149' },
    { name: 'Simone Baptiste', email: 'simone.baptiste@example.com', phone: '+1 404 555 0151' },
    { name: 'Marcus Lee', email: 'marcus.lee@example.com', phone: '+1 404 555 0162' },
    { name: 'Rachel Kim', email: 'rachel.kim@example.com', phone: '+1 404 555 0175' },
    { name: 'Tobi Adeyemi', email: 'tobi.adeyemi@example.com', phone: '+1 404 555 0188' },
    { name: 'Hazel Brennan', email: 'hazel.brennan@example.com', phone: '+1 404 555 0196' },
    { name: 'Diego Navarro', email: 'diego.navarro@example.com', phone: '+1 404 555 0108' },
  ],
};
