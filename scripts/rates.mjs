#!/usr/bin/env node
// Reference rates for "What's changing for your business" on the home page.
// A fixed script with no dependencies and no AI: it reads the ECB euro reference rates (EUR/GBP and EUR/USD),
// derives GBP/USD from them, reads the bitcoin spot price in pounds, stops if anything looks wrong, and writes
// src/data/rates.json.  Usage:  node scripts/rates.mjs [--dry]
// --dry: prints what it would write, without writing.  It never publishes anything.
// It needs the network: run it together with scripts/map-fetch.mjs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const FILE = new URL('../src/data/rates.json', import.meta.url);
const dry = process.argv.includes('--dry');
const UA = 'stacksolveruk-rates/1.0 (+https://www.stacksolveruk.com)';

// Retries a few times: behind an outbound firewall the first connection to a host may wait for approval.
const json = async (url, tries = 6) => {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': UA }, signal: AbortSignal.timeout(60_000) });
      if (!r.ok) throw new Error(`${url} → HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((ok) => setTimeout(ok, 12_000));
    }
  }
};

// 1. ECB euro foreign exchange reference rates (published around 16:00 CET on TARGET working days).
async function ecb(currency) {
  const url = `https://data-api.ecb.europa.eu/service/data/EXR/D.${currency}.EUR.SP00.A?lastNObservations=1&format=jsondata`;
  const d = await json(url);
  const series = Object.values(d.dataSets[0].series)[0];
  const [idx, obs] = Object.entries(series.observations).at(-1);
  return { value: Number(obs[0]), date: d.structure.dimensions.observation[0].values[Number(idx)].id };
}
const eurGbp = await ecb('GBP'); // pounds per euro
const eurUsd = await ecb('USD'); // dollars per euro
const gbpUsd = eurUsd.value / eurGbp.value; // dollars per pound

// 2. Bitcoin spot in pounds (Coinbase). There is no official source: the site says it is a reference price.
const btcGbp = Number((await json('https://api.coinbase.com/v2/prices/BTC-GBP/spot')).data.amount);
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/London' });

// Brakes.
const isDate = (f) => /^\d{4}-\d{2}-\d{2}$/.test(f) && f <= today;
if (!(eurGbp.value > 0.6 && eurGbp.value < 1.2) || !isDate(eurGbp.date)) throw new Error(`EUR/GBP out of range: ${eurGbp.value} ${eurGbp.date}`);
if (!(eurUsd.value > 0.7 && eurUsd.value < 1.8) || !isDate(eurUsd.date)) throw new Error(`EUR/USD out of range: ${eurUsd.value} ${eurUsd.date}`);
if (eurGbp.date !== eurUsd.date) throw new Error(`ECB dates differ: GBP ${eurGbp.date}, USD ${eurUsd.date}`);
if (!(gbpUsd > 0.9 && gbpUsd < 2)) throw new Error(`GBP/USD out of range: ${gbpUsd}`);
if (!(btcGbp > 1000 && btcGbp < 10_000_000)) throw new Error(`BTC/GBP out of range: ${btcGbp}`);

const ECB_PAGE = 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html';
const next = {
  updated: today,
  list: [
    { id: 'gbpusd', name: 'GBP/USD', value: Math.round(gbpUsd * 10000) / 10000, unit: '$', date: eurGbp.date,
      note: 'Derived from the ECB euro reference rates', source: { text: 'European Central Bank', href: ECB_PAGE } },
    { id: 'eurgbp', name: 'EUR/GBP', value: Math.round(eurGbp.value * 10000) / 10000, unit: '£', date: eurGbp.date,
      note: 'ECB euro reference rate', source: { text: 'European Central Bank', href: ECB_PAGE } },
    { id: 'btcgbp', name: 'Bitcoin', value: Math.round(btcGbp), unit: '£', date: today,
      note: 'Reference spot price, not an official rate', source: { text: 'Coinbase (reference price)', href: 'https://www.coinbase.com/en-gb/price/bitcoin' } },
  ],
};

// A move of more than 15 % (25 % for bitcoin) against the previous file stops the run.
if (existsSync(FILE)) {
  const prev = JSON.parse(readFileSync(FILE, 'utf8'));
  for (const t of next.list) {
    const p = prev.list?.find((x) => x.id === t.id);
    const cap = t.id === 'btcgbp' ? 0.25 : 0.15;
    if (p && Math.abs(t.value - p.value) / p.value > cap)
      throw new Error(`${t.id}: moved ${((100 * Math.abs(t.value - p.value)) / p.value).toFixed(1)} % since the last file (cap ${cap * 100} %)`);
  }
}

const text = `${JSON.stringify(next, null, 2)}\n`;
if (dry) console.log(text);
else writeFileSync(FILE, text);
console.log(`rates: GBP/USD ${gbpUsd.toFixed(4)} · EUR/GBP ${eurGbp.value} (${eurGbp.date}) · BTC/GBP ${btcGbp}${dry ? ' · dry run' : ''}`);
