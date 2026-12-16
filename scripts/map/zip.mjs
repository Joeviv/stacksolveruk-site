// Minimal dependency-free .zip reader (and therefore .xlsx reader): central directory + inflate from node:zlib.
// Adapted from an earlier in-house version.
// Read-only; no encrypted zips and no ZIP64 (the official statistics files do not use them; if one appears, it fails loudly).
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

export function openZip(path) {
  const b = readFileSync(path);
  // End of central directory: signature 0x06054b50, searched from the end (there may be a comment).
  let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65_557); i--) {
    if (b.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error(`${path}: not a zip`);
  const total = b.readUInt16LE(eocd + 10);
  let p = b.readUInt32LE(eocd + 16);
  if (p === 0xffffffff) throw new Error(`${path}: ZIP64 not supported`);
  const entries = new Map();
  for (let k = 0; k < total; k++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error(`${path}: central directory damaged`);
    const method = b.readUInt16LE(p + 10);
    const compressed = b.readUInt32LE(p + 20);
    const nameLength = b.readUInt16LE(p + 28);
    const extraLength = b.readUInt16LE(p + 30);
    const commentLength = b.readUInt16LE(p + 32);
    const local = b.readUInt32LE(p + 42);
    const name = b.subarray(p + 46, p + 46 + nameLength).toString('utf8');
    entries.set(name, { method, compressed, local });
    p += 46 + nameLength + extraLength + commentLength;
  }
  return {
    names: () => [...entries.keys()],
    read(name) {
      const e = entries.get(name);
      if (!e) throw new Error(`${path}: does not contain ${name}`);
      const start = e.local + 30 + b.readUInt16LE(e.local + 26) + b.readUInt16LE(e.local + 28);
      const data = b.subarray(start, start + e.compressed);
      if (e.method === 0) return Buffer.from(data);
      if (e.method === 8) return inflateRawSync(data);
      throw new Error(`${path}: ${name} uses method ${e.method}`);
    },
  };
}
