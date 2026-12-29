#!/usr/bin/env node
// Regional maps of Ireland, France, Germany, the Netherlands and Spain, step 2 of 2: BUILD. Reads the latest
// scripts/.map-raw/europe/<date>/ folder OFFLINE and writes src/data/map/europe.json: regions as SVG paths and four
// indicators, each with period, source, file and Eurostat's own flags. No dependencies, no AI. It stops if a region is
// missing, a value looks wrong or a province has no region.
//   node scripts/europe-build.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { simplify, visualCentre } from './map/geo.mjs';

const RAW = new URL('./.map-raw/europe/', import.meta.url);
const latest = readdirSync(RAW).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().at(-1);
if (!latest) throw new Error('no raw folder: run scripts/europe-fetch.mjs first');
const json = (f) => JSON.parse(readFileSync(new URL(`${latest}/${f}`, RAW), 'utf8'));
const manifest = json('manifest.json');
const retrieved = manifest.fetched.slice(0, 10);

// NUTS code → [name on the site, what identifies its provinces in Natural Earth]. Level 1 in Germany and France, level 2
// in the others: the levels that match each country's own regions. Natural Earth keys: `name` or `region` or a list of names.
const COUNTRIES = {
  ireland: {
    name: 'Ireland', adm: 'IRL', level: 'nuts2', word: 'region',
    regions: {
      IE04: ['Northern and Western', { names: ['Donegal', 'Leitrim', 'Cavan', 'Monaghan', 'Sligo', 'Galway', 'Mayo', 'Roscommon'] }],
      IE05: ['Southern', { names: ['Clare', 'Limerick', 'North Tipperary', 'South Tipperary', 'Carlow', 'Kilkenny', 'Waterford', 'Wexford', 'Cork', 'Kerry'] }],
      // Louth has been in the Mid-East, and so in this region, since the 2016 classification.
      IE06: ['Eastern and Midland', { names: ['Dublin', 'Dún Laoghaire–Rathdown', 'Fingal', 'South Dublin', 'Kildare', 'Meath', 'Wicklow', 'Louth', 'Laoighis', 'Longford', 'Offaly', 'Westmeath'] }],
    },
  },
  france: {
    name: 'France', adm: 'FRA', level: 'nuts1', word: 'region',
    regions: {
      FR1: ['Île-de-France', { region: 'Île-de-France' }], FRB: ['Centre-Val de Loire', { region: 'Centre-Val de Loire' }],
      FRC: ['Bourgogne-Franche-Comté', { region: 'Bourgogne-Franche-Comté' }], FRD: ['Normandy', { region: 'Normandie' }],
      FRE: ['Hauts-de-France', { region: 'Hauts-de-France' }], FRF: ['Grand Est', { region: 'Grand Est' }],
      FRG: ['Pays de la Loire', { region: 'Pays de la Loire' }], FRH: ['Brittany', { region: 'Bretagne' }],
      FRI: ['Nouvelle-Aquitaine', { region: 'Nouvelle-Aquitaine' }], FRJ: ['Occitanie', { region: 'Occitanie' }],
      FRK: ['Auvergne-Rhône-Alpes', { region: 'Auvergne-Rhône-Alpes' }], FRL: ["Provence-Alpes-Côte d'Azur", { region: "Provence-Alpes-Côte-d'Azur" }],
      FRM: ['Corsica', { region: 'Corse' }],
      FRY: ['Overseas regions', { names: ['Guyane française', 'Martinique', 'Guadeloupe', 'La Réunion', 'Mayotte'], box: 'bottom-left' }],
    },
  },
  germany: {
    name: 'Germany', adm: 'DEU', level: 'nuts1', word: 'state',
    regions: Object.fromEntries(
      [['DE1', 'Baden-Württemberg'], ['DE2', 'Bavaria', 'Bayern'], ['DE3', 'Berlin'], ['DE4', 'Brandenburg'], ['DE5', 'Bremen'], ['DE6', 'Hamburg'], ['DE7', 'Hesse', 'Hessen'],
        ['DE8', 'Mecklenburg-Western Pomerania', 'Mecklenburg-Vorpommern'], ['DE9', 'Lower Saxony', 'Niedersachsen'], ['DEA', 'North Rhine-Westphalia', 'Nordrhein-Westfalen'],
        ['DEB', 'Rhineland-Palatinate', 'Rheinland-Pfalz'], ['DEC', 'Saarland'], ['DED', 'Saxony', 'Sachsen'], ['DEE', 'Saxony-Anhalt', 'Sachsen-Anhalt'], ['DEF', 'Schleswig-Holstein'], ['DEG', 'Thuringia', 'Thüringen'],
      ].map(([c, n, ne]) => [c, [n, { names: [ne ?? n] }]]),
    ),
  },
  netherlands: {
    name: 'Netherlands', adm: 'NLD', level: 'nuts2', word: 'province', ignore: ['Bonaire', 'Saba', 'St. Eustatius'], // Caribbean, outside the NUTS regions
    regions: Object.fromEntries(
      [['NL11', 'Groningen'], ['NL12', 'Friesland'], ['NL13', 'Drenthe'], ['NL21', 'Overijssel'], ['NL22', 'Gelderland'], ['NL23', 'Flevoland'], ['NL32', 'North Holland', 'Noord-Holland'],
        ['NL34', 'Zeeland'], ['NL35', 'Utrecht'], ['NL36', 'South Holland', 'Zuid-Holland'], ['NL41', 'North Brabant', 'Noord-Brabant'], ['NL42', 'Limburg'],
      ].map(([c, n, ne]) => [c, [n, { names: [ne ?? n] }]]),
    ),
  },
  spain: {
    name: 'Spain', adm: 'ESP', level: 'nuts2', word: 'region',
    regions: {
      ES11: ['Galicia', { region: 'Galicia' }], ES12: ['Asturias', { region: 'Asturias' }], ES13: ['Cantabria', { region: 'Cantabria' }], ES21: ['Basque Country', { region: 'País Vasco' }],
      ES22: ['Navarre', { region: 'Foral de Navarra' }], ES23: ['La Rioja', { region: 'La Rioja' }], ES24: ['Aragon', { region: 'Aragón' }], ES30: ['Madrid', { region: 'Madrid' }],
      ES41: ['Castile and León', { region: 'Castilla y León' }], ES42: ['Castilla-La Mancha', { region: 'Castilla-La Mancha' }], ES43: ['Extremadura', { region: 'Extremadura' }],
      ES51: ['Catalonia', { region: 'Cataluña' }], ES52: ['Valencian Community', { region: 'Valenciana' }], ES53: ['Balearic Islands', { region: 'Islas Baleares' }],
      ES61: ['Andalusia', { region: 'Andalucía' }], ES62: ['Murcia', { region: 'Murcia' }], ES63: ['Ceuta', { region: 'Ceuta', dot: true }], ES64: ['Melilla', { region: 'Melilla', dot: true }],
      ES70: ['Canary Islands', { region: 'Canary Is.', shift: [6.1, 6.6] }], // moved next to the mainland, inside a frame
    },
  },
};

