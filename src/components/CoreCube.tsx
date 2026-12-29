// File: src/components/CoreCube.tsx
// "How we work" on the home page: a cube of 27 blocks that acts out three of our principles as the page scrolls.
//   1. it opens and shows its core · 2. its layers fill block by block, like a record · 3. it closes, measured and whole.
// Every block is a page of the site: the pointer lights it and shows its name, a click opens it (on touch, a tap names it
// and a tap on the name opens it). Drag turns the cube. The same pages are linked as text further down the home page.
// Drawn on a 2D canvas with our own small projection: no 3D library, no network. It only draws while it is on screen.
// Reduced motion: no runway and no idle movement; the steps change the cube when they are chosen. No JavaScript: the text.
import React, { useEffect, useRef, useState } from 'react';
import './CoreCube.css';

type Step = { title: string; text: string };
/** What a block stands for. 27 of them; number 13 is the core. */
export type CubeBlock = { label: string; area: string; href: string };
type V3 = [number, number, number];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type RGB = [number, number, number];
const blend = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// Face colours: [top, left, right], resting and lit.
const THEME = {
  light: { rest: [[253, 254, 249], [236, 240, 224], [222, 229, 205]], lit: [[172, 200, 88], [133, 160, 58], [109, 133, 48]], line: [84, 96, 66], glow: [155, 184, 74] },
  dark: { rest: [[40, 47, 34], [29, 35, 25], [20, 25, 18]], lit: [[190, 212, 116], [155, 184, 74], [120, 146, 54]], line: [150, 166, 122], glow: [155, 184, 74] },
} as unknown as Record<'light' | 'dark', { rest: RGB[]; lit: RGB[]; line: RGB; glow: RGB }>;

const BLOCKS: V3[] = [];
for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) BLOCKS.push([x, y, z]);
const CORE = 13;
const FACES: { n: V3; c: V3[] }[] = [
  { n: [0, 1, 0], c: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]] },
  { n: [0, -1, 0], c: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
  { n: [1, 0, 0], c: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]] },
  { n: [-1, 0, 0], c: [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]] },
  { n: [0, 0, 1], c: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { n: [0, 0, -1], c: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]] },
];
// Blocks lit when the cube is closed: one set at a time, changing slowly.
const CLOSED_SETS = [[22, 11, 7], [24, 17, 1], [20, 15, 8], [26, 9, 5]];

