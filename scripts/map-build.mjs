#!/usr/bin/env node
// UK regional data map, step 2 of 2: BUILD. Reads the latest scripts/.map-raw/<date>/ folder OFFLINE and writes
//   src/data/map/regions.json     the 12 ITL1 nations and regions as SVG paths, with label positions
//   src/data/map/indicators.json  the indicators by region, each with period, source, file and licence
//   src/data/map/icons.json       small country outlines for the Europe row (Natural Earth, public domain)
// A fixed script with no dependencies and no AI. It stops (non-zero exit) if a region is missing or a value looks wrong.
//   node scripts/map-build.mjs
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { readXlsx } from './map/xlsx.mjs';
import { simplify, visualCentre } from './map/geo.mjs';

const RAW = new URL('./.map-raw/', import.meta.url);
const latest = readdirSync(RAW).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().at(-1);
if (!latest) throw new Error('no raw folder: run scripts/map-fetch.mjs first');
const DIR = new URL(`${latest}/`, RAW);
const path = (f) => new URL(f, DIR).pathname;
const text = (f) => readFileSync(path(f), 'utf8');
const manifest = JSON.parse(text('manifest.json'));
const retrieved = manifest.fetched.slice(0, 10);
const fileUrl = (id) => manifest.files.find((f) => f.id === id)?.url ?? null;

// ── Regions ─────────────────────────────────────────────────────────────────
// ITL1 code → GSS code used by Nomis, and the name shown on the site.
const REGIONS = [
  ['TLC', 'E12000001', 'North East'],
  ['TLD', 'E12000002', 'North West'],
  ['TLE', 'E12000003', 'Yorkshire and The Humber'],
  ['TLF', 'E12000004', 'East Midlands'],
  ['TLG', 'E12000005', 'West Midlands'],
  ['TLH', 'E12000006', 'East of England'],
  ['TLI', 'E12000007', 'London'],
  ['TLJ', 'E12000008', 'South East'],
  ['TLK', 'E12000009', 'South West'],
  ['TLL', 'W92000004', 'Wales'],
  ['TLM', 'S92000003', 'Scotland'],
  ['TLN', 'N92000002', 'Northern Ireland'],
].map(([code, gss, name]) => ({ code, gss, name, slug: name.toLowerCase().replace(/[^a-z]+/g, '-') }));
const byGss = new Map(REGIONS.map((r) => [r.gss, r]));

const geo = JSON.parse(text('itl1-boundaries.geojson'));
if (geo.features?.length !== 12) throw new Error(`boundaries: ${geo.features?.length} features (expected 12)`);
const codeKey = Object.keys(geo.features[0].properties).find((k) => /^ITL1\d*CD$/i.test(k));
const nameKey = Object.keys(geo.features[0].properties).find((k) => /^ITL1\d*NM$/i.test(k));
for (const f of geo.features) {
  const r = REGIONS.find((x) => x.code === f.properties[codeKey]);
  if (!r) throw new Error(`boundaries: unknown code ${f.properties[codeKey]}`);
  const official = String(f.properties[nameKey]).replace(/ \(England\)$/, '');
  if (official !== r.name && !(r.code === 'TLH' && official === 'East')) throw new Error(`boundaries: ${r.code} is "${official}", expected "${r.name}"`);
}

// Projection: equirectangular scaled by cos(54.5°), good enough at this size; y grows downwards.
const K = Math.cos((54.5 * Math.PI) / 180);
let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
const walk = (c, fn) => (typeof c[0] === 'number' ? fn(c) : c.forEach((x) => walk(x, fn)));
for (const f of geo.features)
  walk(f.geometry.coordinates, ([lon, lat]) => {
    minX = Math.min(minX, lon * K);
    maxX = Math.max(maxX, lon * K);
    minY = Math.min(minY, -lat);
    maxY = Math.max(maxY, -lat);
  });
const W = 520;
const PAD = 8;
const scale = (W - 2 * PAD) / (maxX - minX);
const H = Math.round((maxY - minY) * scale + 2 * PAD);
const project = ([lon, lat]) => [PAD + (lon * K - minX) * scale, PAD + (-lat - minY) * scale];

const feats = REGIONS.map((r) => ({ code: r.code, geometry: geo.features.find((f) => f.properties[codeKey] === r.code).geometry }));
const paths = simplify(feats, { project, eps: 0.6, minArea: 4, decimals: 1 });
const iconPaths = simplify(feats, { project, eps: 3, minArea: 60, decimals: 0 });
const regions = REGIONS.map((r, i) => {
  const c = visualCentre(feats[i].geometry, project);
  return { code: r.code, gss: r.gss, name: r.name, slug: r.slug, d: paths[i], label: { x: c.x, y: c.y, radius: c.radius } };
});
const layer = JSON.parse(text('itl1-layer.json'));
const service = text('itl1-service.txt').trim();

