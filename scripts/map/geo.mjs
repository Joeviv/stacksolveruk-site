// Simplification of the regional map that PRESERVES SHARED BORDERS (like mapshaper, dependency-free):
// each border between two regions is simplified ONCE and used by both, so no gaps or overlaps are left.
// Adapted from an earlier in-house version.
// Input: [{ code, geometry }] in lon/lat (GeoJSON). Output: one SVG `d` per region, on a given canvas.

const Q = 1e6; // quantisation so that shared vertices are identical (about 0.1 m)

const polygonsOf = (g) =>
  g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : (() => { throw new Error(`geometry ${g.type}`); })();

function signedArea(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]);
  return a / 2;
}

function douglasPeucker(pts, eps) {
  if (pts.length <= 2) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  const e2 = eps * eps;
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let max = -1;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i];
      let d2;
      if (l2 === 0) d2 = (px - ax) ** 2 + (py - ay) ** 2;
      else {
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
        d2 = (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2;
      }
      if (d2 > max) {
        max = d2;
        idx = i;
      }
    }
    if (max > e2) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

/**
 * @param feats [{ code, geometry }]
 * @param opts { project: ([lon,lat]) => [x,y], eps, minArea, decimals }
 */
export function simplify(feats, { project, eps, minArea = 0, decimals = 1 }) {
  // 1. Quantised rings (without the repeated closing point).
  const rings = []; // { feat, polygon, isHole, pts:[key] }
  const coord = new Map(); // key → projected [x,y]
  feats.forEach((f, fi) => {
    polygonsOf(f.geometry).forEach((poly, pi) => {
      poly.forEach((ring, ri) => {
        const pts = [];
        for (const [lon, lat] of ring) {
          const k = `${Math.round(lon * Q)},${Math.round(lat * Q)}`;
          if (pts[pts.length - 1] === k) continue;
          if (!coord.has(k)) coord.set(k, project([lon, lat]));
          pts.push(k);
        }
        if (pts.length > 1 && pts[0] === pts[pts.length - 1]) pts.pop();
        if (pts.length >= 3) rings.push({ feat: fi, polygon: pi, isHole: ri > 0, pts });
      });
    });
  });

  // 2. Neighbours of each vertex across all rings: more than 2 means a junction (a border starts or ends there).
  const neighbours = new Map();
  for (const { pts } of rings) {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const s = neighbours.get(pts[i]) ?? new Set();
      s.add(pts[(i + n - 1) % n]).add(pts[(i + 1) % n]);
      neighbours.set(pts[i], s);
    }
  }
  const junction = (k) => neighbours.get(k).size > 2;

  // 3. Each ring is split into stretches between junctions; each stretch is simplified only once (in its canonical orientation).
  const done = new Map();
  const stretch = (keys) => {
    const fwd = keys.join(';');
    const rev = [...keys].reverse().join(';');
    const canon = fwd < rev ? fwd : rev;
    if (!done.has(canon)) {
      const base = (fwd < rev ? keys : [...keys].reverse()).map((k) => coord.get(k));
      done.set(canon, douglasPeucker(base, eps));
    }
    const s = done.get(canon);
    return fwd < rev ? s : [...s].reverse();
  };

  const output = feats.map(() => []);
  const byPolygon = new Map();
  for (const a of rings) {
    const n = a.pts.length;
    let start = a.pts.findIndex(junction);
    let pts;
    if (start < 0) {
      // Island or ring with no neighbours: a single closed stretch. It is anchored at its lowest point so that it is stable.
      start = a.pts.reduce((m, k, i) => (k < a.pts[m] ? i : m), 0);
      const rotated = [...a.pts.slice(start), ...a.pts.slice(0, start), a.pts[start]];
      pts = douglasPeucker(rotated.map((k) => coord.get(k)), eps);
      // DP on a closed ring can leave 2 points: the farthest one is kept so the whole island is not lost.
      if (pts.length < 4) {
        const c = rotated.map((k) => coord.get(k));
        const far = c.reduce((m, p, i) => ((p[0] - c[0][0]) ** 2 + (p[1] - c[0][1]) ** 2 > (c[m][0] - c[0][0]) ** 2 + (c[m][1] - c[0][1]) ** 2 ? i : m), 0);
        const third = c.reduce((m, p, i) => (Math.abs(i - far) > Math.abs(m - far) && i !== 0 && i !== c.length - 1 ? i : m), 1);
        pts = [c[0], c[Math.min(far, third)], c[Math.max(far, third)], c[0]];
      }
    } else {
      const rotated = [...a.pts.slice(start), ...a.pts.slice(0, start), a.pts[start]];
      pts = [];
      let from = 0;
      for (let i = 1; i < rotated.length; i++) {
        if (i === rotated.length - 1 || junction(rotated[i])) {
          const s = stretch(rotated.slice(from, i + 1));
          pts.push(...(pts.length ? s.slice(1) : s));
          from = i;
        }
      }
    }
    const area = Math.abs(signedArea(pts));
    const key = `${a.feat}:${a.polygon}`;
    if (!a.isHole) byPolygon.set(key, area);
    output[a.feat].push({ pts, area, isHole: a.isHole, key });
  }

  // 4. Drop the islets below the minimum area (but each region keeps at least its largest polygon).
  const f = 10 ** decimals;
  const r = (v) => Math.round(v * f) / f;
  return output.map((featRings) => {
    const largest = Math.max(...featRings.filter((x) => !x.isHole).map((x) => x.area));
    const kept = featRings.filter((x) => (x.isHole ? byPolygon.get(x.key) >= minArea || byPolygon.get(x.key) === largest : x.area >= minArea || x.area === largest) && x.area > 0);
    let d = '';
    for (const { pts } of kept) {
      const q = pts.map(([x, y]) => [r(x), r(y)]).filter((p, i, arr) => i === 0 || p[0] !== arr[i - 1][0] || p[1] !== arr[i - 1][1]);
      if (q.length < 3) continue;
      d += `M${q[0][0]} ${q[0][1]}`;
      for (let i = 1; i < q.length - (q[q.length - 1][0] === q[0][0] && q[q.length - 1][1] === q[0][1] ? 1 : 0); i++) {
        const dx = r(q[i][0] - q[i - 1][0]);
        const dy = r(q[i][1] - q[i - 1][1]);
        d += `l${dx}${dy < 0 ? '' : ' '}${dy}`;
      }
      d += 'z';
    }
    return d.replace(/(^|[^\d])0\./g, '$1.').replace(/-0\./g, '-.');
  });
}

