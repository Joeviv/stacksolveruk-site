#!/usr/bin/env node
// UK regional data map and home page calendar, step 1 of 2: FETCH. This is the only step that uses the network
// (apart from scripts/rates.mjs, the daily exchange rates).
// A fixed script with no dependencies and no AI. It downloads the raw official files into
// scripts/.map-raw/<YYYY-MM-DD>/ and writes a manifest there (url, status, size, sha256, Last-Modified).
// It never touches src/ and never publishes anything. Step 2 (scripts/map-build.mjs) reads that folder
// OFFLINE and writes src/data/map/*.json; scripts/agenda-build.mjs reads the bank holidays OFFLINE.
//
//   node scripts/map-fetch.mjs
//
// Sources (all open, reusable for commercial purposes):
//   - Nomis (ONS): population, UK Business Counts, Annual Population Survey, ASHE, claimant count.
//     Open Government Licence v3.0.
//   - ONS website: regional GDP (all ITL regions) and the CPI annual rate. Open Government Licence v3.0.
//   - ONS Open Geography Portal: ITL1 boundaries (ultra generalised). OGL v3.0,
//     "Contains OS data © Crown copyright and database right".
//   - GOV.UK: UK bank holidays by nation (bank-holidays.json). Open Government Licence v3.0.
//   - Natural Earth (public domain): country outlines, used ONLY for the small country icons.
//
// Where a URL or a code may change between releases, the script discovers it (dataset page, code list,
// service list) instead of guessing, and keeps a fixed fallback. If nothing answers it WARNS and moves on;
// step 2 decides whether the data is good enough.
//
// Behind an outbound firewall that asks per host, the first request to each host may wait for approval. The script opens all the hosts
// first and retries for a while, so the alerts appear together at the start.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });
const DIR = new URL(`./.map-raw/${today}/`, import.meta.url);
mkdirSync(DIR, { recursive: true });

const UA = 'stacksolveruk-map/1.0 (+https://www.stacksolveruk.com)';
const NOMIS = 'https://www.nomisweb.co.uk/api/v01/dataset';
const ONS = 'https://www.ons.gov.uk';
const ARCGIS = 'https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services';
const NATURAL_EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson';
const HOSTS = ['www.nomisweb.co.uk', 'www.ons.gov.uk', 'services1.arcgis.com', 'raw.githubusercontent.com', 'www.gov.uk'];
const MAX_BYTES = 60 * 1024 * 1024;

