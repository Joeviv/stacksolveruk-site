#!/usr/bin/env node
// Weekly weather estimate for the calendar: daily low and high, rain or snow, for the nine calendar cities.
// Source: MET Norway Locationforecast 2.0 (api.met.no), licensed NLOD 2.0 and CC BY 4.0, free for commercial use with
// credit ("Data from MET Norway"). We change the data: hourly and six-hourly values become one summary per UK day,
// and the site says so.  Usage:  node scripts/weather.mjs [--dry]
//
// It runs inside every Amplify build (amplify.yml), and a schedule starts a build every Sunday morning, so the
// forecast covers Sunday to Sunday. If MET Norway cannot be reached, it leaves the previous file alone and exits 0:
// the calendar hides a forecast older than two days, so a failed fetch never shows stale weather and never stops a
// deploy. MET Norway's terms: identify the site in the User-Agent, keep well under 20 requests a second, at most four
// decimals in coordinates, and do not repeat a request before it expires (one build a week is far below that).
import { writeFileSync } from 'node:fs';

const FILE = new URL('../src/data/weather.json', import.meta.url);
const dry = process.argv.includes('--dry');
const UA = 'stacksolveruk-calendar/1.0 https://www.stacksolveruk.com';
const API = 'https://api.met.no/weatherapi/locationforecast/2.0/compact';

// City centres, four decimals at most.
const CITIES = {
  london: [51.5074, -0.1278],
  manchester: [53.4808, -2.2426],
  birmingham: [52.4862, -1.8904],
  edinburgh: [55.9533, -3.1883],
  glasgow: [55.8642, -4.2518],
  leeds: [53.8008, -1.5491],
  bristol: [51.4545, -2.5879],
  cardiff: [51.4816, -3.1791],
  belfast: [54.5973, -5.9301],
};

const ukDay = (iso) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });
const ukHour = (iso) => Number(new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', hour12: false }));
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function forecast([lat, lon]) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(`${API}?lat=${lat}&lon=${lon}`, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i >= 3) throw e;
      await sleep(5_000 + Math.random() * 3_000);
    }
  }
}

/** One summary per UK day: low, high, precipitation in mm, and a sky word (clear, partly, cloudy, rain, snow). */
function daily(series) {
  const days = new Map();
  for (const t of series) {
    const day = ukDay(t.time);
    const d = days.get(day) ?? { temps: [], mm: 0, snowy: false, midday: null, middayGap: 99 };
    d.temps.push(t.data.instant.details.air_temperature);
    // Hourly steps carry next_1_hours, six-hourly steps only next_6_hours: count each hour once.
    const p = t.data.next_1_hours ?? t.data.next_6_hours;
    if (p) {
      d.mm += p.details?.precipitation_amount ?? 0;
      if (/snow|sleet/.test(p.summary?.symbol_code ?? '')) d.snowy = true;
      const gap = Math.abs(ukHour(t.time) - 12);
      const sym = (t.data.next_6_hours ?? p).summary?.symbol_code;
      if (sym && gap < d.middayGap) Object.assign(d, { midday: sym, middayGap: gap });
    }
    days.set(day, d);
  }
  const out = [];
  for (const [day, d] of days) {
    if (d.temps.length < 4) continue; // a day with only a sliver of data (the first or last) would mislead
    const mm = Math.round(d.mm * 10) / 10;
    const sky = d.snowy && mm >= 0.5 ? 'snow' : mm >= 1 ? 'rain' : /clearsky|fair/.test(d.midday ?? '') ? (/fair/.test(d.midday) ? 'partly' : 'clear') : /partlycloudy/.test(d.midday ?? '') ? 'partly' : 'cloudy';
    out.push({ day, low: Math.round(Math.min(...d.temps)), high: Math.round(Math.max(...d.temps)), mm, sky });
  }
  return out;
}

try {
  const issued = new Date().toISOString();
  const today = ukDay(issued);
  const cities = {};
  for (const [id, at] of Object.entries(CITIES)) {
    const f = await forecast(at);
    const days = daily(f.properties.timeseries).filter((d) => d.day >= today).slice(0, 8);
    for (const d of days) if (!(d.low >= -30 && d.high <= 45 && d.low <= d.high && d.mm >= 0 && d.mm < 300)) throw new Error(`${id} ${d.day}: values out of range`);
    if (days.length < 5) throw new Error(`${id}: only ${days.length} days of forecast`);
    cities[id] = days;
    await sleep(400 + Math.random() * 400);
  }
  const next = {
    issued,
    source: { text: 'MET Norway Locationforecast', href: 'https://api.met.no/weatherapi/locationforecast/2.0/documentation' },
    licence: { text: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
    cities,
  };
  if (dry) console.log(JSON.stringify(next, null, 2));
  else writeFileSync(FILE, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`weather: ${Object.keys(cities).length} cities, ${cities.london.length} days from ${cities.london[0].day}${dry ? ' (dry run)' : ''}`);
} catch (e) {
  console.warn(`weather: not updated (${e.message}); the calendar hides any forecast older than two days`);
}
