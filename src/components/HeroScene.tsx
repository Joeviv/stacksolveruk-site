// File: src/components/HeroScene.tsx
// Home hero: one scene split into depth layers (src/data/heroScene.ts).
// Scrolling dollies the camera into the scene and towards the monitor wall; the mouse tilts it a little (desktop).
// Once close to the wall, its monitors switch on, one service area each; every screen is a link to that area.
// Transform and opacity only, one requestAnimationFrame per change, passive listeners, layout read once per frame.
// Phones and portrait tablets: scroll only, the areas as a list. Reduced motion and no JavaScript: still scene, list.
import React, { useEffect, useMemo, useRef } from 'react';
import type { HeroBox, HeroFlow, HeroLayer, HeroPoint } from '../data/heroScene';
import type { Motif } from '../data/serviceGuide';
import ServiceArt from './ServiceArt';
import './HeroScene.css';

/** A screen as the page passes it in: the area, its link, its one-line hint, its drawing and where the glass is. */
export type HeroScreen = {
  id: string;
  href: string;
  label: string;
  hint: string;
  motif: Motif;
  corners: [HeroPoint, HeroPoint, HeroPoint, HeroPoint];
  clip?: string;
};

type Props = {
  aspect: [number, number];
  focus: { x: number; y: number };
  anchor: { x: number; y: number };
  layers: HeroLayer[];
  screenLayer: string;
  glow?: HeroBox;
  flows?: HeroFlow[];
  /** Where the security key is, in canvas units. */
  keySpot?: { x: number; y: number };
  screens: HeroScreen[];
};

const DOLLY = 0.62; // how far the camera travels: scale = 1 / (1 - zoom * DOLLY * depth)
const PAN = 0.6; // share of the way the wall travels towards the centre of the screen
const SHIFT = 26; // px the nearest layer moves with the mouse
const EASE = 0.08; // mouse smoothing per frame
const ZOOM_END = 0.72; // share of the scroll runway spent travelling
const REVEAL_FROM = 0.6; // the screens switch on between these two points of the runway
const REVEAL_TO = 0.8;
const SCREEN_FOCUS_AT = 0.86; // where a keyboard user is taken when a screen gets focus
const DESIGN_PX = 2752; // a screen is laid out at its size on a canvas this wide, then mapped onto its glass
const BLEED = 0.03; // layers overhang the canvas by 3 % per side (HeroScene.css)
// Keep in step with HeroScene.css: where the screens replace the list.
const WALL_MODE = '(min-width: 768px) and (min-aspect-ratio: 6/5)';
const REDUCE = '(prefers-reduced-motion: reduce)';

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (v: number) => v * v * (3 - 2 * v);
const maxScale = (depth: number) => 1 / (1 - DOLLY * depth);
// A layer is laid out at its final zoom and scaled down, so it is sharp when the camera arrives.
// Layers that fade out on the way stay at 1 (no point paying for pixels nobody sees).
const rasterScale = (layer: HeroLayer) => (layer.fadeOut ? 1 : maxScale(layer.depth));
// `sizes` for a layer's srcset, from its real layout width (HeroScene.css: 106 % of the canvas × --k).
// Wall mode: the canvas is at least the viewport width, and up to ~4 % wider on 16:10 screens, so the layer the
// camera travels into (bg, k ≈ 1.45) asks for ~160vw and the desk (fg, fades out, k = 1) for ~110vw: desktops
// keep the 2752 px plates and stay sharp at the end of the zoom. Phones and portrait tablets (no wall, the scene
// sits behind the headline and the list) ask for 100vw: a phone up to 458 px wide gets the 1376 px plates even
// at DPR 3 (129 KB instead of 287 KB); a portrait tablet at DPR 2 still gets the 2752 px ones.
const layerSizes = (layer: HeroLayer) =>
  `${WALL_MODE} ${Math.round(106 * rasterScale(layer) * 1.04)}vw, 100vw`;

// Size of a screen's own box: its glass measured on a DESIGN_PX-wide canvas (mean of opposite edges).
const designBox = (c: HeroScreen['corners'], aspect: [number, number]) => {
  const sx = DESIGN_PX / 100, sy = (DESIGN_PX * aspect[1]) / aspect[0] / 100;
  const len = (a: HeroPoint, b: HeroPoint) => Math.hypot((b[0] - a[0]) * sx, (b[1] - a[1]) * sy);
  return { w: (len(c[0], c[1]) + len(c[3], c[2])) / 2, h: (len(c[0], c[3]) + len(c[1], c[2])) / 2 };
};

