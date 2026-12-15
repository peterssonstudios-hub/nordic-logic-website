/**
 * Builds the "How it works" map as ONE continuous pen stroke.
 *
 * SVG cannot vary stroke width along a path, so a real pen stroke has to be a
 * filled outline rather than a stroked line. This module produces both:
 *   - a centreline (used for the reveal mask, and for measuring where each
 *     step's loop finishes so its text can be timed to it)
 *   - an outline of that centreline with a width profile, which is what is
 *     actually painted
 *
 * The loops are generated rather than hand-drawn so they can size themselves to
 * the text they encircle, and each carries a seeded character so no two match.
 */

export type Pt = { x: number; y: number };
export type Box = { cx: number; cy: number; hw: number; hh: number };

/** deterministic per-loop noise — same layout always yields the same drawing */
function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const TAU = Math.PI * 2;
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/**
 * 1D value noise — smooth, seeded, and non-repeating over any span we use.
 *
 * This is the whole reason the previous stroke read as machine-made: it varied
 * its width with a sine. A sine has a period, and the eye finds a period
 * instantly. A hand has drift, not a period.
 */
function noise1(seed: number) {
  const table: number[] = [];
  const r = rng(seed);
  for (let i = 0; i < 128; i++) table.push(r());
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const s = f * f * (3 - 2 * f); // smoothstep, so the result is C1
    const a = table[((i % 128) + 128) % 128];
    const b = table[(((i + 1) % 128) + 128) % 128];
    return a + (b - a) * s;
  };
}

/** fractal sum: most of the movement slow, a little of it fast. 0–1. */
function fbm(n: (x: number) => number, x: number) {
  return 0.6 * n(x) + 0.27 * n(x * 2.7 + 11.3) + 0.13 * n(x * 6.1 + 41.7);
}

/**
 * A hand-circled loop around a box. Enters at `from` (π = left, 0 = right),
 * travels clockwise for `turns` revolutions and leaves on the opposite side at
 * 1.5 turns, so the overshoot past a full circuit reads as the way people
 * actually circle something.
 */
type LoopOpts = {
  /** spiral outwards over the circuit, for the double circle */
  grow?: number;
  step?: number;
  /** π = enter on the left, 0 = enter on the right */
  from?: number;
  padX?: number;
  padY?: number;
};

function loop(box: Box, seed: number, turns: number, o: LoopOpts = {}): Pt[] {
  const { grow = 0, step = 0.09, from = Math.PI } = o;
  const rand = rng(seed);
  const n = noise1(seed * 7 + 3);
  const padX = o.padX ?? 22 + rand() * 10;
  const padY = o.padY ?? 14 + rand() * 8;
  const rx = box.hw + padX;
  const ry = box.hh + padY;

  const tilt = (rand() - 0.5) * 0.16;
  const noiseOffset = rand() * 30;
  // A hand does not pivot around a fixed point. Letting the centre migrate over
  // the circuit is what stops the second pass of the double circle from landing
  // exactly on the first, and what keeps a single loop from closing perfectly.
  const driftX = (rand() - 0.5) * 10;
  const driftY = (rand() - 0.5) * 7;

  const pts: Pt[] = [];
  const end = from + TAU * turns;
  for (let a = from; a <= end + 1e-6; a += step) {
    const u = (a - from) / (TAU * turns); // 0–1 through the circuit
    const spiral = 1 + grow * u;
    const r = (0.985 + 0.05 * fbm(n, a * 0.9 + noiseOffset)) * spiral;
    const ex = Math.cos(a) * rx * r;
    const ey = Math.sin(a) * ry * r;
    pts.push({
      x: box.cx + driftX * u + ex * Math.cos(tilt) - ey * Math.sin(tilt),
      y: box.cy + driftY * u + ex * Math.sin(tilt) + ey * Math.cos(tilt),
    });
  }
  return pts;
}