export default function CoreCube({ steps, blocks }: { steps: Step[]; blocks: CubeBlock[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chosen = useRef(0); // the step shown, for the drawing loop
  const wake = useRef<() => void>(() => {});
  const tagRef = useRef<HTMLAnchorElement>(null);
  const [step, setStep] = useState(0);
  const [named, setNamed] = useState(-1); // the block whose name is showing

  useEffect(() => {
    const root = rootRef.current, stage = stageRef.current, canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !stage || !canvas || !ctx) return;
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let raf = 0, last = 0, inView = false, w = 1, h = 1, p = 0;
    let open = 1, stack = 0, plan = 0; // the three poses, eased towards the step's
    const yaw = Math.PI / 4, pitch = 0.6155;
    let quarter = 0, spin = 0, turnX = 0, turnY = 0; // 0.6155 rad = true isometric tilt
    let drag: { x: number; y: number; moved: number } | null = null;
    let pointer: { x: number; y: number } | null = null;
    let hovered = -1, pinned = -1, shown = -1; // under the mouse · tapped on touch · named on screen
    let leaving = 0;
    let ripple: { from: number; t: number } | null = null;
    const lit = new Float32Array(27), lift = new Float32Array(27);
    let faces: { i: number; pts: number[] }[] = [];

    let top = 0, run = 0, written = ''; // measured on resize only
    const measure = () => {
      top = parseFloat(getComputedStyle(stage).top) || 0;
      run = root.offsetHeight - stage.offsetHeight;
    };
    const scrollShare = () => {
      const r = root.getBoundingClientRect();
      return run > 40 ? clamp((top - r.top) / run) : -1; // -1: no runway, the steps are chosen by hand
    };

    const hit = (x: number, y: number) => {
      for (let f = faces.length - 1; f >= 0; f--) {
        const q = faces[f].pts;
        let inside = false;
        for (let a = 0, b = 6; a < 8; b = a, a += 2)
          if (q[a + 1] > y !== q[b + 1] > y && x < ((q[b] - q[a]) * (y - q[a + 1])) / (q[b + 1] - q[a + 1]) + q[a]) inside = !inside;
        if (inside) return faces[f].i;
      }
      return -1;
    };

    const draw = (now: number) => {
      raf = 0;
      const still = mqReduce.matches;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;

      const share = scrollShare();
      if (share >= 0) {
        p = share;
        const s = Math.min(steps.length - 1, Math.floor(p * steps.length));
        if (s !== chosen.current) {
          chosen.current = s;
          setStep(s);
        }
      } else p = (chosen.current + 0.6) / steps.length;
      if (p.toFixed(3) !== written) root.style.setProperty('--p', (written = p.toFixed(3)));
      const s = chosen.current;
      const local = clamp(p * steps.length - s);

      const k = still ? 1 : 1 - Math.exp(-dt * 5);
      open = mix(open, s === 0 ? 1 : 0, k);
      stack = mix(stack, s === 1 ? 1 : 0, k);
      plan = mix(plan, s === 2 ? 1 : 0, k);
      quarter = mix(quarter, s, still ? 1 : 1 - Math.exp(-dt * 3.5)); // a quarter turn from step to step

      if (!drag) {
        turnX += spin * dt;
        spin *= Math.exp(-dt * 2.2);
        turnY = mix(turnY, 0, 1 - Math.exp(-dt * 1.6));
      }
      const idle = still ? 0 : Math.sin(now / 4200) * 0.12;
      const a = yaw + (quarter * Math.PI) / 2 + (still ? 0 : (local - 0.5) * 0.35) + turnX + idle, t = clamp(pitch + turnY, 0.12, 1.25);
      const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(t), st = Math.sin(t);
      const U = Math.min(w / 6.4, h / 6.6) * (1 - open * 0.24 - stack * 0.1);
      const cx = w / 2, cy = h / 2 - 8;
      // World → screen x, screen y, depth (towards the viewer).
      const at = (x: number, y: number, z: number): V3 => {
        const rx = x * ca + z * sa, rz = -x * sa + z * ca;
        return [cx + rx * U, cy - (y * ct - rz * st) * U, y * st + rz * ct];
      };

      const dark = document.documentElement.classList.contains('dark');
      const C = dark ? THEME.dark : THEME.light;
      ctx.clearRect(0, 0, w, h);

      const halo = ctx.createRadialGradient(cx, cy, U * 0.4, cx, cy, U * 3.6);
      halo.addColorStop(0, css(C.glow, dark ? 0.3 : 0.38));
      halo.addColorStop(1, css(C.glow, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Closed: the ground plan, dashed lines that carry on from the cube's edges.
      if (plan > 0.01) {
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1;
        for (let n = 0; n < 4; n++)
          for (const axis of [0, 1]) {
            const v = n - 1.5, far = 1.5 + 1.9 * plan;
            const A = axis ? at(v, -1.5, -far) : at(-far, -1.5, v), B = axis ? at(v, -1.5, far) : at(far, -1.5, v);
            const g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]);
            g.addColorStop(0, css(C.line, 0));
            g.addColorStop(0.25, css(C.line, 0.75 * plan));
            g.addColorStop(0.75, css(C.line, 0.75 * plan));
            g.addColorStop(1, css(C.line, 0));
            ctx.strokeStyle = g;
            ctx.beginPath();
            ctx.moveTo(A[0], A[1]);
            ctx.lineTo(B[0], B[1]);
            ctx.stroke();
          }
        ctx.setLineDash([]);
      }

      if (ripple && (ripple.t += dt) > 1.6) ripple = null;
      const filled = local * 30; // step 2: blocks filled so far, bottom layer first
      const set = CLOSED_SETS[still ? 0 : Math.floor(now / 2400) % CLOSED_SETS.length];
      const gap = 1 + open * 0.62, gapY = gap + stack * 0.7;
      const order = BLOCKS.map((b, i) => {
        let want = s === 0 ? (i === CORE ? 1 : 0) : s === 1 ? clamp(filled - i) : set.includes(i) ? 1 : 0;
        if (i === hovered) want = 1;
        if (ripple) {
          const o = BLOCKS[ripple.from];
          const d = Math.hypot(b[0] - o[0], b[1] - o[1], b[2] - o[2]) - ripple.t * 3.4;
          want = Math.max(want, Math.exp(-d * d * 6));
        }
        // Lights up at once and lets go slowly: the pointer leaves a trail.
        lit[i] = still ? want : mix(lit[i], want, 1 - Math.exp(-dt * (want > lit[i] ? 14 : 2.4)));
        lift[i] = still ? 0 : mix(lift[i], i === hovered && i !== CORE ? 0.28 : 0, 1 - Math.exp(-dt * 9));
        const len = Math.hypot(b[0], b[1], b[2]) || 1;
        const pos: V3 = [b[0] * gap + (b[0] / len) * lift[i], b[1] * gapY + (b[1] / len) * lift[i], b[2] * gap + (b[2] / len) * lift[i]];
        return { i, pos, depth: at(pos[0], pos[1], pos[2])[2] };
      }).sort((m, n) => m.depth - n.depth);

      faces = [];
      ctx.lineJoin = 'round';
      for (const { i, pos } of order) {
        if (i === CORE && open > 0.05) {
          const c = at(pos[0], pos[1], pos[2]);
          const beat = still ? 1 : 0.85 + Math.sin(now / 700) * 0.15;
          const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], U * 2.1 * beat);
          g.addColorStop(0, css(C.glow, 0.85 * open));
          g.addColorStop(1, css(C.glow, 0));
          ctx.fillStyle = g;
          ctx.fillRect(c[0] - U * 2.2, c[1] - U * 2.2, U * 4.4, U * 4.4);
        }
        // Open, the outer blocks turn to glass so the core shows through.
        const alpha = i === CORE ? 1 : mix(1, 0.3 + lit[i] * 0.6, open);
        for (const f of FACES) {
          const nz = -f.n[0] * sa + f.n[2] * ca;
          if (f.n[1] * st + nz * ct <= 0.001) continue;
          const tone = f.n[1] > 0 ? 0 : f.n[0] * ca + f.n[2] * sa < 0 ? 1 : 2;
          const pts: number[] = [];
          for (const c of f.c) {
            const q = at(pos[0] + c[0] / 2, pos[1] + c[1] / 2, pos[2] + c[2] / 2);
            pts.push(q[0], q[1]);
          }
          ctx.beginPath();
          ctx.moveTo(pts[0], pts[1]);
          for (let n = 2; n < 8; n += 2) ctx.lineTo(pts[n], pts[n + 1]);
          ctx.closePath();
          ctx.fillStyle = css(blend(C.rest[tone], C.lit[tone], lit[i]), alpha);
          ctx.fill();
          ctx.strokeStyle = css(C.line, mix(0.9, 0.55, open));
          ctx.lineWidth = 1;
          ctx.stroke();
          faces.push({ i, pts });
        }
      }

      const over = pointer && !drag ? hit(pointer.x, pointer.y) : -1;
      const target = over >= 0 ? over : pinned;
      const changed = target !== hovered;
      hovered = target;
      canvas.style.cursor = over >= 0 ? 'pointer' : '';
      if (hovered !== shown) {
        shown = hovered;
        setNamed(shown);
      }
      // The name rides above its block, kept inside the card.
      const tag = tagRef.current, b = order.find((o) => o.i === shown);
      if (tag && b) {
        const c = at(b.pos[0], b.pos[1] + 0.5, b.pos[2]);
        const half = tag.offsetWidth / 2 + 8;
        tag.style.transform = `translate(${clamp(c[0], half, Math.max(half, w - half)).toFixed(1)}px,${Math.max(tag.offsetHeight + 8, c[1] - U * 0.35).toFixed(1)}px) translate(-50%,-100%)`;
      }
      if (inView && (!still || changed)) raf = requestAnimationFrame(draw);
    };

    const ask = () => {
      if (!raf && inView) raf = requestAnimationFrame(draw);
    };
    wake.current = ask;

    const size = () => {
      measure();
      const r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width || 1;
      h = r.height || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ask();
    };

    const spot = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { ...spot(e), moved: 0 };
      spin = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const q = spot(e);
      if (drag) {
        const dx = q.x - drag.x, dy = q.y - drag.y;
        turnX -= dx * 0.009;
        turnY += e.pointerType === 'mouse' ? dy * 0.006 : 0; // on touch, up and down belong to the page
        spin = mix(spin, -dx * 0.009 * 60, 0.3);
        drag = { ...q, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
      }
      pointer = e.pointerType === 'mouse' || drag ? q : null;
      ask();
    };
    const up = (e: PointerEvent) => {
      if (drag && drag.moved < 6) {
        const q = spot(e), i = hit(q.x, q.y);
        if (i >= 0 && !mqReduce.matches) ripple = { from: i, t: 0 };
        if (e.pointerType !== 'mouse') pinned = i;
        else if (i >= 0) {
          const { href } = blocks[i];
          if (e.metaKey || e.ctrlKey || e.shiftKey) window.open(href, '_blank', 'noopener');
          else {
            window.clearTimeout(leaving);
            leaving = window.setTimeout(() => window.location.assign(href), mqReduce.matches ? 0 : 350); // let the ripple start
          }
        }
      }
      drag = null;
      if (e.pointerType !== 'mouse') pointer = null;
      ask();
    };
    const leave = () => {
      pointer = null;
      ask();
    };
    const cancel = () => {
      drag = null;
      leave();
    };

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      ask();
    });
    io.observe(root);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const mo = new MutationObserver(ask); // light / dark
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('scroll', ask, { passive: true });
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', cancel);
    canvas.addEventListener('pointerleave', leave);
    return () => {
      window.clearTimeout(leaving);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('scroll', ask);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, [steps.length, blocks]);

  // Choosing a step scrolls to its stretch of the runway; without a runway it just changes the cube.
  const go = (i: number) => {
    const root = rootRef.current, stage = stageRef.current;
    if (!root || !stage) return;
    const run = root.offsetHeight - stage.offsetHeight;
    if (run > 40) {
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - top + (run * (i + 0.5)) / steps.length, behavior: 'smooth' });
    } else {
      chosen.current = i;
      setStep(i);
      wake.current();
    }
  };

  return (
    <section ref={rootRef} className="cube" aria-labelledby="cube-title">
      <div ref={stageRef} className="cube-stage">
        <header className="cube-head">
          <p className="cube-eyebrow">How we work</p>
          <h2 id="cube-title">Built from the inside out.</h2>
        </header>
        <div className="cube-body">
          <ol className="cube-steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <button type="button" className="cube-step" aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                  <span className="cube-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="cube-name">{s.title}</span>
                  <span className="cube-text">{s.text}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="cube-card">
            <canvas ref={canvasRef} className="cube-canvas" role="img" aria-label="A cube of 27 blocks that opens to show its core, fills layer by layer, and closes." />
            <a ref={tagRef} className="cube-tag" href={named >= 0 ? blocks[named].href : undefined} data-on={named >= 0 ? '' : undefined} tabIndex={-1} aria-hidden="true">
              {named >= 0 && (
                <>
                  <span className="cube-tag-area">{blocks[named].area}</span>
                  <span>{blocks[named].label} <span className="cube-tag-go">→</span></span>
                </>
              )}
            </a>
            <p className="cube-hint" aria-hidden="true">Every block opens a page. Drag to turn.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
