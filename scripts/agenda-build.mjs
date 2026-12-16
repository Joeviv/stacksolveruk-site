#!/usr/bin/env node
// Calendar, bank holidays: reads GOV.UK's bank-holidays.json from the latest scripts/.map-raw/<date>/ folder
// (downloaded by scripts/map-fetch.mjs) OFFLINE and writes src/data/agenda/bank-holidays.json.
// A holiday shared by the three divisions becomes one "Across the UK" entry; the rest stay per division.
//   node scripts/agenda-build.mjs
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

const RAW = new URL('./.map-raw/', import.meta.url);
const latest = readdirSync(RAW).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().at(-1);
if (!latest) throw new Error('no raw folder: run scripts/map-fetch.mjs first');
const raw = JSON.parse(readFileSync(new URL(`${latest}/bank-holidays.json`, RAW), 'utf8'));
const manifest = JSON.parse(readFileSync(new URL(`${latest}/manifest.json`, RAW), 'utf8'));
const fetched = manifest.fetched.slice(0, 10);

const DIVISIONS = { 'england-and-wales': 'england-wales', scotland: 'scotland', 'northern-ireland': 'ni' };
const LABEL = { 'england-wales': 'England and Wales', scotland: 'Scotland', ni: 'Northern Ireland' };
const FROM = fetched;
const TO = '2027-12-31';

const byKey = new Map(); // date|title → Set of places
for (const [div, place] of Object.entries(DIVISIONS)) {
  const events = raw[div]?.events;
  if (!Array.isArray(events) || events.length < 20) throw new Error(`bank holidays: division ${div} missing or too short`);
  for (const e of events) {
    if (e.date < FROM || e.date > TO) continue;
    const key = `${e.date}|${e.title}`;
    if (!byKey.has(key)) byKey.set(key, { date: e.date, title: e.title, notes: e.notes, places: new Set() });
    byKey.get(key).places.add(place);
  }
}

const slug = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const SOURCE = { text: 'GOV.UK: UK bank holidays', href: 'https://www.gov.uk/bank-holidays' };
const out = [];
for (const h of [...byKey.values()].sort((a, b) => a.date.localeCompare(b.date))) {
  const all = h.places.size === 3;
  const places = all ? ['uk'] : [...h.places];
  for (const place of places) {
    const where = all ? 'all of the UK' : LABEL[place];
    const substitute = /substitute/i.test(h.notes ?? '');
    out.push({
      id: `bank-holiday-${h.date}-${slug(h.title)}${all ? '' : `-${place}`}`,
      date: h.date,
      city: place,
      category: 'holidays',
      title: h.title,
      summary: `Bank holiday in ${where}${substitute ? ' (substitute day)' : ''}. Banks and most public offices close, and deadlines that fall on it usually move to the next working day.`,
      by: 'GOV.UK',
      source: SOURCE,
      verified: fetched,
    });
  }
}

mkdirSync(new URL('../src/data/agenda/', import.meta.url), { recursive: true });
writeFileSync(
  new URL('../src/data/agenda/bank-holidays.json', import.meta.url),
  `${JSON.stringify({ generated: fetched, source: `scripts/.map-raw/${latest}/bank-holidays.json`, events: out }, null, 2)}\n`,
);
console.log(`bank holidays: ${out.length} entries from ${FROM} to ${TO} (raw ${latest})`);