// ── Indicators ──────────────────────────────────────────────────────────────
function csv(file) {
  const rows = [];
  for (const line of text(file).split(/\r?\n/)) {
    if (!line.trim()) continue;
    const out = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') q = false;
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') {
        out.push(cur);
        cur = '';
      } else cur += ch;
    }
    out.push(cur);
    rows.push(out);
  }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const nomisDef = (ds) => {
  const kf = JSON.parse(text(`nomis-${ds}-def.json`)).structure.keyfamilies.keyfamily[0];
  const ann = Object.fromEntries(kf.annotations.annotation.map((a) => [a.annotationtitle, a.annotationtext]));
  return { name: kf.name.value, updated: String(ann.LastUpdated ?? '').slice(0, 10) || null };
};
/** Values by ITL code from a Nomis CSV, keeping the rows that pass `keep`. One value per region or it stops. */
function fromNomis(file, keep) {
  const rows = csv(file).filter(keep);
  const values = {};
  let period = null;
  for (const r of rows) {
    const reg = byGss.get(r.GEOGRAPHY_CODE);
    if (!reg) continue;
    if (reg.code in values) throw new Error(`${file}: two values for ${reg.name}`);
    if (r.OBS_VALUE === '' || r.OBS_STATUS !== 'A') continue;
    values[reg.code] = Number(r.OBS_VALUE);
    if (period && period !== r.DATE_NAME) throw new Error(`${file}: mixed periods ${period} / ${r.DATE_NAME}`);
    period = r.DATE_NAME;
  }
  return { values, period };
}

const NOMIS_HOME = 'https://www.nomisweb.co.uk/';
const OGL = 'ogl-3.0';
const indicators = [];
function add(ind, { min, max, need = 12 }) {
  const n = Object.keys(ind.values).length;
  if (n < need) throw new Error(`${ind.id}: ${n} regions with a value (need ${need})`);
  for (const [k, v] of Object.entries(ind.values)) if (!(v >= min && v <= max)) throw new Error(`${ind.id}: ${k} = ${v} outside ${min}..${max}`);
  indicators.push({ retrieved, licence: OGL, colourable: true, ...ind });
}
const nomisSource = (ds, label) => ({ text: `Nomis (ONS): ${label}`, href: NOMIS_HOME, dataset: ds });

