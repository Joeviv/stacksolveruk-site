#!/usr/bin/env node
// Pre-publication check for the calendar, "What's changing" and the UK map. Offline; reads src/data and dist/.
//   node scripts/verify.mjs            → report
//   node scripts/verify.mjs --publish  → also exits 1 if anything blocks publication
// Blocks: a third-party script in the built site; a link that is not https; rates older than 7 days; news reviewed more
// than 21 days ago; a calendar date in the next 60 days checked more than 45 days ago; an expected date less than 15 days
// away; a monthly map figure (or the CPI) published more than 45 days ago.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const publish = process.argv.includes('--publish');
const ok = [];
const blocks = [];
const json = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const now = Date.now();
const daysSince = (d) => Math.floor((now - Date.parse(`${d}T12:00:00Z`)) / 86_400_000);
const daysUntil = (d) => Math.ceil((Date.parse(`${d}T12:00:00Z`) - now) / 86_400_000);

// 1. The built site: no external scripts, links only over https.
const DIST = join(ROOT, 'dist');
if (!existsSync(DIST)) blocks.push('dist/ missing: run pnpm build first');
else {
  let pages = 0;
  const walk = (dir) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.html')) {
        pages++;
        const html = readFileSync(p, 'utf8');
        const rel = p.slice(DIST.length);
        for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi))
          if (!m[1].startsWith('/')) blocks.push(`${rel}: external script ${m[1]}`);
        for (const m of html.matchAll(/\bhref="(http:[^"]*)"/gi)) blocks.push(`${rel}: link without https ${m[1]}`);
        if (/<iframe\b/i.test(html) && !/player\.vimeo\.com/.test(html)) blocks.push(`${rel}: unexpected iframe`);
      }
    }
  };
  walk(DIST);
  ok.push(`${pages} pages checked: no external scripts, links only over https`);
}

// 2. "What's changing": rates and news freshness.
const rates = json('src/data/rates.json');
const newsSrc = readFileSync(join(ROOT, 'src/data/news.ts'), 'utf8');
const reviewed = newsSrc.match(/NEWS_REVIEWED = '(\d{4}-\d{2}-\d{2})'/)?.[1];
if (daysSince(rates.updated) > 7) blocks.push(`rates are ${daysSince(rates.updated)} days old (cap 7): run scripts/rates.mjs`);
else ok.push(`rates ${daysSince(rates.updated)} days old`);
if (!reviewed || daysSince(reviewed) > 21) blocks.push(`news reviewed ${reviewed ? daysSince(reviewed) : '?'} days ago (cap 21): review src/data/news.ts`);
else ok.push(`news reviewed ${daysSince(reviewed)} days ago`);

// 3. Calendar: curated dates (bank holidays and Microsoft's schedule come from rules or GOV.UK's file).
const curated = json('src/data/agenda/curated.json');
let soon = 0;
for (const e of curated) {
  const until = daysUntil(e.date);
  if (until < 0 || until > 60) continue;
  soon++;
  if (daysSince(e.verified) > 45) blocks.push(`calendar: "${e.id}" (${e.date}) checked ${daysSince(e.verified)} days ago (cap 45): re-check at its source`);
  // Kick-off times move with TV picks: a match in the next 21 days must have been re-checked in the last 14.
  if (e.icon === 'football' && until <= 21 && daysSince(e.verified) > 14) blocks.push(`calendar: match "${e.id}" (${e.date}) checked ${daysSince(e.verified)} days ago (cap 14 for football)`);
  if (e.status === 'expected' && until < 15) blocks.push(`calendar: "${e.id}" (${e.date}) is still EXPECTED and less than 15 days away: confirm it or remove it`);
}
const feeds = json('src/data/cyber-feeds.json');
if (daysSince(feeds.updated) > 31) blocks.push(`cyber figures are ${daysSince(feeds.updated)} days old (cap 31): run scripts/cyber-feeds.mjs`);
else ok.push(`cyber figures ${daysSince(feeds.updated)} days old`);
const bh = json('src/data/agenda/bank-holidays.json');
if (daysSince(bh.generated) > 120) blocks.push(`bank holidays generated ${daysSince(bh.generated)} days ago (cap 120): run map-fetch and agenda-build`);
ok.push(`calendar: ${curated.length} curated dates, ${soon} in the next 60 days`);

// 4. Map: monthly figures must be recent.
const ind = json('src/data/map/indicators.json');
for (const i of ind.indicators)
  if (i.frequency === 'monthly' && i.published && daysSince(i.published) > 45)
    blocks.push(`map: "${i.id}" is monthly and was published ${daysSince(i.published)} days ago (cap 45): run map-fetch and map-build`);
if (daysSince(ind.uk.cpi.published) > 45) blocks.push(`map: CPI published ${daysSince(ind.uk.cpi.published)} days ago (cap 45)`);
ok.push(`map: ${ind.indicators.length} indicators, data retrieved ${ind.generated}`);

ok.forEach((m) => console.log(`  ok  ${m}`));
blocks.forEach((m) => console.log(`  BLOCKS  ${m}`));
console.log(blocks.length ? `${blocks.length} item(s) block publication` : 'nothing blocks publication');
if (publish && blocks.length) process.exit(1);