// CSS matrix3d that maps the box (0,0)–(w,h) onto four points (TL, TR, BR, BL), with perspective
// (square-to-quad projective map, Heckbert 1989). transform-origin must be 0 0.
const homography = (w: number, h: number, q: number[]) => {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let g = 0, k = 0;
  const det = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) {
    if (Math.abs(det) < 1e-9) return null;
    g = (dx3 * dy2 - dx2 * dy3) / det;
    k = (dx1 * dy3 - dx3 * dy1) / det;
  }
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(6)).join(',')})`;
};

// Faint bundles of lines with pulses of light running along them, towards the monitors (heroScene.ts `flows`).
// Inside the room's layer, so they follow the camera. CSS moves the pulses; nothing runs per frame here.
const TONES = { olive: '#b5ca6c', gold: '#f0d48a', sky: '#9fd0dc' };
const curve = (f: HeroFlow, k: number) => {
  // Line k of the bundle: apart at the start, almost together at the monitor. From the key they start as one and open out.
  const off = (k - (f.lines - 1) / 2) * f.spread;
  const [a, b, c, d] = f.path;
  if (f.fromKey) return `M${a[0]} ${a[1]}C${b[0] + off * 1.5} ${b[1] + off * 0.6} ${c[0] + off} ${c[1] + off} ${d[0]} ${(d[1] + off * 0.35).toFixed(1)}`;
  return `M${a[0]} ${a[1] + off}C${b[0]} ${b[1] + off} ${c[0]} ${c[1] + off * 0.7} ${d[0]} ${(d[1] + off * 0.35).toFixed(1)}`;
};
const Flows = React.memo(function Flows({ aspect, flows, id, spot }: { aspect: [number, number]; flows: HeroFlow[]; id: string; spot?: { x: number; y: number } }) {
  return (
    <svg className={spot ? 'hero-flows hero-flows-key' : 'hero-flows'} viewBox={`0 0 ${aspect[0]} ${aspect[1]}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        {flows.map((f, i) => (
          <linearGradient key={i} id={`hero-flow-${id}-${i}`} gradientUnits="userSpaceOnUse" x1={f.path[0][0]} y1={f.path[0][1]} x2={f.path[3][0]} y2={f.path[3][1]}>
            <stop offset="0" stopColor={TONES[f.tone]} stopOpacity={f.fromKey ? 1 : 0} />
            <stop offset="0.3" stopColor={TONES[f.tone]} stopOpacity={f.fromKey ? 1 : 0.55} />
            <stop offset="1" stopColor={TONES[f.tone]} stopOpacity="1" />
          </linearGradient>
        ))}
      </defs>
      {flows.map((f, i) => (
        <g key={i} stroke={`url(#hero-flow-${id}-${i})`} fill="none" strokeLinecap="round">
          <path className="hero-flow-band" d={curve(f, (f.lines - 1) / 2)} strokeWidth={f.spread * f.lines * 0.55} />
          {Array.from({ length: f.lines }, (_, k) => (
            <React.Fragment key={k}>
              <path className="hero-flow-line" d={curve(f, k)} />
              {(f.fromKey ? ['hero-flow-pulse hero-flow-halo', 'hero-flow-pulse'] : ['hero-flow-pulse']).map((c) => (
                <path
                  key={c}
                  className={c}
                  d={curve(f, k)}
                  pathLength={100}
                  style={{ animationDuration: `${f.seconds}s`, animationDelay: `${-(f.offset + ((k * 2.618) % f.lines) * (f.seconds / f.lines)).toFixed(2)}s` }}
                />
              ))}
            </React.Fragment>
          ))}
        </g>
      ))}
      {spot && (
        <g className="hero-key">
          <ellipse cx={spot.x} cy={spot.y} rx={26} ry={15} className="hero-key-light" />
          <ellipse cx={spot.x} cy={spot.y} rx={30} ry={17} className="hero-key-ring" />
          <ellipse cx={spot.x} cy={spot.y} rx={30} ry={17} className="hero-key-ring hero-key-ring-2" />
          <ellipse cx={spot.x} cy={spot.y} rx={6.4} ry={3.6} className="hero-key-disc" />
        </g>
      )}
    </svg>
  );
});