const INDICATORS = [
  { id: 'population', name: 'Population', short: 'Population', description: 'Residents on 1 January.', unit: 'people', decimals: 0, dataset: 'demo_r_d2jan', period: (y) => `1 January ${y}`, range: [50_000, 20_000_000] },
  { id: 'gdp-per-head', name: 'GDP per head', short: 'GDP per head', description: 'Gross domestic product per inhabitant, at current prices, in euros.', unit: 'euros', decimals: 0, dataset: 'nama_10r_2gdp', period: String, range: [8_000, 200_000] },
  { id: 'employment-rate', name: 'Employment rate', short: 'Employment', description: 'Share of people aged 20 to 64 who are in work.', unit: 'percent', decimals: 1, dataset: 'lfst_r_lfe2emprt', period: String, range: [35, 95] },
  { id: 'unemployment-rate', name: 'Unemployment rate', short: 'Unemployment', description: 'Unemployed people as a share of the workforce, ages 15 to 74.', unit: 'percent', decimals: 1, dataset: 'lfst_r_lfu3rt', period: String, range: [0.5, 40] },
];

const slugOf = (n) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

// ── Outlines ────────────────────────────────────────────────────────────────
const provinces = json('provinces.geojson').features;
const polygons = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const Q = 1e6;
/** One geometry out of several provinces: borders that two of them share cancel out, what is left is the outline. */
function dissolve(geometries) {
  if (geometries.length === 1) return geometries[0];
  const point = new Map(), edges = new Map();
  for (const g of geometries)
    for (const poly of polygons(g))
      for (const ring of poly) {
        const keys = ring.map(([x, y]) => {
          const k = `${Math.round(x * Q)},${Math.round(y * Q)}`;
          point.set(k, [x, y]);
          return k;
        });
        for (let i = 1; i < keys.length; i++) {
          if (keys[i] === keys[i - 1]) continue;
          const back = `${keys[i]}|${keys[i - 1]}`, fwd = `${keys[i - 1]}|${keys[i]}`;
          if (edges.has(back)) edges.delete(back);
          else edges.set(fwd, [keys[i - 1], keys[i]]);
        }
      }
  const next = new Map();
  for (const [a, b] of edges.values()) next.set(a, [...(next.get(a) ?? []), b]);
  const rings = [];
  for (const start of next.keys())
    while (next.get(start)?.length) {
      const ring = [start];
      let at = start;
      do {
        const to = next.get(at)?.pop();
        if (!to) throw new Error('dissolve: an outline does not close');
        ring.push(to);
        at = to;
      } while (at !== start);
      rings.push(ring.map((k) => point.get(k)));
    }
  return { type: 'MultiPolygon', coordinates: rings.map((r) => [r]) }; // holes are drawn by the even-odd rule
}

