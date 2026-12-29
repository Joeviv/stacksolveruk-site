// File: src/data/heroScene.ts
// The layered home hero: one scene split into depth layers.
// Swapping the art needs no code change: replace the files below (same names), or edit `src` here.
// All layers share ONE canvas (same aspect, same framing, pixel-aligned), so they line up 1:1,
// and the screens, given in % of that canvas, stay on the art at any screen size.
// A higher-resolution export with the same aspect only needs the files replaced; a different
// aspect also needs `aspect` below.

export type HeroLayer = {
  /** Stable id. */
  id: string;
  /** Image in /public. Every layer is decorative (alt=""). The FIRST layer must be opaque and fill the canvas. */
  src?: string;
  /** A text layer instead of an image: the giant wordmark that sits between the room and the desk. Decorative. */
  text?: string;
  /** Vertical position of a text layer's baseline, in % of the canvas. */
  textBaseline?: number;
  /** Optional responsive sources, e.g. '/images/hero/layer-bg-1376.webp 1376w, /images/hero/layer-bg.webp 2752w'. */
  srcSet?: string;
  /** 0 = infinitely far (never moves) … 1 = nearest to the camera (moves and zooms the most). */
  depth: number;
  /** Fade the layer out as the camera passes it (the foreground desk). */
  fadeOut?: boolean;
};

/** A point on the canvas, in % (0–100): [x, y]. */
export type HeroPoint = [number, number];

export type HeroScreenConfig = {
  /** Area id from serviceGuide.ts AREAS. Links to /#area-<id>, which selects that area on the home. Checked at build time. */
  area: string;
  /** The monitor's glass, in % of the canvas, clockwise from top left: [TL, TR, BR, BL]. Measured on the 2752 px plate. */
  corners: [HeroPoint, HeroPoint, HeroPoint, HeroPoint];
  /** How many of the area's services fit on this screen (2 or 3). */
  lines: number;
  /** Optional CSS clip-path, in the screen's own box, for a corner hidden behind something in front of it. */
  clip?: string;
};

/** A box on the canvas, in % (0–100). */
export type HeroBox = { x: number; y: number; w: number; h: number };

/**
 * A bundle of faint lines that carries light into one monitor, in the canvas's own units (aspect: 1376 × 768).
 * `path` = start, two control points, end (at the monitor). `spread` = gap between lines at the start; they close up at the end.
 */
export type HeroFlow = {
  path: [HeroPoint, HeroPoint, HeroPoint, HeroPoint];
  lines: number;
  spread: number;
  tone: 'olive' | 'gold' | 'sky';
  /** Seconds a pulse takes to travel the line, and its head start. */
  seconds: number;
  offset: number;
  /** Starts at the security key plugged into the laptop: the main stream, drawn on the desk's layer, in front of the laptop. */
  fromKey?: boolean;
};

