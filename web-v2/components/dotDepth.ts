/* ═══════════ The dot field's depth ═══════════

   Liam, 2026-12-05: the dot grid looked flat — every dot the same ink at the
   same strength from the hero to the footer. Ramp's dots are strong in some
   places and gone in others. Spec:
   docs/superpowers/specs/2026-12-05-hero-still-and-dot-depth-design.md

   DEPTH is the look Liam picked by eye in a throwaway lab on the real page
   (spike e6fba7e, since removed). Change a value here and the whole site
   follows.

   The field is a strength per dot, 1 = the old flat 0.17 alpha, worked out
   from the page itself on every redraw: no section has to be marked up. */

export type DotDepth = {
  /** every dot, before anything else (1 = the old flat field) */
  strength: number;
  /** dots fade in from the top of the hero, as Ramp's do */
  heroFade: boolean;
  /** extra strength in a halo round the visuals and frames */
  bloom: number;
  /** how far the halo reaches, px */
  bloomReach: number;
  /** 0..1 — how much text dims the dots behind and around it */
  quiet: number;
  /** how far round text the calm spreads, px */
  quietReach: number;
  /** 0..1 — slow variation in strength from area to area */
  noise: number;
  /** px — how far every boundary wanders, so none is a straight line */
  wander: number;
  /** 0..1 — the strongest dots lean towards Signal blue */
  blue: number;
};

/* ⚠️ LIAM'S PICK, 2026-12-05 — from the lab, by eye (strength, reach, noise,
   blue), then the same day: "more visible around the edges of visual
   elements/frames, and faded behind and around text… no clear edge or line
   that shows where the dots stop… seamless, like paint." So the glow is
   stronger, the calm deeper and wider, and every boundary feathered and
   wandering. The grid scrolls with the page: the depth belongs to the page,
   so the dots travel with it. */
export const DEPTH: DotDepth = {
  strength: 0.5,
  /* OFF — Liam, 2026-12-05, same day: "the grid dots upper edge of the hero
     is weird — the dots are not filling everything up properly, even upon
     hover." The fade ran from nothing at the hero's top to full strength 45%
     of the way down an 820px hero: the whole band of title, line and buttons
     was nearly bare, with full-strength dots behind the see-through nav above
     it. The calm behind the title and the line already gives them room, and
     that one blends. */
  heroFade: false,
  bloom: 2.6,
  bloomReach: 320,
  quiet: 0.75,
  quietReach: 90,
  noise: 0.4,
  wander: 36,
  blue: 0.3,
};

/** Rects in viewport coordinates, read fresh for every redraw. */
export type Zones = { hero: DOMRect | null; visuals: DOMRect[]; text: DOMRect[] };

const VISUALS = "main [role=img], main figure, [data-dots=bloom]";
const TEXT = "main h1, main h2, main h3, main h4, main p, main li, main blockquote, footer p, footer li";

/** A frame: an opaque, rounded box of some size — a card, a panel, a tray. */
function isFrame(e: Element) {
  const r = e.getBoundingClientRect();
  if (r.width < 240 || r.height < 120) return false;
  const st = getComputedStyle(e);
  if (parseFloat(st.borderTopLeftRadius) < 10) return false;
  const m = st.backgroundColor.match(/[\d.]+/g);
  return !!m && (m.length < 4 || parseFloat(m[3]) > 0.5);
}

/** The elements are found again when the layout changes; their rects on every
    redraw. Visuals are the marked ones plus every frame, outermost only —
    no one has to tag a card for the dots to gather round it. */
export function findZoneElements() {
  const visible = (e: Element) => (e as HTMLElement).offsetParent !== null;
  const marked = [...document.querySelectorAll(VISUALS)];
  const frames = [...document.querySelectorAll("main div, main section, main article, main aside")].filter(isFrame);
  const all = [...new Set([...marked, ...frames])].filter(visible);
  const visuals = all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  const text = [...document.querySelectorAll(TEXT)].filter(
    (e) =>
      visible(e) &&
      !e.closest("[aria-hidden=true]") &&
      !visuals.some((v) => v.contains(e)), // text on a card sits on the card, not the dots
  );
  return { hero: document.getElementById("top"), visuals, text };
}

export function readZones(els: ReturnType<typeof findZoneElements>, h: number): Zones {
  const near = (r: DOMRect, pad: number) => r.bottom > -pad && r.top < h + pad && r.width > 0;
  return {
    hero: els.hero ? els.hero.getBoundingClientRect() : null,
    visuals: els.visuals.map((e) => e.getBoundingClientRect()).filter((r) => near(r, 500)),
    text: els.text.map((e) => e.getBoundingClientRect()).filter((r) => near(r, 200)),
  };
}

/* Smooth value noise, so strength drifts over a couple of hundred px rather
   than flickering dot to dot. Page coordinates, so it travels with the page. */