{
  const d = nomisDef('NM_2002_1');
  const { values, period } = fromNomis('population-regions.csv', (r) => r.GENDER_NAME === 'Total' && r.C_AGE_NAME === 'All Ages' && r.C_AGE === '200');
  add(
    { id: 'population', name: 'Population', short: 'Population', description: 'Usual residents, mid-year estimate.', unit: 'people', decimals: 0, frequency: 'annual',
      period: `Mid-${period}`, published: d.updated, source: nomisSource('NM_2002_1', d.name), file: fileUrl('population-regions'), values },
    { min: 1e6, max: 2e7 },
  );
}
{
  const d = nomisDef('NM_142_1');
  const base = (r) => r.INDUSTRY_NAME === 'Total' && r.LEGAL_STATUS_NAME === 'Total';
  const total = fromNomis('enterprises-regions.csv', (r) => base(r) && r.EMPLOYMENT_SIZEBAND_NAME === 'Total');
  add(
    { id: 'enterprises', name: 'Active enterprises', short: 'Enterprises', description: 'VAT or PAYE registered enterprises (UK Business Counts).', unit: 'enterprises', decimals: 0, frequency: 'annual',
      period: `${total.period} (March snapshot)`, published: d.updated, source: nomisSource('NM_142_1', d.name), file: fileUrl('enterprises-regions'), values: total.values },
    { min: 3e4, max: 1.5e6 },
  );
  const micro = fromNomis('enterprises-regions.csv', (r) => base(r) && /^Micro/i.test(r.EMPLOYMENT_SIZEBAND_NAME));
  const share = Object.fromEntries(Object.entries(micro.values).map(([k, v]) => [k, Math.round((1000 * v) / total.values[k]) / 10]));
  add(
    { id: 'micro-share', name: 'Share of micro enterprises', short: 'Micro (0 to 9)', description: 'Enterprises with 0 to 9 employees, as a share of all active enterprises. Calculated from UK Business Counts.', unit: 'percent', decimals: 1, frequency: 'annual',
      period: `${total.period} (March snapshot)`, published: d.updated, source: nomisSource('NM_142_1', d.name), file: fileUrl('enterprises-regions'), values: share, derived: true },
    { min: 70, max: 99 },
  );
}
{
  const d = nomisDef('NM_17_5');
  const emp = fromNomis('aps-regions.csv', (r) => r.VARIABLE_NAME === 'Employment rate - aged 16-64');
  add(
    { id: 'employment-rate', name: 'Employment rate (16 to 64)', short: 'Employment', description: 'People aged 16 to 64 in work, Annual Population Survey.', unit: 'percent', decimals: 1, frequency: 'quarterly',
      period: emp.period, published: d.updated, source: nomisSource('NM_17_5', 'Annual Population Survey'), file: fileUrl('aps-regions'), values: emp.values },
    { min: 55, max: 90 },
  );
  const un = fromNomis('aps-regions.csv', (r) => r.VARIABLE_NAME === 'Unemployment rate - aged 16+');
  add(
    { id: 'unemployment-rate', name: 'Unemployment rate (16+)', short: 'Unemployment', description: 'Unemployed people as a share of the economically active, Annual Population Survey.', unit: 'percent', decimals: 1, frequency: 'quarterly',
      period: un.period, published: d.updated, source: nomisSource('NM_17_5', 'Annual Population Survey'), file: fileUrl('aps-regions'), values: un.values },
    { min: 1, max: 15 },
  );
}
{
  const d = nomisDef('NM_30_1');
  const pay = fromNomis('ashe-regions.csv', (r) => r.SEX_NAME === 'Full Time Workers' && r.PAY_NAME === 'Weekly pay - gross' && r.ITEM_NAME === 'Median');
  add(
    { id: 'median-pay', name: 'Median weekly pay, full time', short: 'Weekly pay', description: 'Median gross weekly pay of full-time employees living in the region (ASHE, resident analysis).', unit: 'pounds', decimals: 0, frequency: 'annual',
      period: `${pay.period} (provisional)`, source: nomisSource('NM_30_1', 'Annual Survey of Hours and Earnings'), file: fileUrl('ashe-regions'), values: pay.values },
    { min: 400, max: 1500 },
  );
}
{
  const d = nomisDef('NM_162_1');
  const cc = fromNomis('claimants-regions.csv', (r) => r.GENDER_NAME === 'Total' && /^All categories/.test(r.AGE_NAME) && r.MEASURE_NAME === 'Claimants as a proportion of residents aged 16-64');
  add(
    { id: 'claimant-rate', name: 'Claimant count rate', short: 'Claimants', description: 'People claiming unemployment-related benefits, as a share of residents aged 16 to 64.', unit: 'percent', decimals: 1, frequency: 'monthly',
      period: cc.period, published: d.updated, source: nomisSource('NM_162_1', d.name), file: fileUrl('claimants-regions'), values: cc.values },
    { min: 0.5, max: 12 },
  );
}
{
  const x = readXlsx(path('ons-gdp.xlsx'));
  const table = (re) => {
    const name = x.sheets.find((s) => re.test(String(x.sheet(s)[0]?.[0] ?? '')));
    if (!name) throw new Error(`gdp: no table matching ${re}`);
    const rows = x.sheet(name);
    const head = rows.findIndex((r) => r?.[1] === 'ITL code');
    const years = rows[head].slice(3).map(String);
    const last = years.length - 1;
    const values = {};
    for (const r of rows.slice(head + 1)) {
      const reg = REGIONS.find((g) => g.code === r?.[1]);
      if (reg && r[0] === 'ITL1') values[reg.code] = Number(r[3 + last]);
    }
    return { values, year: years[last] };
  };
  const notice = x.sheet('Notice').flat().join(' ');
  const pageHtml = text('ons-gdp-page.html').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const rel = (pageHtml.match(/Release date:\s*(\d{1,2} \w+ 20\d\d)/) ?? notice.match(/(\d{1,2} \w+ 20\d\d) release/))?.[1];
  const published = rel ? new Date(`${rel} 12:00 UTC`).toISOString().slice(0, 10) : null;
  const src = { text: 'ONS: Regional gross domestic product, all ITL regions', href: fileUrl('ons-gdp-page') };
  const gdp = table(/^Table \d+: Gross domestic product \(GDP\) at current market prices, pounds million/);
  add(
    { id: 'gdp', name: 'GDP, current prices', short: 'GDP', description: 'Gross domestic product at current market prices, in pounds.', unit: 'pounds-m', decimals: 0, frequency: 'annual',
      period: gdp.year, published, source: src, file: fileUrl('ons-gdp'), values: gdp.values },
    { min: 3e4, max: 8e5 },
  );
  const head = table(/^Table \d+: Gross domestic product \(GDP\) per head at current market prices, pounds/);
  add(
    { id: 'gdp-per-head', name: 'GDP per head', short: 'GDP per head', description: 'Gross domestic product per resident at current market prices.', unit: 'pounds', decimals: 0, frequency: 'annual',
      period: head.year, published, source: src, file: fileUrl('ons-gdp'), values: head.values },
    { min: 15000, max: 120000 },
  );
}
// UK-wide context: CPI annual rate (no official regional CPI exists).
const cpiJson = JSON.parse(text('ons-cpi.json'));
const lastMonth = cpiJson.months.at(-1);
const cpi = {
  id: 'cpi',
  name: 'Inflation (CPI, 12-month rate)',
  value: Number(lastMonth.value),
  period: `${lastMonth.month} ${lastMonth.year}`,
  published: String(lastMonth.updateDate ?? cpiJson.description.releaseDate).slice(0, 10),
  next: cpiJson.description.nextRelease ?? null,
  retrieved,
  frequency: 'monthly',
  note: 'UK-wide figure: the ONS does not publish an official CPI by region.',
  source: { text: 'ONS: CPI annual rate, all items (D7G7)', href: fileUrl('ons-cpi-page') },
  file: fileUrl('ons-cpi'),
  licence: OGL,
};
if (!(cpi.value > -5 && cpi.value < 25)) throw new Error(`cpi out of range: ${cpi.value}`);