/** Catmull-Rom through waypoints, sampled into a dense polyline */
function through(points: Pt[], per = 18): Pt[] {
  if (points.length < 2) return points;
  const p = [points[0], ...points, points[points.length - 1]];
  const out: Pt[] = [];
  for (let i = 1; i < p.length - 2; i++) {
    const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push({
        x:
          0.5 *
          (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

export type BuildResult = {
  /** the single unbroken centreline */
  centre: string;
  /** the filled brush shape drawn from it */
  outline: string;
  /** 0–1 position along the centreline where each step's loop completes */
  marks: number[];
};

/** running arc length along a polyline */
function lengths(pts: Pt[]) {
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    cum[i] = cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return cum;
}

/**
 * @param boxes  one per step, in the same coordinate space as the scene
 * @param wide   true for the 3x2 map, false for the stacked column
 * @param w      scene width, used to route connectors around the outside
 */
export function buildMap(boxes: Box[], wide: boolean, w: number): BuildResult {
  const pts: Pt[] = [];
  const loopEndIndex: number[] = [];

  // a short lead-in tail, so the stroke starts like a pen touching down
  const first = boxes[0];
  pts.push(
    ...through([
      { x: first.cx - first.hw - 96, y: first.cy + 26 },
      { x: first.cx - first.hw - 58, y: first.cy + 8 },
      { x: first.cx - first.hw - 24, y: first.cy },
    ]),
  );

  boxes.forEach((box, i) => {
    // the last step is circled twice — the map arrives at the money and
    // underlines it
    const last = i === boxes.length - 1;
    const turns = last ? 2.5 : 1.5;
    // Stacked column: each loop starts on the side the previous one finished,
    // so the stroke descends on one side and enters the next loop there. The
    // narrow column has no room for a turn-back, and a reversal makes a point.
    const from = wide || i % 2 === 0 ? Math.PI : 0;
    pts.push(...loop(box, i * 37 + 11, turns, { grow: last ? 0.1 : 0, from }));
    loopEndIndex.push(pts.length - 1);

    const next = boxes[i + 1];
    if (!next) return;

    const exit = pts[pts.length - 1];
    const nextFrom = wide || (i + 1) % 2 === 0 ? Math.PI : 0;
    const entry =
      nextFrom === 0
        ? { x: next.cx + next.hw + 26, y: next.cy }
        : { x: next.cx - next.hw - 26, y: next.cy };

    if (!wide) {
      const rand = rng(i * 53 + 7);
      // exit and entry are on the same side, so the run down is a plain
      // descent past the sentence — no crossing, no turn-back
      const right = exit.x > box.cx;
      const chan = right ? w - 8 - rand() * 8 : 8 + rand() * 8;
      pts.push(
        ...through([
          exit,
          { x: chan, y: box.cy + box.hh + 18 },
          { x: chan + (right ? 6 : -6), y: (box.cy + next.cy) / 2 },
          { x: chan, y: next.cy - next.hh - 34 },
          entry,
        ]),
      );
      return;
    }

    // the long sweep between rows: out to the right, down past the first row's
    // descriptions, back across, and up into the next loop. Routed around the
    // text rather than through it.
    const wraps = next.cy - box.cy > box.hh * 2;
    if (wraps) {
      const midY = (box.cy + next.cy) / 2 + box.hh * 0.9;
      // Down the right-hand channel rather than straight down: the sentence
      // sits directly beneath its title, so descending from the loop would cut
      // through the text. The line lifts slightly, runs out past the column,
      // then drops in the clear.
      pts.push(
        ...through([
          exit,
          { x: exit.x + 34, y: exit.y - 12 },
          { x: w - 10, y: box.cy + box.hh + 8 },
          { x: w - 10, y: midY - 12 },
          { x: w * 0.6, y: midY + 20 },
          { x: w * 0.22, y: midY - 4 },
          { x: entry.x - 60, y: entry.y - 46 },
          entry,
        ]),
      );
    } else {
      // ordinary gaps bow alternately above and below
      const bow = i % 2 === 0 ? -1 : 1;
      const mx = (exit.x + entry.x) / 2;
      const my = (exit.y + entry.y) / 2;
      pts.push(
        ...through([
          exit,
          { x: mx - (entry.x - exit.x) * 0.18, y: my + bow * 26 },
          { x: mx + (entry.x - exit.x) * 0.18, y: my + bow * 26 * 0.6 },
          entry,
        ]),
      );
    }
  });

  // Micro-tremor. Nudge the line along its own normal by a slow, small noise —
  // no hand holds a line perfectly true, and a mathematically exact curve is the
  // second thing after periodic width that gives a plotted line away. Applied to
  // the centreline, so the reveal mask wanders with the ink rather than beside it.
  const pre = lengths(pts);
  const tremor = noise1(991);
  const wander: Pt[] = pts.map((p, i) => {
    if (i === 0 || i === pts.length - 1) return p;
    const dx = pts[i + 1].x - pts[i - 1].x;
    const dy = pts[i + 1].y - pts[i - 1].y;
    const len = Math.hypot(dx, dy) || 1;
    const k = (fbm(tremor, pre[i] / 34) - 0.5) * 1.1; // ±0.55px, slow
    return { x: p.x + (-dy / len) * k, y: p.y + (dx / len) * k };
  });

  const cum = lengths(wander);
  const total = cum[cum.length - 1] || 1;
  const centre = "M" + wander.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L");
  const marks = loopEndIndex.map((i) => cum[i] / total);

  return { centre, outline: outlineOf(wander, cum, total), marks };
}

/* ── the brush ─────────────────────────────────────────────────────────────
   Width along the stroke, in the order of how much each part matters:

   1. CURVATURE. A hand slows into tight turns and speeds up on the straights —
      handwriting follows a two-thirds power law between speed and curvature —
      and a pen lays down more ink the slower it moves. So the width swells
      through every loop and thins along every sweep between them. This is the
      thing that reads as "drawn" rather than "plotted", and no amount of wobble
      substitutes for it.
   2. NIB ANGLE. The contact patch is not a circle, so width also depends on the
      angle between the direction of travel and the angle the pen is held at.
      Held around -35°, which is where a right hand sits.
   3. PRESSURE DRIFT. Slow, seeded, non-repeating. Never a sine.

   Then an asymmetric taper — a short flick where the pen lands, a long release
   where it lifts — and independently ragged edges, because paper has tooth and
   the two sides of a stroke are never mirror images.
   ────────────────────────────────────────────────────────────────────────── */

const MAX_W = 3.6;
const NIB = -0.62; // ≈ -35°
const LOOKAHEAD = 7; // px either side, for measuring how sharply the line turns

const LAND = 26; // px of taper where the pen touches down
const LIFT = 190; // px of taper where it leaves the paper


function outlineOf(pts: Pt[], cum: number[], total: number): string {
  const pressure = noise1(1777);
  const edgeA = noise1(211);
  const edgeB = noise1(577);
  const left: Pt[] = [];
  const right: Pt[] = [];

  // two pointers walking the same monotonic arc-length array
  let back = 0;
  let fwd = 0;

  for (let i = 0; i < pts.length; i++) {
    while (back < i && cum[i] - cum[back] > LOOKAHEAD) back++;
    while (fwd < pts.length - 1 && cum[fwd] - cum[i] < LOOKAHEAD) fwd++;

    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    // how far the line turns over the lookahead window
    const a1 = Math.atan2(pts[i].y - pts[back].y, pts[i].x - pts[back].x);
    const a2 = Math.atan2(pts[fwd].y - pts[i].y, pts[fwd].x - pts[i].x);
    let turn = a2 - a1;
    while (turn > Math.PI) turn -= TAU;
    while (turn < -Math.PI) turn += TAU;
    const curve = 1 + 0.6 * clamp01(Math.abs(turn) / 0.5);

    const theta = Math.atan2(dy, dx);
    const nib = 0.8 + 0.2 * Math.abs(Math.sin(theta - NIB));

    const drift = 0.74 + 0.34 * fbm(pressure, cum[i] / 90);

    // absolute lengths, not fractions of the path: a taper measured in percent
    // scales with how long the map happens to be, which is not how a pen works
    const land = Math.pow(clamp01(cum[i] / LAND), 0.6);
    const lift = Math.pow(clamp01((total - cum[i]) / LIFT), 1.15);

    const wide = Math.min(MAX_W * 1.15, MAX_W * curve * nib * drift) * land * lift;
    const ha = (wide / 2) * (0.94 + 0.12 * fbm(edgeA, cum[i] / 5));
    const hb = (wide / 2) * (0.94 + 0.12 * fbm(edgeB, cum[i] / 5 + 60));

    left.push({ x: pts[i].x + nx * ha, y: pts[i].y + ny * ha });
    right.push({ x: pts[i].x - nx * hb, y: pts[i].y - ny * hb });
  }

  const f = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  return "M" + left.map(f).join(" L") + " L" + right.reverse().map(f).join(" L") + " Z";
}

export const BRUSH_MAX_WIDTH = MAX_W;