function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise2(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Distance from a point to a rect, 0 inside. */
function outside(x: number, y: number, r: DOMRect) {
  const dx = Math.max(r.left - x, 0, x - r.right);
  const dy = Math.max(r.top - y, 0, y - r.bottom);
  return Math.hypot(dx, dy);
}

/* Scratch, reused between redraws. */
let wobble = new Float32Array(0);
let glow = new Float32Array(0);
let calm = new Float32Array(0);

/**
 * Fill `out` (index c * rows + r) with each dot's strength.
 * Dot (c, r) sits at x = gap/2 + c*gap, y = gap/2 + r*gap - offY.
 *
 * ⚠️ NO EDGE ANYWHERE — Liam, 2026-12-05: "like paint". Three rules keep it so.
 *  - Every falloff is long and smooth, none is a step.
 *  - Every boundary is pushed in and out by a slow noise (`wander`), so no
 *    edge runs parallel to the box it comes from: blots, not rectangles.
 *  - Overlapping glows and calms blend (1 - (1-a)(1-b), max), so two cards
 *    side by side do not leave a brighter seam where their halos add.
 */
export function computeField(
  out: Float32Array,
  cols: number,
  rows: number,
  gap: number,
  offY: number,
  scrollY: number,
  cfg: DotDepth,
  z: Zones,
) {
  const n = cols * rows;
  if (wobble.length !== n) {
    wobble = new Float32Array(n);
    glow = new Float32Array(n);
    calm = new Float32Array(n);
  }
  const X = (c: number) => gap / 2 + c * gap;
  const Y = (r: number) => gap / 2 + r * gap - offY;
  const W = cfg.wander;
  const cellRange = (r: DOMRect, pad: number) => ({
    c0: Math.max(0, Math.floor((r.left - pad) / gap)),
    c1: Math.min(cols - 1, Math.ceil((r.right + pad) / gap)),
    r0: Math.max(0, Math.floor((r.top - pad + offY) / gap)),
    r1: Math.min(rows - 1, Math.ceil((r.bottom + pad + offY) / gap)),
  });
  /* The page row of the first screen row, so the dither travels with the
     page too: a dither tied to the screen would shimmer as you scroll. */
  const row0 = Math.round((scrollY - offY) / gap);
  const step = MAX / (LEVELS - 1);

  // 1. base strength with slow variation; the wobble every boundary uses
  for (let c = 0; c < cols; c++) {
    const x = X(c);
    for (let r = 0; r < rows; r++) {
      const i = c * rows + r;
      const py = Y(r) + scrollY;
      wobble[i] = W * (noise2(x / 140 + 17.3, py / 140 + 5.1) * 2 - 1);
      let m = cfg.strength;
      if (cfg.noise > 0) m *= 1 + cfg.noise * (noise2(x / 190, py / 190) * 2 - 1);
      out[i] = m;
      glow[i] = 0;
      calm[i] = 0;
    }
  }

  /* d → how far a dot is past a box's edge, wandering: 0 inside the box, and
     outside it the edge sits anywhere from 0 to 2W further out. */
  const past = (d: number, i: number) => Math.max(0, d + wobble[i] - W);

  // 2. a halo round each visual and frame, strongest at its edge
  if (cfg.bloom > 0) {
    const reach = cfg.bloomReach;
    for (const v of z.visuals) {
      const { c0, c1, r0, r1 } = cellRange(v, reach + 2 * W);
      for (let c = c0; c <= c1; c++) {
        for (let r = r0; r <= r1; r++) {
          const i = c * rows + r;
          const e = past(outside(X(c), Y(r), v), i);
          if (e >= reach) continue;
          const f = (1 - e / reach) ** 2.2;
          glow[i] = 1 - (1 - glow[i]) * (1 - f);
        }
      }
    }
  }

  // 3. calm behind and round text, feathered wide
  if (cfg.quiet > 0) {
    const reach = cfg.quietReach;
    for (const t of z.text) {
      const { c0, c1, r0, r1 } = cellRange(t, reach + 2 * W);
      for (let c = c0; c <= c1; c++) {
        for (let r = r0; r <= r1; r++) {
          const i = c * rows + r;
          const e = past(outside(X(c), Y(r), t), i);
          if (e >= reach) continue;
          const f = 1 - smooth(e / reach);
          if (f > calm[i]) calm[i] = f;
        }
      }
    }
  }

  // 4. the hero: nothing at its top edge, full strength ~45% of the way down
  const fade = cfg.heroFade && z.hero ? z.hero : null;
  const band = fade ? fade.height * 0.45 : 0;

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const i = c * rows + r;
      let m = out[i] + cfg.bloom * cfg.strength * glow[i];
      m *= 1 - cfg.quiet * calm[i];
      if (fade) {
        const y = Y(r);
        if (y >= fade.top) m *= smooth((y - fade.top + wobble[i] * 1.5) / band);
      }
      // dither across one level, so no gradient shows as contour lines
      out[i] = m + (hash(c, r + row0) - 0.5) * step;
    }
  }
}

/* Drawing in fills grouped by strength, not one per dot: strength is
   quantised into LEVELS steps over 0..MAX — fine enough (and dithered above)
   that a long gradient never shows as bands. */
export const LEVELS = 129;
export const MAX = 4;
export const levelOf = (m: number) => Math.max(0, Math.min(LEVELS - 1, Math.round((m / MAX) * (LEVELS - 1))));
export const strengthOf = (level: number) => (level / (LEVELS - 1)) * MAX;

const SIGNAL = [27, 77, 255];
/** "r, g, b" for a level: ink, leaning to Signal as strength rises past 1. */
export function rgbOf(level: number, ink: string, blue: number) {
  if (blue <= 0) return ink;
  const t = smooth((strengthOf(level) - 1) / 1.5) * blue;
  if (t <= 0) return ink;
  const i = ink.split(",").map((n) => parseFloat(n));
  return i.map((v, k) => Math.round(v + (SIGNAL[k] - v) * t)).join(", ");
}