export const HERO_SCENE = {
  /** Canvas size of every layer, in pixels (only the ratio matters). */
  aspect: [1376, 768] as [number, number],
  /** Point the camera dollies towards, in % of the canvas: the centre of the monitor wall. */
  focus: { x: 26, y: 31 },
  /** Which part of the canvas to keep in view when the screen crops it (phones, ultra-wide). */
  anchor: { x: 30, y: 50 },
  layers: [
    // Far: the room, the monitor wall and London through the window (opaque).
    {
      id: 'bg',
      src: '/images/hero/layer-bg-1376.webp',
      srcSet: '/images/hero/layer-bg-1376.webp 1376w, /images/hero/layer-bg.webp 2752w',
      depth: 0.5,
    },
    // Middle: the giant wordmark, in front of the room and behind the desk (the laptop overlaps it).
    { id: 'word', text: 'STACKSOLVER UK', textBaseline: 52, depth: 0.72, fadeOut: true },
    // Near: the desk with laptop, security key and mug (transparent around it).
    {
      id: 'fg',
      src: '/images/hero/layer-fg-1376.webp',
      srcSet: '/images/hero/layer-fg-1376.webp 1376w, /images/hero/layer-fg.webp 2752w',
      depth: 1,
      fadeOut: true,
    },
  ] as HeroLayer[],
  /** The screens and the glow ride on this layer, so they move with the wall. */
  screenLayer: 'bg',
  /** Soft light drawn in code over the monitor wall (no image). */
  glow: { x: 12.7, y: 19.9, w: 26.6, h: 21.8 } as HeroBox,
  /** The gold contact of the security key, in canvas units: it glows, and the main stream starts here. */
  key: { x: 735.5, y: 639 },
  /** Data in motion: from the city, through the windows, into the monitor wall. Decorative and quiet. */
  flows: [
    // Tower Bridge and the river → the top right monitor.
    { path: [[1376, 262], [1080, 330], [800, 120], [541, 212]], lines: 5, spread: 7, tone: 'gold', seconds: 11, offset: 0 },
    // The Shard → the bottom right monitor.
    { path: [[1010, 300], [850, 330], [700, 270], [541, 286]], lines: 4, spread: 5, tone: 'sky', seconds: 9, offset: 3 },
    // High over the city, along the ceiling → the big centre screen, from above.
    { path: [[1376, 96], [980, 150], [520, 30], [392, 176]], lines: 5, spread: 8, tone: 'olive', seconds: 13, offset: 5 },
    // Same way, further → the top left monitor.
    { path: [[1376, 40], [900, 96], [300, 10], [246, 158]], lines: 3, spread: 7, tone: 'sky', seconds: 15, offset: 9 },
    // From the left of the room → the bottom left monitor.
    { path: [[-20, 420], [70, 410], [90, 285], [176, 282]], lines: 4, spread: 6, tone: 'olive', seconds: 8, offset: 2 },
    // From the security key → centre, bottom right, top right and top left monitors.
    { path: [[735.5, 639], [600, 560], [560, 330], [392, 236]], lines: 5, spread: 9, tone: 'olive', seconds: 6, offset: 0, fromKey: true },
    { path: [[735.5, 639], [660, 520], [690, 360], [541, 288]], lines: 3, spread: 8, tone: 'sky', seconds: 5, offset: 2, fromKey: true },
    { path: [[735.5, 639], [800, 420], [730, 170], [541, 214]], lines: 5, spread: 9, tone: 'gold', seconds: 7, offset: 4, fromKey: true },
    { path: [[735.5, 639], [560, 600], [470, 60], [246, 172]], lines: 3, spread: 8, tone: 'sky', seconds: 8, offset: 1, fromKey: true },
  ] as HeroFlow[],
  /** When the camera arrives, each monitor switches on as one service area. Order = keyboard order.
      Corners measured on fondo_sin_escritorio_2x.jpg (2752 × 1535) at the inner edge of the bezel. */
  screens: [
    // The big centre screen of the wall (its lowest strip is behind the desk monitors, so it stops above them).
    { area: 'cyber', lines: 3, corners: [[22.64, 22.35], [33.29, 24.3], [33.29, 40.2], [22.64, 40.2]] },
    // Wall, left column.
    { area: 'governance', lines: 3, corners: [[12.83, 20.2], [22.17, 22.02], [22.17, 31.14], [12.83, 30.16]] },
    // Its bottom right corner is behind the desk monitors.
    { area: 'risk', lines: 3, corners: [[12.83, 31.47], [22.2, 32.12], [22.2, 41.5], [12.83, 41.5]],
      clip: 'polygon(0 0, 100% 0, 100% 86%, 67% 86%, 67% 100%, 0 100%)' },
    // Wall, right column.
    { area: 'compliance', lines: 2, corners: [[33.58, 24.56], [39.32, 25.6], [39.32, 32.77], [33.58, 32.25]] },
    // Its bottom left corner is behind a desk monitor.
    { area: 'hr', lines: 2, corners: [[33.54, 33.42], [39.32, 33.68], [39.32, 41.24], [33.54, 41.24]],
      clip: 'polygon(0 0, 100% 0, 100% 100%, 22% 100%, 22% 86%, 0 86%)' },
    // The left one of the dual monitors on the desk in front of the wall.
    { area: 'systems', lines: 2, corners: [[19.4, 40.65], [24.42, 40.59], [24.24, 47.75], [19.22, 47.69]] },
  ] as HeroScreenConfig[],
};