const W = 520, PAD = 10;
function outlines(id, c) {
  const mine = provinces.filter((f) => f.properties.adm0_a3 === c.adm);
  const used = new Set();
  const regions = Object.entries(c.regions).map(([code, [name, how]]) => {
    const parts = mine.filter((f) => (how.names ? how.names.includes(f.properties.name) : f.properties.region === how.region));
    if (!parts.length || (how.names && how.names.some((n) => !parts.some((f) => f.properties.name === n)))) throw new Error(`${id}: ${name} has provinces missing in Natural Earth`);
    parts.forEach((f) => {
      if (used.has(f)) throw new Error(`${id}: ${f.properties.name} is in two regions`);
      used.add(f);
    });
    let geometry = dissolve(parts.map((f) => f.geometry));
    if (how.shift) geometry = { type: 'MultiPolygon', coordinates: polygons(geometry).map((p) => p.map((r) => r.map(([x, y]) => [x + how.shift[0], y + how.shift[1]]))) };
    return { code, name, slug: slugOf(name), how, geometry };
  });
  const left = mine.filter((f) => !used.has(f) && !c.ignore?.includes(f.properties.name));
  if (left.length) throw new Error(`${id}: provinces in no region [${left.map((f) => f.properties.name).join(', ')}]`);

  // Equirectangular, scaled by the cosine of the middle latitude; y grows downwards.
  const shown = regions.filter((r) => !r.how.box);
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of shown) for (const p of polygons(r.geometry)) for (const [x, y] of p[0]) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  const K = Math.cos((((y0 + y1) / 2) * Math.PI) / 180);
  const scale = Math.min((W - 2 * PAD) / ((x1 - x0) * K), 620 / (y1 - y0));
  const w = Math.round((x1 - x0) * K * scale + 2 * PAD), h = Math.round((y1 - y0) * scale + 2 * PAD);
  const project = ([x, y]) => [PAD + (x - x0) * K * scale, PAD + (y1 - y) * scale];

  const paths = simplify(shown, { project, eps: 0.6, minArea: 3, decimals: 1 });
  const frames = [];
  const out = regions.map(({ code, name, slug, how, geometry }) => {
    if (how.box) {
      const s = 46, x = PAD, y = h - PAD - s; // not drawn to scale: a square that stands for the territories overseas
      return { code, name, slug, d: `M${x} ${y}l${s} 0l0 ${s}l${-s} 0z`, label: { x: x + s / 2, y: y + s / 2, radius: s / 2 }, note: 'Shown as a square, not to scale.' };
    }
    if (how.dot) {
      const [x, y] = project(polygons(geometry)[0][0][0]).map((v) => Math.round(v * 10) / 10), s = 4;
      return { code, name, slug, d: `M${x} ${Math.round((y - s) * 10) / 10}l${s} ${s}l${-s} ${s}l${-s} ${-s}z`, label: { x, y, radius: s }, note: 'Shown as a mark, not to scale.' };
    }
    if (how.shift) {
      const pts = polygons(geometry).flatMap((p) => p[0].map(project)), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), m = 7;
      frames.push([Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m].map((v) => Math.round(v)));
    }
    const { x, y, radius } = visualCentre(geometry, project);
    return { code, name, slug, d: paths[shown.findIndex((r) => r.code === code)], label: { x, y, radius }, ...(how.shift ? { note: 'Moved closer to the mainland on the map.' } : {}) };
  });
  return { canvas: { w, h }, frames, regions: out };
}

