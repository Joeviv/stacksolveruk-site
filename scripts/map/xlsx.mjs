// Minimal dependency-free .xlsx reader. Returns each sheet as a matrix of cells (text or number).
// Adapted from an earlier in-house version.
// Enough for the official statistics annexes: values only, no formulas or formats. Dates stay as serial numbers.
import { openZip } from './zip.mjs';

const entities = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
const textOf = (xml) => entities([...xml.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(''));
const column = (ref) => [...ref.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

export function readXlsx(path) {
  const z = openZip(path);
  const read = (n) => z.read(n).toString('utf8');
  const shared = z.names().includes('xl/sharedStrings.xml')
    ? [...read('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]))
    : [];
  const rels = Object.fromEntries(
    [...read('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b[^>]*>/g)].map((m) => [
      m[0].match(/Id="([^"]+)"/)[1],
      m[0].match(/Target="([^"]+)"/)[1],
    ]),
  );
  const sheets = [...read('xl/workbook.xml').matchAll(/<sheet\b[^>]*>/g)].map((m) => ({
    name: entities(m[0].match(/name="([^"]+)"/)[1]),
    file: (() => {
      const t = rels[m[0].match(/r:id="([^"]+)"/)[1]];
      return t.startsWith('/') ? t.slice(1) : `xl/${t.replace(/^\.\//, '')}`;
    })(),
  }));
  return {
    sheets: sheets.map((h) => h.name),
    sheet(name) {
      const h = sheets.find((x) => x.name === name) ?? sheets.find((x) => x.name.trim().toLowerCase() === String(name).trim().toLowerCase());
      if (!h) throw new Error(`${path}: does not contain the sheet "${name}" (contains: ${sheets.map((x) => x.name).join(' | ')})`);
      const xml = read(h.file);
      const rows = [];
      for (const rm of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
        const r = Number(rm[1].match(/\br="(\d+)"/)?.[1] ?? rows.length + 1) - 1;
        const row = [];
        for (const cm of rm[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
          const attrs = cm[1];
          const ref = attrs.match(/\br="([A-Z]+\d+)"/)?.[1];
          const t = attrs.match(/\bt="([^"]+)"/)?.[1];
          const body = cm[2] ?? '';
          const v = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
          let value = null;
          if (t === 's') value = shared[Number(v)];
          else if (t === 'inlineStr') value = textOf(body);
          else if (t === 'str' || t === 'e') value = v == null ? null : entities(v);
          else if (t === 'b') value = v === '1';
          else if (v != null) value = Number(v);
          row[ref ? column(ref) : row.length] = value;
        }
        rows[r] = row;
      }
      return Array.from(rows, (f) => f ?? []);
    },
  };
}