// ── Country icons (Natural Earth, public domain) ────────────────────────────
const ne = JSON.parse(text('natural-earth-countries.geojson'));
const ICONS = {
  UK: { a3: 'GBR', box: [-9, 49.8, 2, 61] },
  IE: { a3: 'IRL', box: [-11, 51, -5.5, 55.5] },
  FR: { a3: 'FRA', box: [-5.5, 41, 10, 51.5] },
  DE: { a3: 'DEU', box: [5.5, 47, 15.5, 55.2] },
  NL: { a3: 'NLD', box: [3, 50.7, 7.3, 53.7] },
  ES: { a3: 'ESP', box: [-10, 35.8, 4.5, 44] },
};
const icons = {};
for (const [id, { a3, box }] of Object.entries(ICONS)) {
  const f = ne.features.find((x) => x.properties.ADM0_A3 === a3);
  if (!f) throw new Error(`icons: ${a3} not in Natural Earth`);
  const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).filter((p) =>
    p[0].some(([lon, lat]) => lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3]),
  );
  const k = Math.cos((((box[1] + box[3]) / 2) * Math.PI) / 180);
  const s = 40 / Math.max((box[2] - box[0]) * k, box[3] - box[1]);
  const proj = ([lon, lat]) => [(lon - box[0]) * k * s + 2, (box[3] - lat) * s + 2];
  const [d] = simplify([{ code: id, geometry: { type: 'MultiPolygon', coordinates: polys } }], { project: proj, eps: 0.35, minArea: 1.5, decimals: 1 });
  icons[id] = { w: Math.ceil((box[2] - box[0]) * k * s + 4), h: Math.ceil((box[3] - box[1]) * s + 4), d };
}

// ── Write ───────────────────────────────────────────────────────────────────
const OUT = new URL('../src/data/map/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const write = (f, o) => writeFileSync(new URL(f, OUT), `${JSON.stringify(o, null, 1)}\n`);
write('regions.json', {
  generated: retrieved,
  canvas: { w: W, h: H },
  boundaries: {
    name: layer.name ?? service,
    service: `https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/${service}/FeatureServer`,
    portal: 'https://geoportal.statistics.gov.uk/',
    copyright: layer.copyrightText ?? null,
  },
  icon: { w: W, h: H, d: iconPaths.join('') },
  regions,
});
write('indicators.json', { generated: retrieved, raw: `scripts/.map-raw/${latest}/`, indicators, uk: { cpi } });
write('icons.json', { generated: retrieved, source: 'Natural Earth 1:50m admin 0 countries (public domain)', icons });
console.log(`map: ${regions.length} regions, ${indicators.length} indicators + CPI ${cpi.value}% (${cpi.period}), ${Object.keys(icons).length} icons, canvas ${W}×${H}`);
for (const i of indicators) console.log(`  ${i.id}: ${i.period} · published ${i.published ?? '—'} · London ${i.values.TLI}`);
