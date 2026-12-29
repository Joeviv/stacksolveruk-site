// The countries with a regional map: the UK (map.ts, ONS) and five European ones (map/europe.json, Eurostat, written by
// scripts/europe-build.mjs). One shape for all, so the map, the lists and the region pages are the same code.
// GUARDS: a figure without a period, a source or a retrieval date, a value for an unknown region, or a link outside
// EUROPE_DOMAINS breaks the build.
import europeJson from './map/europe.json';
import { INDICATORS, MAP, type Indicator, type Region } from './map';

export interface Country {
  id: string; // in the address: /data/<id>/
  name: string;
  regions: Region[];
  canvas: { w: number; h: number };
  frames: number[][]; // insets drawn as dashed boxes: x, y, width, height
  indicators: Indicator[];
  provider: 'ons' | 'eurostat';
  heading: string;
  lead: string;
  listTitle: string;
  kind: (r: Region) => string; // "region of England", "federal state of Germany"
  minLabel: number; // regions smaller than this radius on the map show their figure in the list only
}

const europe = europeJson as unknown as {
  generated: string;
  countries: { id: string; name: string; word: string; canvas: { w: number; h: number }; frames: number[][]; regions: Region[]; indicators: Indicator[] }[];
};
export const EUROPE_GENERATED = europe.generated;
const EUROPE_DOMAINS = ['ec.europa.eu'];
const allowed = (href: string) => {
  try {
    const u = new URL(href);
    return u.protocol === 'https:' && !u.username && !u.password && EUROPE_DOMAINS.includes(u.hostname);
  } catch {
    return false;
  }
};

const WORDS: Record<string, { plural: string; kind: string; the: string }> = {
  region: { plural: 'Regions', kind: 'region of', the: 'region' },
  state: { plural: 'Federal states', kind: 'federal state of', the: 'federal state' },
  province: { plural: 'Provinces', kind: 'province of', the: 'province' },
};
const the = (name: string) => (name === 'Netherlands' ? 'the Netherlands' : name);

export const COUNTRIES: Country[] = [
  {
    id: 'uk', name: 'United Kingdom', regions: MAP.regions, canvas: MAP.canvas, frames: [], indicators: INDICATORS, provider: 'ons',
    heading: 'The UK by nation and region',
    lead: 'Tap a nation or region to see its population, businesses, jobs, pay and output. Every figure comes with its source and date.',
    listTitle: 'Nations and regions',
    kind: (r) => (['TLL', 'TLM', 'TLN'].includes(r.code) ? 'nation' : 'region of England'),
    minLabel: 0,
  },
  ...europe.countries.map((c): Country => {
    const w = WORDS[c.word];
    if (!w) throw new Error(`countries: unknown word "${c.word}"`);
    const place = the(c.name);
    return {
      id: c.id, name: c.name, regions: c.regions, canvas: c.canvas, frames: c.frames, indicators: c.indicators, provider: 'eurostat',
      heading: `${place[0].toUpperCase()}${place.slice(1)} by ${w.the}`,
      lead: `Tap a ${w.the} to see its population, output and jobs. Every figure comes from Eurostat, with its source and date.`,
      listTitle: w.plural,
      kind: () => `${w.kind} ${place}`,
      minLabel: 11,
    };
  }),
];

// ── Guards (break the build) ──
for (const c of COUNTRIES) {
  const codes = new Set(c.regions.map((r) => r.code));
  if (new Set(c.regions.map((r) => r.slug)).size !== c.regions.length) throw new Error(`countries: ${c.name} has two regions with one address`);
  if (c.regions.some((r) => r.slug === 'colour')) throw new Error(`countries: ${c.name} has a region called "colour"`);
  if (c.provider !== 'eurostat') continue;
  for (const r of c.regions) if (!/^[a-z-]+$/.test(r.slug) || !/^M[-\d. lzM]+$/.test(r.d)) throw new Error(`countries: ${c.name}, "${r.name}" has a bad address or outline`);
  for (const i of c.indicators) {
    const at = `countries: ${c.name}, "${i.id}"`;
    if (!i.period || !/^\d{4}-\d{2}-\d{2}$/.test(i.retrieved)) throw new Error(`${at}: no period or retrieval date`);
    if (!allowed(i.source.href) || !allowed(i.file)) throw new Error(`${at}: link outside the allowed domains`);
    if (Object.keys(i.values).length !== codes.size || Object.keys(i.values).some((k) => !codes.has(k))) throw new Error(`${at}: values and regions do not match`);
  }
}

/** Eurostat's flags in words: "p" → "provisional", "du" → "definition differs, low reliability". */
const FLAGS: Record<string, string> = { p: 'provisional', e: 'estimate', b: 'break in the series', d: 'definition differs', u: 'low reliability' };
export const flagText = (i: Indicator, code: string) =>
  [...(i.flags?.[code] ?? '')].map((f) => {
    if (!FLAGS[f]) throw new Error(`countries: unknown Eurostat flag "${f}"`);
    return FLAGS[f];
  }).join(', ');

export const colourableOf = (c: Country) => c.indicators.filter((i) => i.colourable);
export const countryPath = (c: Country) => `/data/${c.id}/`;
export const colourPath = (c: Country, i: Indicator) => `/data/${c.id}/colour/${i.id}/`;
export const regionPath = (c: Country, r: Region) => `/data/${c.id}/${r.slug}/`;