const manifest = { fetched: new Date().toISOString(), files: [], warnings: [] };
const warn = (m) => {
  manifest.warnings.push(m);
  console.log(`  · ${m}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function request(url, { tries = 4, pause = 15_000 } = {}) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      return await fetch(url, {
        headers: { 'user-agent': UA, accept: '*/*' },
        redirect: 'follow',
        signal: AbortSignal.timeout(120_000),
      });
    } catch (e) {
      last = e;
      if (i < tries - 1) await sleep(pause);
    }
  }
  throw last;
}

/** Downloads the first candidate that answers with the expected kind of content and saves it as <id>.<ext>. */
async function save(id, candidates, { ext, kind = ext } = {}) {
  for (const url of [candidates].flat().filter(Boolean)) {
    try {
      const r = await request(url);
      if (!r.ok) {
        warn(`${id}: ${url} → HTTP ${r.status}`);
        continue;
      }
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > MAX_BYTES) throw new Error(`more than ${MAX_BYTES} bytes`);
      const type = r.headers.get('content-type') ?? '';
      const head = buf.subarray(0, 200).toString('utf8').trimStart();
      // A 200 that carries an HTML error page is not the file.
      const looksHtml = /^<(!doctype|html)/i.test(head);
      const bad =
        (kind === 'xlsx' && buf.subarray(0, 2).toString('latin1') !== 'PK') ||
        ((kind === 'json' || kind === 'geojson') && !/^[{[]/.test(head)) ||
        (kind === 'csv' && looksHtml) ||
        (kind === 'html' && !looksHtml);
      if (bad) {
        warn(`${id}: ${url} → 200 but the content is not ${kind} (${type}, ${buf.length} B)`);
        continue;
      }
      const file = `${id}.${ext}`;
      writeFileSync(new URL(file, DIR), buf);
      manifest.files.push({
        id,
        file,
        url,
        bytes: buf.length,
        sha256: createHash('sha256').update(buf).digest('hex'),
        lastModified: r.headers.get('last-modified'),
        contentType: type,
      });
      console.log(`  ✓ ${id} ← ${url} (${buf.length} B)`);
      return buf;
    } catch (e) {
      warn(`${id}: ${url} → ${e.message}`);
    }
  }
  warn(`${id}: NO FILE`);
  return null;
}

const parseJson = (buf) => {
  try {
    return buf ? JSON.parse(buf.toString('utf8')) : null;
  } catch {
    return null;
  }
};

// ── Nomis helpers ────────────────────────────────────────────────────────────
/** Walks an SDMX-JSON code list and returns [{ value, name }]. */
function codesFrom(json) {
  const out = [];
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === 'object') {
      if ('value' in o && o.description && typeof o.description.value === 'string') {
        out.push({ value: String(o.value), name: o.description.value.trim() });
        return;
      }
      Object.values(o).forEach(walk);
    }
  };
  walk(json?.structure?.codelists ?? json);
  return out;
}

/**
 * Resolves each dimension to codes using the dataset's own code lists.
 * want: { dim: RegExp | RegExp[] | 'all' } · fallback: { dim: 'codes' } used when the code list does not answer.
 */
async function resolveCodes(ds, want, fallback) {
  const params = {};
  for (const [dim, match] of Object.entries(want)) {
    const buf = await save(`nomis-${ds}-codes-${dim}`, `${NOMIS}/${ds}/${dim}.def.sdmx.json`, { ext: 'json' });
    const codes = codesFrom(parseJson(buf));
    let picked = [];
    if (codes.length) {
      if (match === 'all') picked = codes;
      else {
        for (const re of [match].flat()) picked.push(...codes.filter((c) => re.test(c.name)));
        picked = picked.filter((c, i, a) => a.findIndex((x) => x.value === c.value) === i).slice(0, 30);
      }
    }
    if (picked.length) params[dim] = picked.map((c) => c.value).join(',');
    else {
      warn(`${ds}: no code matched for ${dim}; using the fallback ${fallback[dim]}`);
      params[dim] = fallback[dim];
    }
  }
  return params;
}

/** Saves one Nomis dataset as CSV for the ITL1/region geography and for the four countries. */
async function nomis(id, ds, want, fallback, extra = {}) {
  await save(`nomis-${ds}-def`, `${NOMIS}/${ds}.def.sdmx.json`, { ext: 'json' });
  const params = { date: 'latest', ...(await resolveCodes(ds, want, fallback)), ...extra };
  for (const [geo, type] of [
    ['regions', 'TYPE480'],
    ['countries', 'TYPE499'],
  ]) {
    const q = new URLSearchParams({ geography: type, ...params });
    await save(`${id}-${geo}`, `${NOMIS}/${ds}.data.csv?${q}`, { ext: 'csv' });
  }
}

// ── Run ──────────────────────────────────────────────────────────────────────
console.log(`Fetching into ${DIR.pathname}`);
console.log('Hosts used (an outbound firewall may ask to allow `node` for each):');
HOSTS.forEach((h) => console.log(`  - ${h}`));
await Promise.all(
  HOSTS.map((h) =>
    request(`https://${h}/`, { tries: 10, pause: 12_000 }).then(
      (r) => console.log(`  open: ${h} (HTTP ${r.status})`),
      (e) => warn(`host ${h} did not open: ${e.message}`),
    ),
  ),
);

// 1. Boundaries: ITL1 (the 12 nations and regions), ONS Open Geography Portal.
{
  const list = parseJson(await save('ogp-services', `${ARCGIS}?f=json`, { ext: 'json' }));
  const score = (name) => {
    const year = Number(name.match(/(20\d\d)/)?.[1] ?? 0);
    const level = name.match(/_(BUC|BGC|BSC|BFC|BFE)/i)?.[1]?.toUpperCase();
    const pref = { BUC: 4, BGC: 3, BSC: 2, BFC: 1, BFE: 0 }[level] ?? -1;
    const ver = Number(name.match(/_V(\d+)/i)?.[1] ?? 0);
    return year * 100 + pref * 10 + ver;
  };
  const found = (list?.services ?? [])
    .filter((s) => s.type === 'FeatureServer' && /International_Territorial_Level_1_.*_UK_(BUC|BGC)/i.test(s.name))
    .sort((a, b) => score(b.name) - score(a.name));
  const names = [
    ...found.map((s) => s.name),
    'International_Territorial_Level_1_January_2025_UK_BUC_V2',
    'International_Territorial_Level_1_January_2025_UK_BUC',
    'International_Territorial_Level_1_January_2021_UK_BUC_V2',
    'International_Territorial_Level_1_January_2021_UK_BUC_2022',
  ].filter((n, i, a) => a.indexOf(n) === i);
  console.log(`  ITL1 candidates: ${names.slice(0, 4).join(' | ')}`);
  let ok = false;
  for (const name of names.slice(0, 6)) {
    const base = `${ARCGIS}/${name}/FeatureServer/0`;
    const geo = await save('itl1-boundaries', `${base}/query?where=1%3D1&outFields=*&outSR=4326&f=geojson`, { ext: 'geojson' });
    const g = parseJson(geo);
    if (g?.features?.length === 12) {
      await save('itl1-layer', `${base}?f=json`, { ext: 'json' });
      writeFileSync(new URL('itl1-service.txt', DIR), `${name}\n`);
      ok = true;
      break;
    }
    warn(`itl1: ${name} gave ${g?.features?.length ?? 0} features (expected 12)`);
  }
  if (!ok) warn('itl1: NO BOUNDARIES');
}

