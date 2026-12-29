#!/usr/bin/env node
// Regional maps of Ireland, France, Germany, the Netherlands and Spain, step 1 of 2: FETCH. The only step that uses the
// network. A fixed script with no dependencies and no AI: it saves the raw official files and a manifest (url, status,
// size, sha256) in scripts/.map-raw/europe/<YYYY-MM-DD>/. It never touches src/. Step 2 is scripts/europe-build.mjs.
//
//   node scripts/europe-fetch.mjs
//
// Sources:
//   - Eurostat (API): population, GDP per inhabitant, employment and unemployment by NUTS region. Reuse, commercial use
//     included, is authorised with the source acknowledged (Eurostat copyright notice).
//   - Natural Earth 1:10m states and provinces: public domain. Used for the outlines instead of Eurostat's own boundary
//     files, which come with separate conditions of use.
// Behind an outbound firewall the first request to each host may wait for approval: the script opens both hosts first.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });
const DIR = new URL(`./.map-raw/europe/${today}/`, import.meta.url);
mkdirSync(DIR, { recursive: true });
const UA = 'stacksolveruk-map/1.0 (+https://www.stacksolveruk.com)';
const API = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson';
const MAX_BYTES = 60 * 1024 * 1024;

// Three periods, so that step 2 can take the latest one that covers every region of a country.
const TABLES = {
  population: 'demo_r_d2jan?sex=T&age=TOTAL&unit=NR',
  'gdp-per-head': 'nama_10r_2gdp?unit=EUR_HAB',
  'employment-rate': 'lfst_r_lfe2emprt?sex=T&age=Y20-64&unit=PC',
  'unemployment-rate': 'lfst_r_lfu3rt?sex=T&age=Y15-74&unit=PC&isced11=TOTAL',
};
const JOBS = [
  ...Object.entries(TABLES).flatMap(([id, q]) => ['nuts1', 'nuts2'].map((l) => [`${id}-${l}.json`, `${API}/${q}&format=JSON&lang=EN&lastTimePeriod=3&geoLevel=${l}`])),
  ['provinces.geojson', NE],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function request(url, tries = 12) {
  for (let i = 1; ; i++) {
    try {
      return await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(180_000) });
    } catch (e) {
      if (i >= tries) throw e;
      console.log(`  … ${new URL(url).hostname}: ${e.cause?.code ?? e.message}, try ${i}`);
      await sleep(10_000);
    }
  }
}
await Promise.allSettled([...new Set(JOBS.map(([, u]) => new URL(u).origin))].map((o) => fetch(o, { method: 'HEAD', signal: AbortSignal.timeout(60_000) })));

const manifest = { fetched: new Date().toISOString(), files: [] };
for (const [name, url] of JOBS) {
  const r = await request(url);
  const buf = Buffer.from(await r.arrayBuffer());
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status} ${buf.toString('utf8', 0, 200)}`);
  if (buf.length > MAX_BYTES) throw new Error(`${name}: more than ${MAX_BYTES} bytes`);
  JSON.parse(buf.toString('utf8')); // an HTML error page is not data
  writeFileSync(new URL(name, DIR), buf);
  manifest.files.push({ name, url, bytes: buf.length, sha256: createHash('sha256').update(buf).digest('hex') });
  console.log(`  ok  ${name}  ${(buf.length / 1024).toFixed(0)} KB`);
}
writeFileSync(new URL('manifest.json', DIR), JSON.stringify(manifest, null, 2));
console.log(`saved in ${DIR.pathname}`);