// ── Figures ─────────────────────────────────────────────────────────────────
const tables = Object.fromEntries(INDICATORS.map((i) => [i.id, Object.fromEntries(['nuts1', 'nuts2'].map((l) => [l, json(`${i.id}-${l}.json`)]))]));
function figures(id, c) {
  return INDICATORS.map((i) => {
    const t = tables[i.id][c.level], geo = t.dimension.geo.category.index, time = t.dimension.time.category.index, n = t.size.at(-1);
    if (t.id.at(-1) !== 'time' || t.id.at(-2) !== 'geo' || t.size.slice(0, -2).some((s) => s !== 1)) throw new Error(`${i.dataset}: unexpected table shape`);
    const codes = Object.keys(c.regions);
    const at = (code, y) => geo[code] * n + time[y];
    const year = Object.keys(time).sort().reverse().find((y) => codes.every((k) => k in geo && t.value[at(k, y)] !== undefined));
    if (!year) throw new Error(`${id}: ${i.id} has no year with every region`);
    const values = Object.fromEntries(codes.map((k) => [k, t.value[at(k, year)]]));
    for (const [k, v] of Object.entries(values)) if (!(v >= i.range[0] && v <= i.range[1])) throw new Error(`${id}: ${i.id} ${k} = ${v} is out of range`);
    const flags = Object.fromEntries(codes.map((k) => [k, t.status?.[at(k, year)]]).filter(([, f]) => f));
    const { range, dataset, period, ...rest } = i;
    return {
      ...rest, colourable: true, frequency: 'annual', period: period(year), published: t.updated.slice(0, 10), retrieved, licence: 'eurostat',
      source: { text: `Eurostat: ${t.label}`, href: `https://ec.europa.eu/eurostat/databrowser/view/${dataset}/default/table?lang=en`, dataset },
      file: manifest.files.find((f) => f.name === `${i.id}-${c.level}.json`).url, values, flags,
    };
  });
}

const out = { generated: retrieved, countries: Object.entries(COUNTRIES).map(([id, c]) => ({ id, name: c.name, word: c.word, ...outlines(id, c), indicators: figures(id, c) })) };
writeFileSync(new URL('../src/data/map/europe.json', import.meta.url), `${JSON.stringify(out)}\n`);
for (const c of out.countries) console.log(`${c.name}: ${c.regions.length} regions, ${c.canvas.w}×${c.canvas.h}, paths ${(JSON.stringify(c.regions).length / 1024).toFixed(0)} KB, ${c.indicators.map((i) => `${i.id} ${i.period}${Object.keys(i.flags).length ? ` (${Object.keys(i.flags).length} flagged ${[...new Set(Object.values(i.flags))]})` : ''}`).join(' · ')}`);
