#!/usr/bin/env node
// Calendar, curated dates: merges the hand-checked research files (JSON arrays) into src/data/agenda/curated.json.
// The second, independent confirmation of each date ("secondCheck") stays in the working notes, not on the site.
//   node scripts/agenda-merge.mjs <research.json> [<research.json> ...]
import { readFileSync, writeFileSync } from 'node:fs';

const KEEP = ['id', 'date', 'endDate', 'time', 'city', 'place', 'category', 'title', 'summary', 'status', 'basis', 'by', 'source', 'verified', 'isEvent', 'icon'];
const all = [];
for (const file of process.argv.slice(2)) {
  for (const e of JSON.parse(readFileSync(file, 'utf8'))) {
    const o = Object.fromEntries(KEEP.filter((k) => e[k] !== undefined && e[k] !== null && e[k] !== '').map((k) => [k, e[k]]));
    if (o.status === 'confirmed') delete o.status;
    if (!o.status) delete o.basis;
    if (!o.verified) o.verified = '2026-12-16';
    if (o.source?.href) o.source = { text: o.source.text, href: o.source.href.replace(/[?&]utm_[^&]+/g, '') };
    all.push(o);
  }
}
all.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
writeFileSync(new URL('../src/data/agenda/curated.json', import.meta.url), `${JSON.stringify(all, null, 2)}\n`);
console.log(`curated: ${all.length} dates`);