// 2. Country outlines for the icons (Natural Earth, public domain).
await save('natural-earth-countries', NATURAL_EARTH, { ext: 'geojson' });

// 3. Nomis datasets.
// Population estimates, local authority based, by single year of age (mid-year estimates).
await nomis('population', 'NM_2002_1', { gender: /^total$/i, c_age: /^all ages$/i }, { gender: '0', c_age: '200' }, { measures: '20100' });
// UK Business Counts: enterprises by industry and employment size band.
await nomis(
  'enterprises',
  'NM_142_1',
  { industry: [/^total$/i], employment_sizeband: 'all', legal_status: [/^total$/i] },
  { industry: '37748736', employment_sizeband: '0', legal_status: '0' },
  { measures: '20100' },
);
// Annual Population Survey: employment, unemployment and inactivity rates.
await nomis(
  'aps',
  'NM_17_5',
  {
    variable: [
      /^employment rate - aged 16-64$/i,
      /^unemployment rate - aged 16\+$/i,
      /^unemployment rate - aged 16-64$/i,
      /^% (of )?(those )?aged 16-64 who are economically inactive$/i,
      /^economic inactivity rate - aged 16-64$/i,
    ],
  },
  { variable: '45,83,84,111' },
  { measures: '20599' },
);
// ASHE, workplace analysis: median gross pay of full-time workers.
await nomis(
  'ashe',
  'NM_30_1',
  { sex: [/^full time workers$/i, /^total$/i], item: [/^median$/i], pay: [/^weekly pay - gross$/i, /^annual pay - gross$/i] },
  { sex: '8', item: '2', pay: '1,7' },
  { measures: '20100' },
);
// Claimant count (monthly).
await nomis('claimants', 'NM_162_1', { gender: /^total$/i, age: /^all categories/i, measure: 'all' }, { gender: '0', age: '0', measure: '1,2' }, { measures: '20100' });

// 4. ONS: regional GDP (all ITL regions). The file name changes with each release, so it is read from the dataset page.
{
  const pages = [
    `${ONS}/economy/grossdomesticproductgdp/datasets/regionalgrossdomesticproductallnutslevelregions`,
    `${ONS}/economy/grossdomesticproductgdp/datasets/regionalgrossdomesticproductallitlregions`,
  ];
  const html = await save('ons-gdp-page', pages, { ext: 'html' });
  const links = html
    ? [...html.toString('utf8').matchAll(/href="([^"]*\/file\?uri=[^"]+\.xlsx)"/gi)].map((m) => m[1].replace(/&amp;/g, '&'))
    : [];
  if (!links.length) warn('ons-gdp: no .xlsx link on the dataset page');
  await save('ons-gdp', links.slice(0, 2).map((h) => (h.startsWith('http') ? h : `${ONS}${h}`)), { ext: 'xlsx' });
}

// 5. ONS: CPI annual rate, all items (series D7G7, dataset MM23). UK-wide; there is no official regional CPI.
await save('ons-cpi', [`${ONS}/economy/inflationandpriceindices/timeseries/d7g7/mm23/data`], { ext: 'json' });
await save('ons-cpi-page', [`${ONS}/economy/inflationandpriceindices/timeseries/d7g7/mm23`], { ext: 'html' });

// 6. GOV.UK: bank holidays for England and Wales, Scotland and Northern Ireland.
await save('bank-holidays', ['https://www.gov.uk/bank-holidays.json'], { ext: 'json' });

writeFileSync(new URL('manifest.json', DIR), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${manifest.files.length} files · ${manifest.warnings.length} warnings → manifest.json`);
