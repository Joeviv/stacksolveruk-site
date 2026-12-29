// UK by nation and region (ITL1) with official data. scripts/map-build.mjs writes src/data/map/*.json from the raw files
// that scripts/map-fetch.mjs downloads; here they are only read and GUARDED: a figure without a source, period or
// retrieval date, or a link outside MAP_DOMAINS, breaks the build. Join key: the ITL1 code (TLC … TLN).
import regionsJson from './map/regions.json';
import indicatorsJson from './map/indicators.json';
import iconsJson from './map/icons.json';

type Day = string;

export interface Region {
  code: string; // ITL1 code
  gss?: string; // GSS code (Nomis), UK only
  name: string;
  slug: string;
  d: string; // SVG path on the map canvas
  label: { x: number; y: number; radius: number };
  note?: string; // when the map does not show it where or as it is
}

export interface Indicator {
  id: string;
  name: string;
  short: string;
  description: string;
  unit: 'people' | 'enterprises' | 'percent' | 'pounds' | 'pounds-m' | 'euros';
  decimals: number;
  frequency: 'monthly' | 'quarterly' | 'annual';
  period: string;
  published?: Day | null;
  retrieved: Day;
  source: { text: string; href: string; dataset?: string };
  file: string;
  licence: 'ogl-3.0' | 'eurostat';
  colourable: boolean;
  derived?: boolean;
  values: Record<string, number>;
  flags?: Record<string, string>; // Eurostat's notes on a value (countries.ts puts them in words)
}

export const MAP = regionsJson as {
  generated: Day;
  canvas: { w: number; h: number };
  boundaries: { name: string; service: string; portal: string; copyright: string | null };
  icon: { w: number; h: number; d: string };
  regions: Region[];
};
export const INDICATORS = (indicatorsJson as unknown as { indicators: Indicator[] }).indicators;
export const CPI = (indicatorsJson as unknown as {
  uk: { cpi: { name: string; value: number; period: string; published: Day; next: string | null; note: string; source: { text: string; href: string }; file: string } };
}).uk.cpi;
export const DATA_GENERATED = (indicatorsJson as { generated: Day }).generated;
export const ICONS = (iconsJson as { icons: Record<string, { w: number; h: number; d: string }> }).icons;

/** The only domains a map figure or link may come from (adding one is a decision, not an accident). */
export const MAP_DOMAINS = ['nomisweb.co.uk', 'ons.gov.uk', 'statistics.gov.uk', 'arcgis.com', 'nationalarchives.gov.uk', 'naturalearthdata.com'];
const allowed = (href: string) => {
  try {
    const u = new URL(href);
    return u.protocol === 'https:' && !u.username && !u.password && MAP_DOMAINS.some((d) => u.hostname === d || u.hostname.endsWith(`.${d}`));
  } catch {
    return false;
  }
};
const isDay = (f: unknown) => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);

// ── Guards (break the build) ──
{
  if (MAP.regions.length !== 12) throw new Error(`map: ${MAP.regions.length} regions (must be the 12 ITL1 nations and regions)`);
  const codes = new Set(MAP.regions.map((r) => r.code));
  for (const r of MAP.regions) {
    if (!/^TL[C-N]$/.test(r.code)) throw new Error(`map: bad ITL1 code "${r.code}"`);
    if (!/^[a-z-]+$/.test(r.slug)) throw new Error(`map: bad slug "${r.slug}"`);
    if (!/^M[-\d. lzM]+$/.test(r.d)) throw new Error(`map: "${r.name}" has no path or an odd one`);
  }
  for (const href of [MAP.boundaries.service, MAP.boundaries.portal]) if (!allowed(href)) throw new Error(`map: boundary link outside the allowed domains (${href})`);
  for (const i of INDICATORS) {
    const at = `map: indicator "${i.id}"`;
    if (!i.period || !isDay(i.retrieved)) throw new Error(`${at}: no period or retrieval date`);
    if (i.published && !isDay(i.published)) throw new Error(`${at}: bad publication date`);
    if (!allowed(i.source.href) || !allowed(i.file)) throw new Error(`${at}: link outside the allowed domains`);
    if (i.licence !== 'ogl-3.0') throw new Error(`${at}: unknown licence`);
    for (const k of Object.keys(i.values)) if (!codes.has(k)) throw new Error(`${at}: value for unknown region ${k}`);
  }
  if (!allowed(CPI.source.href) || !allowed(CPI.file)) throw new Error('map: CPI link outside the allowed domains');
}


const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Jul 2025-Jun 2026" → "July 2025 to June 2026"; other periods unchanged. */
export const periodText = (p: string) =>
  p.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})-(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/, (_, a, y1, b, y2) => `${MONTHS[SHORT.indexOf(a)]} ${y1} to ${MONTHS[SHORT.indexOf(b)]} ${y2}`);
export const dayText = (d?: string | null) => {
  if (!d) return '';
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
};

const n0 = (v: number, dec = 0) => v.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
export function format(i: Indicator, v: number | undefined): string {
  if (v === undefined || Number.isNaN(v)) return 'no data';
  switch (i.unit) {
    case 'percent':
      return `${n0(v, i.decimals)}%`;
    case 'pounds':
      return `£${n0(v, i.decimals)}`;
    case 'euros':
      return `€${n0(v, i.decimals)}`;
    case 'pounds-m':
      return v >= 1000 ? `£${n0(v / 1000, 1)}bn` : `£${n0(v)}m`;
    default:
      return n0(v, i.decimals);
  }
}
/** Short form for labels on the map. */
export function formatShort(i: Indicator, v: number): string {
  if (i.unit === 'people' || i.unit === 'enterprises') return v >= 1e6 ? `${n0(v / 1e6, 1)}m` : `${n0(v / 1000, 0)}k`;
  if (i.unit === 'pounds' && v >= 10000) return `£${n0(v / 1000, 1)}k`;
  if (i.unit === 'euros' && v >= 10000) return `€${n0(v / 1000, 1)}k`;
  if (i.unit === 'pounds-m') return `£${n0(v / 1000, 0)}bn`;
  return format(i, v);
}

/** Five classes by rank (with 12 regions, quantiles are clearer than equal steps). */
export function classOf(i: Indicator, code: string): string {
  const v = i.values[code];
  if (v === undefined) return 'q0';
  const sorted = Object.values(i.values).sort((a, b) => a - b);
  const rank = sorted.indexOf(v) / Math.max(1, sorted.length - 1);
  return `q${Math.min(5, 1 + Math.floor(rank * 5))}`;
}
export function breaks(i: Indicator): number[] {
  const sorted = Object.values(i.values).sort((a, b) => a - b);
  return [0, 1, 2, 3, 4, 5].map((k) => sorted[Math.min(sorted.length - 1, Math.round((k / 5) * (sorted.length - 1)))]);
}