// Visual centre of a region (to place its value on top): the point of its LARGEST polygon farthest from the edges
// (cell search, like Mapbox's "polylabel"). Returns { x, y, area, radius } on the canvas.
export function visualCentre(geometry, project, precision = 0.5) {
  const polys = polygonsOf(geometry).map((poly) => poly.map((ring) => ring.map(project)));
  const areaOf = (poly) => Math.abs(signedArea(poly[0])) - poly.slice(1).reduce((s, r) => s + Math.abs(signedArea(r)), 0);
  const poly = polys.reduce((m, p) => (areaOf(p) > areaOf(m) ? p : m));
  const inside = (x, y) => {
    let c = false;
    for (const r of poly)
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [xi, yi] = r[i];
        const [xj, yj] = r[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
    return c;
  };
  const edgeDistance = (x, y) => {
    let m = Infinity;
    for (const r of poly)
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [ax, ay] = r[j];
        const [bx, by] = r[i];
        const dx = bx - ax;
        const dy = by - ay;
        const l2 = dx * dx + dy * dy;
        const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
        m = Math.min(m, (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2);
      }
    return (inside(x, y) ? 1 : -1) * Math.sqrt(m);
  };
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of poly[0]) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const cell = (x, y, h) => ({ x, y, h, d: edgeDistance(x, y), max: edgeDistance(x, y) + h * Math.SQRT2 });
  const h0 = Math.min(x1 - x0, y1 - y0) / 2;
  let queue = [];
  for (let x = x0; x < x1; x += 2 * h0) for (let y = y0; y < y1; y += 2 * h0) queue.push(cell(x + h0, y + h0, h0));
  let best = cell((x0 + x1) / 2, (y0 + y1) / 2, 0);
  while (queue.length) {
    queue.sort((a, b) => b.max - a.max);
    const c = queue.shift();
    if (c.d > best.d) best = c;
    if (c.max - best.d <= precision) continue;
    const h = c.h / 2;
    queue.push(cell(c.x - h, c.y - h, h), cell(c.x + h, c.y - h, h), cell(c.x - h, c.y + h, h), cell(c.x + h, c.y + h, h));
  }
  return { x: Math.round(best.x * 10) / 10, y: Math.round(best.y * 10) / 10, area: Math.round(areaOf(poly)), radius: Math.round(best.d * 10) / 10 };
}