export default function HeroScene({ aspect, focus, anchor, layers, screenLayer, glow, flows, keySpot, screens }: Props) {
  const cityFlows = useMemo(() => (flows ?? []).filter((f) => !f.fromKey), [flows]);
  const keyFlows = useMemo(() => (flows ?? []).filter((f) => f.fromKey), [flows]);
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const screenRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progress = useRef(0);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const copy = copyRef.current;
    const cue = cueRef.current;
    if (!root || !stage || !scene || !copy) return;

    const mqReduce = window.matchMedia(REDUCE);
    const mqWall = window.matchMedia(WALL_MODE);
    const mqMouse = window.matchMedia('(hover: hover) and (pointer: fine)');
    const ks = layers.map(rasterScale);
    const screenIndex = layers.findIndex((l) => l.id === screenLayer);
    const boxes = screens.map((sc) => designBox(sc.corners, aspect));
    const base = layers[0]; // opaque: the one that must always cover the stage

    let raf = 0;
    let inView = true;
    // Geometry, measured on resize only (no transforms involved): stage, sticky offset, canvas box, focus point.
    const g = { vw: 1, vh: 1, top: 0, l: 0, t: 0, r: 0, b: 0, fx: 0, fy: 0, bw: 1, bh: 1 };
    let tx = 0, ty = 0, cx = 0, cy = 0; // mouse: target and current, -1…1
    let revealOn: boolean | null = null;
    let copyOn: boolean | null = null;

    const measure = () => {
      g.vw = stage.clientWidth || 1;
      g.vh = stage.clientHeight || 1;
      g.top = parseFloat(getComputedStyle(stage).top) || 0;
      const sw = scene.offsetWidth, sh = scene.offsetHeight;
      const bw = sw * (1 + 2 * BLEED), bh = sh * (1 + 2 * BLEED);
      g.l = scene.offsetLeft - sw * BLEED;
      g.t = scene.offsetTop - sh * BLEED;
      g.r = g.l + bw;
      g.b = g.t + bh;
      g.bw = bw;
      g.bh = bh;
      g.fx = g.l + (bw * focus.x) / 100;
      g.fy = g.t + (bh * focus.y) / 100;
    };

    // Pan towards the centre, but never so far that the opaque layer uncovers an edge.
    const pan = (z: number, s: number, margin: number, f: number, lo: number, hi: number, view: number) => {
      const want = z * PAN * (view / 2 - f);
      const max = -(f + (lo - f) * s) - margin;
      const min = view - f - (hi - f) * s + margin;
      return min > max ? 0 : clamp(want, min, max);
    };

    const reset = () => {
      layerRefs.current.forEach((el) => {
        if (!el) return;
        el.style.transform = '';
        el.style.opacity = '';
      });
      screenRefs.current.forEach((el) => el && (el.style.transform = ''));
      root.style.removeProperty('--reveal');
      delete root.dataset.reveal;
      copy.style.opacity = '';
      copy.style.transform = '';
      delete copy.dataset.hidden;
      if (cue) cue.style.opacity = '';
      revealOn = copyOn = null;
    };

    const frame = () => {
      raf = 0;
      if (mqReduce.matches) {
        reset();
        return;
      }
      const wallMode = mqWall.matches;
      const mouse = wallMode && mqMouse.matches;

      // One layout read per frame, before any write.
      const r = root.getBoundingClientRect();
      const p = clamp((g.top - r.top) / Math.max(1, r.height - g.vh));
      progress.current = p;
      const z = smooth(clamp(p / ZOOM_END));

      if (!mouse) tx = ty = 0;
      cx += (tx - cx) * EASE;
      cy += (ty - cy) * EASE;
      if (Math.abs(tx - cx) < 0.0005) cx = tx;
      if (Math.abs(ty - cy) < 0.0005) cy = ty;

      const s0 = 1 / (1 - z * DOLLY * base.depth);
      const m0 = base.depth * SHIFT;
      const px = pan(z, s0, m0, g.fx, g.l, g.r, g.vw);
      const py = pan(z, s0, m0 * 0.6, g.fy, g.t, g.b, g.vh);

      const near = (1 - smooth(clamp((z - 0.35) / 0.45))).toFixed(3); // the desk and the wordmark
      layers.forEach((layer, i) => {
        const el = layerRefs.current[i];
        if (!el) return;
        const s = 1 / (1 - z * DOLLY * layer.depth);
        const dx = px - cx * layer.depth * SHIFT;
        const dy = py - cy * layer.depth * SHIFT * 0.6;
        el.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${(s / ks[i]).toFixed(4)})`;
        if (layer.fadeOut) el.style.opacity = near;
        if (i === screenIndex && wallMode) {
          // Each screen is fitted to where this layer puts its glass now: the corners go through the same
          // zoom (around the focus), pan and mouse shift, then a homography maps the screen's own box onto them.
          // The screen is not scaled as a bitmap, so its text stays sharp.
          const fx = (g.bw * focus.x) / 100, fy = (g.bh * focus.y) / 100;
          screens.forEach((sc, j) => {
            const el = screenRefs.current[j];
            if (!el) return;
            const q = sc.corners.flatMap(([x, y]) => [
              fx + ((g.bw * x) / 100 - fx) * s + dx,
              fy + ((g.bh * y) / 100 - fy) * s + dy,
            ]);
            const m = homography(boxes[j].w, boxes[j].h, q);
            if (m) el.style.transform = m;
          });
        }
      });

      const reveal = wallMode ? clamp((p - REVEAL_FROM) / (REVEAL_TO - REVEAL_FROM)) : 0;
      root.style.setProperty('--reveal', reveal.toFixed(3));
      const on = reveal > 0.5;
      if (on !== revealOn) {
        root.dataset.reveal = on ? 'on' : 'off';
        revealOn = on;
      }

      // The headline steps back as the camera moves in; the list of areas (phones) stays.
      const fade = clamp(1 - p / (wallMode ? 0.28 : 0.4));
      copy.style.opacity = fade.toFixed(3);
      copy.style.transform = fade < 1 ? `translate3d(0,${((1 - fade) * 24).toFixed(1)}px,0)` : '';
      const visible = fade > 0.15;
      if (visible !== copyOn) {
        if (visible) delete copy.dataset.hidden;
        else copy.dataset.hidden = 'true';
        copyOn = visible;
      }
      if (cue) cue.style.opacity = clamp(1 - p / 0.08).toFixed(3);

      if (cx !== tx || cy !== ty) raf = requestAnimationFrame(frame);
    };

    const schedule = () => {
      if (!raf && inView) raf = requestAnimationFrame(frame);
    };
    const onResize = () => {
      measure();
      schedule();
    };
    const onPointer = (e: PointerEvent) => {
      if (!inView || e.pointerType !== 'mouse' || !mqWall.matches || !mqMouse.matches) return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      schedule();
    };
    const onLeave = () => {
      tx = ty = 0;
      schedule();
    };
    const onModeChange = () => {
      measure();
      if (mqReduce.matches) reset();
      schedule();
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      root.dataset.inview = String(inView); // the pulses rest while the hero is off screen
      if (inView) schedule();
    });
    io.observe(root);
    const ro = new ResizeObserver(onResize);
    ro.observe(stage);

    // The lines of light wait for the photograph: on a slow connection they would float over black.
    const photo = layerRefs.current[0]?.querySelector('img');
    const ready = () => {
      root.dataset.ready = 'true';
    };
    if (photo) photo.decode().then(ready, ready);
    else ready();

    measure();
    frame();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('blur', onLeave);
    document.documentElement.addEventListener('mouseleave', onLeave);
    [mqReduce, mqWall, mqMouse].forEach((mq) => mq.addEventListener('change', onModeChange));

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('blur', onLeave);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      [mqReduce, mqWall, mqMouse].forEach((mq) => mq.removeEventListener('change', onModeChange));
    };
  }, [layers, screenLayer, screens, aspect, focus.x, focus.y]);

  // Keyboard: focusing a screen brings the camera to the wall; focusing the headline links brings it back.
  const jumpTo = (share: number) => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage || window.matchMedia(REDUCE).matches) return;
    const r = root.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const y = window.scrollY + r.top - top + (r.height - stage.clientHeight) * share;
    window.scrollTo({ top: Math.round(y), behavior: 'instant' as ScrollBehavior });
  };
  const onScreenFocus = () => {
    if (progress.current < REVEAL_TO) jumpTo(SCREEN_FOCUS_AT);
  };
  // On the home page the area is chosen in place (HomeExperience listens); the href still works anywhere else,
  // in a new tab, and without JavaScript.
  const selectArea = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('guide:select', { detail: id }));
  };
  const onCopyFocus = () => {
    if (progress.current > 0.2) jumpTo(0);
  };

  const sceneStyle = {
    '--ar-w': aspect[0],
    '--ar-h': aspect[1],
    '--fxn': focus.x,
    '--fyn': focus.y,
    '--axn': anchor.x,
    '--ayn': anchor.y,
  } as React.CSSProperties;

  return (
    <section ref={rootRef} className="hero" aria-labelledby="hero-title" style={sceneStyle}>
      <div ref={stageRef} className="hero-stage">
        {/* Headline first in the DOM: what a reader, a crawler and the Tab key meet first. Painted above the scene. */}
        <div className="hero-bottom">
          <div ref={copyRef} className="hero-copy" onFocus={onCopyFocus}>
            <p className="hero-eyebrow">StackSolver UK · Brighton</p>
            <h1 id="hero-title" className="hero-title">
              Cyber security, handled calmly.
            </h1>
            <p className="hero-lede">
              An independent cyber security, governance, risk and compliance consultancy in Brighton, working with
              organisations across the United Kingdom, Europe and the United States.
            </p>
            <div className="hero-actions">
              <a href="/services/" className="hero-btn hero-btn-primary">
                Explore our services <span aria-hidden="true">→</span>
              </a>
              <a href="/contact/" className="hero-btn hero-btn-ghost">
                Contact us
              </a>
            </div>
          </div>
          <ul className="hero-list" aria-label="Where to start">
            {screens.map((sc) => (
              <li key={sc.id}>
                <a href={sc.href} className="hero-chip" onClick={selectArea(sc.id)}>
                  {sc.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div ref={sceneRef} className="hero-scene">
          {layers.map((layer, i) => (
            <div
              key={layer.id}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              className="hero-layer"
              data-layer={layer.id}
              style={{ '--k': rasterScale(layer).toFixed(4) } as React.CSSProperties}
            >
              {layer.text ? (
                <div
                  className="hero-word"
                  aria-hidden="true"
                  style={{ '--bl': layer.textBaseline ?? 50 } as React.CSSProperties}
                >
                  {layer.text}
                </div>
              ) : (
                <img
                  src={layer.src}
                  srcSet={layer.srcSet}
                  sizes={layer.srcSet ? layerSizes(layer) : undefined}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  decoding="async"
                  fetchPriority="high"
                />
              )}
              {layer.id === screenLayer && cityFlows.length > 0 && <Flows id="city" aspect={aspect} flows={cityFlows} />}
              {keySpot && i === layers.length - 1 && <Flows id="key" aspect={aspect} flows={keyFlows} spot={keySpot} />}
              {layer.id === screenLayer && glow && (
                <div
                  className="hero-glow"
                  aria-hidden="true"
                  style={{ left: `${glow.x}%`, top: `${glow.y}%`, width: `${glow.w}%`, height: `${glow.h}%` }}
                />
              )}
            </div>
          ))}
          <ul className="hero-screens" aria-label="Service areas on the monitor wall">
            {screens.map((sc, j) => {
              const box = designBox(sc.corners, aspect);
              return (
                <li key={sc.id}>
                  <a
                    ref={(el) => {
                      screenRefs.current[j] = el;
                    }}
                    href={sc.href}
                    aria-label={`${sc.label}: ${sc.hint}`}
                    className="hero-screen"
                    data-size={box.w < 200 ? 's' : box.h > 220 ? 'l' : 'm'}
                    data-clipped={sc.clip ? '' : undefined}
                    style={{ width: `${box.w.toFixed(1)}px`, height: `${box.h.toFixed(1)}px`, clipPath: sc.clip, '--j': j } as React.CSSProperties}
                    onFocus={onScreenFocus}
                    onClick={selectArea(sc.id)}
                  >
                    {/* The same card as "What do you need to solve?" below: title, one line, the area's drawing. */}
                    <span className="hero-screen-ui">
                      <ServiceArt motif={sc.motif} seedKey={`hero-${sc.id}`} className="hero-screen-art" />
                      <span className="hero-screen-title">{sc.label}</span>
                      <span className="hero-screen-hint">{sc.hint}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="hero-scrim" aria-hidden="true" />

        <div ref={cueRef} className="hero-cue" aria-hidden="true">
          <span>Scroll to step inside</span>
          <span className="hero-cue-line" />
        </div>
      </div>
    </section>
  );
}
