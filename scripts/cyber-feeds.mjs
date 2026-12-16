#!/usr/bin/env node
// Cyber indicators for the small boxes under the home page calendar. A fixed script with no dependencies and no AI.
//   1. CVEs published by the US National Vulnerability Database (NVD) this year to date, against the same dates last year.
//   2. Vulnerabilities added to CISA's Known Exploited Vulnerabilities (KEV) catalogue this year, against the same dates
//      last year, and the catalogue size.
// Both are public US Government data. Writes src/data/cyber-feeds.json; stops if anything looks wrong.
//   node scripts/cyber-feeds.mjs [--dry]
// It needs the network: run it together with scripts/rates.mjs. Without an API key the NVD allows about
// 5 requests in 30 seconds, so the script waits between requests.
import { writeFileSync } from 'node:fs';

const FILE = new URL('../src/data/cyber-feeds.json', import.meta.url);
const dry = process.argv.includes('--dry');
const UA = 'stacksolveruk-cyber-feeds/1.0 (+https://www.stacksolveruk.com)';
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function json(url, tries = 6) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': UA }, signal: AbortSignal.timeout(90_000) });
      if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(12_000);
    }
  }
}

const today = new Date().toISOString().slice(0, 10);
const year = Number(today.slice(0, 4));
const mmdd = today.slice(5);

// NVD: the publication-date window is limited to 120 days, so the year is counted in slices.
async function nvdCount(y) {
  const end = Date.parse(`${y}-${mmdd}T23:59:59.999Z`);
  let from = Date.parse(`${y}-01-01T00:00:00.000Z`);
  let total = 0;
  while (from <= end) {
    const to = Math.min(end, from + 119 * 86_400_000 - 1);
    const q = new URLSearchParams({
      pubStartDate: new Date(from).toISOString().replace('Z', ''), // the NVD's documented format, read as UTC
      pubEndDate: new Date(to).toISOString().replace('Z', ''),
      resultsPerPage: '1',
    });
    const d = await json(`https://services.nvd.nist.gov/rest/json/cves/2.0?${q}`);
    if (typeof d.totalResults !== 'number') throw new Error('NVD: no totalResults');
    total += d.totalResults;
    from = to + 1;
    await sleep(7_000);
  }
  return total;
}
const cveNow = await nvdCount(year);
const cvePrev = await nvdCount(year - 1);

// CISA KEV catalogue (JSON feed).
const kev = await json('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json');
const vulns = kev.vulnerabilities ?? [];
const addedBetween = (from, to) => vulns.filter((v) => v.dateAdded >= from && v.dateAdded <= to).length;
const kevNow = addedBetween(`${year}-01-01`, today);
const kevPrev = addedBetween(`${year - 1}-01-01`, `${year - 1}-${mmdd}`);

// Brakes.
if (!(cveNow > 5000 && cveNow < 200_000 && cvePrev > 5000 && cvePrev < 200_000)) throw new Error(`NVD counts out of range: ${cveNow} / ${cvePrev}`);
if (!(vulns.length > 800 && vulns.length === Number(kev.count ?? vulns.length))) throw new Error(`KEV size looks wrong: ${vulns.length} / ${kev.count}`);
if (!(kevNow >= 0 && kevNow < 2000)) throw new Error(`KEV added out of range: ${kevNow}`);

const change = (a, b) => Math.round(((a - b) / b) * 1000) / 10;
const out = {
  updated: today,
  items: [
    {
      id: 'cve-ytd',
      value: cveNow,
      previous: cvePrev,
      change: change(cveNow, cvePrev),
      label: 'CVEs published this year, against the same dates last year',
      period: `1 January to ${today} (${year} vs ${year - 1})`,
      source: { text: 'NIST National Vulnerability Database', href: 'https://nvd.nist.gov/vuln/search' },
    },
    {
      id: 'kev-ytd',
      value: kevNow,
      previous: kevPrev,
      change: kevPrev ? change(kevNow, kevPrev) : null,
      total: vulns.length,
      label: 'vulnerabilities confirmed as exploited in attacks, added this year',
      period: `1 January to ${today}; catalogue version ${kev.catalogVersion ?? 'n/a'} (${String(kev.dateReleased ?? '').slice(0, 10)})`,
      source: { text: 'CISA Known Exploited Vulnerabilities catalogue', href: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' },
    },
  ],
};
const text = `${JSON.stringify(out, null, 2)}\n`;
if (dry) console.log(text);
else writeFileSync(FILE, text);
console.log(`cyber feeds: CVE ${cveNow} vs ${cvePrev} (${out.items[0].change}%) · KEV added ${kevNow} vs ${kevPrev}, catalogue ${vulns.length}${dry ? ' · dry run' : ''}`);
