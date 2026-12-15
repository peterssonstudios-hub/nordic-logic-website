"use client";

import { useEffect, useRef } from "react";
import {
  DEPTH,
  computeField,
  findZoneElements,
  levelOf,
  readZones,
  rgbOf,
  strengthOf,
} from "./dotDepth";

/**
 * Page-wide dot field. The cursor pushes dots away; they ease back to rest,
 * so the delay is inherent in the return rather than driven by a timer.
 * Each dot's resting strength comes from the page (dotDepth.ts): the field is
 * strong round the visuals and calm behind text. See DESIGN.md §12.6.
 *
 * Performance: the canvas is never cleared wholesale. Each frame only the
 * dirty rectangle (dots currently displaced, plus where they were last frame)
 * is cleared and redrawn, so a ~10k dot field costs a few hundred draws.
 */
export default function DotField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // recomputed on every resize — capturing it once renders at a stale ratio
    // after a DPR change (moving the window between monitors, browser zoom)
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const GAP = 11;
    /* Size and alpha both nudged, because at this scale they are not
       interchangeable: a sub-pixel dot spends most of its area in antialiasing,
       so raising alpha alone lifts the faint edge more than the core. Growing
       the dot is what puts more device pixels at full coverage. */
    const DOT = 1.05;
    /* The reach. At 170 the effect was a tight pool right under the cursor;
       widening it lets the field respond across a bigger area so the movement
       reads as the grid yielding rather than as a small circle following the
       mouse.
       PUSH stays where it was ON PURPOSE: the falloff is (1 - d/RADIUS)^2, so a
       wider radius already moves far more dots. Raising the displacement to
       match would turn a settled field into a visible bulge, which is the
       opposite of what the rest of the page is doing. */
    /* How far the cursor — or a finger — reaches. 370 on a desktop, and
       narrower on a narrow screen: on a 375px phone a 370px reach is the
       whole width at once, which reads as the page tilting rather than as
       something following the finger, and it puts every dot on screen into
       the frame's work while that finger is also scrolling. Proportional
       keeps the feel and bounds the cost (the dots in play go as the square
       of this). Re-read on resize. */
    let RADIUS = 370;
    const reach = () => Math.round(Math.min(370, Math.max(190, window.innerWidth * 0.55)));
    const PUSH = 19; // how far a dot at the centre is displaced
    const EASE = 0.1; // how quickly a dot follows the cursor's push OUTWARD
    const HOLD_MS = 320; // how long a dot stays put before it starts back
    /* ⚠️ THE RETURN IS A TIMED TWEEN, NOT AN EXPONENTIAL EASE — Liam,
       2026-09-20: "slower, ease in and out". Approaching the rest position by
       a fixed fraction each frame (the old `ox += (0 - ox) * EASE`) is
       ease-OUT only: it covers most of the distance in the first few frames
       and then crawls, which reads as a snap followed by a drift, however
       long the tail is. A tween over a fixed duration can carry a real
       ease-in-out: the dot leaves slowly, travels, and settles slowly. */
    const RETURN_MS = 1100;
    const easeInOut = (k: number) =>
      k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    /* The dot ink, as "r, g, b" — a token so a warmer page ground can carry
       warmer dots with it. Re-read on resize, which is also what the local
       palette lab triggers when it switches. */
    let dotRgb = "12, 17, 22";
    const readDotRgb = () => {
      const v = getComputedStyle(document.documentElement)
        .getPropertyValue("--dot-rgb")
        .trim();
      if (v) dotRgb = v;
    };
    /* ── THE DOTS BRIGHTEN UNDER THE CURSOR — Liam, 2026-09-19 ─────────────
       Near the cursor a dot's opacity rises (up to GLOW_MAX over the rest
       alpha, strongest at the centre of the reach), holds for GLOW_HOLD_MS
       after the cursor leaves it, then fades back slowly. Drawn in a few
       alpha bands rather than per dot, so a frame is still a handful of fills
       and not hundreds. */
    const REST_A = 0.17;
    const GLOW_MAX = 0.38;
    const GLOW_HOLD_MS = 650;
    /* ⚠️ THE GLOW FOLLOWS MOVEMENT, NOT PRESENCE — Liam, 2026-09-20: a cursor
       parked over the field used to hold every dot around it lit for as long
       as it sat there, because a dot in reach re-armed its hold every frame.
       A frozen bright patch is the field looking stuck, not alive. A dot is
       now only fed while the cursor is actually moving; stop, and the patch
       fades back to rest on its own clock. Move again and it lights again.
       Long enough to bridge the gap between pointermove events at any sane
       polling rate, short enough that stopping reads as stopping.

       2026-09-20: the DISPLACEMENT follows the same rule. Holding the dots
       aside under a parked cursor was defended here as "physical", and it is
       — but a field that is only ever disturbed by movement is the more
       consistent idea, and it leaves no permanent dent where someone left
       the mouse. Stop, and the dots drift home; move, and they scatter
       again. */
    const GLOW_LIVE_MS = 140;
    const GLOW_RISE = 0.22;
    const GLOW_FADE = 0.035;
    const BANDS = 6;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let running = false;
    const cursor = { x: -9999, y: -9999 };
    /** when the cursor last actually moved — see GLOW_LIVE_MS */
    let movedAt = -Infinity;
    const lastCursor = { x: -9999, y: -9999 };

    /** index -> current offset, only for dots that are not at rest */
    const active = new Map<number, { ox: number; oy: number }>();
    let lastDirty: [number, number, number, number] | null = null;

    /* ── DEPTH — Liam, 2026-12-05 (see dotDepth.ts) ─────────────────────────
       Each dot carries a strength (1 = REST_A), worked out from the page on
       every full redraw: strong round the visuals, calm behind text, faded
       in from the top of the hero. The grid scrolls with the page. */
    let field = new Float32Array(0);
    let zoneEls: ReturnType<typeof findZoneElements> | null = null;
    /** how far the grid has scrolled within one cell */
    let offY = 0;

    const restX = (c: number) => GAP / 2 + c * GAP;
    const restY = (r: number) => GAP / 2 + r * GAP - offY;

    function drawDot(x: number, y: number) {
      ctx!.moveTo(x + DOT, y);
      ctx!.arc(x, y, DOT, 0, Math.PI * 2);
    }

    function updateField() {
      const scrollY = window.scrollY;
      offY = scrollY % GAP;
      if (!zoneEls) zoneEls = findZoneElements();
      computeField(field, cols, rows, GAP, offY, scrollY, DEPTH, readZones(zoneEls, h));
    }

    /** Draw cells c0..c1 x r0..r1, honouring offsets and glow: one fill per
        (strength level, glow band) — a few dozen fills, never one per dot. */
    function paint(c0: number, c1: number, r0: number, r1: number) {
      if (!ctx) return;
      const groups = new Map<number, number[]>();
      for (let c = c0; c <= c1; c++) {
        for (let r = r0; r <= r1; r++) {
          const i = c * rows + r;
          const level = levelOf(field[i] ?? 1);
          const off = active.get(i) as { ox: number; oy: number; g?: number } | undefined;
          const g = off?.g ?? 0;
          const band = g > 0.02 ? Math.min(BANDS - 1, Math.floor(g * BANDS)) : -1;
          /* A dot faded to nothing is skipped — unless the cursor is lighting
             it. The cursor answers everywhere, even where the field is calm. */
          if (level === 0 && band < 0) continue;
          const key = level * (BANDS + 1) + band + 1;
          let list = groups.get(key);
          if (!list) groups.set(key, (list = []));
          list.push(restX(c) + (off ? off.ox : 0), restY(r) + (off ? off.oy : 0));
        }
      }
      for (const [key, list] of groups) {
        const level = Math.floor(key / (BANDS + 1));
        const band = (key % (BANDS + 1)) - 1;
        const base = REST_A * strengthOf(level);
        const a = band < 0 ? base : base + ((band + 0.5) / BANDS) * GLOW_MAX;
        ctx.beginPath();
        for (let k = 0; k < list.length; k += 2) drawDot(list[k], list[k + 1]);
        ctx.fillStyle = `rgba(${rgbOf(level, dotRgb, DEPTH.blue)},${Math.min(1, a).toFixed(3)})`;
        ctx.fill();
      }
    }

    function drawAll() {
      if (!ctx) return;
      updateField();
      ctx.clearRect(0, 0, w, h);
      paint(0, cols - 1, 0, rows - 1);
    }

    /** redraw only the given rect, honouring any active offsets inside it */
    function redrawRect(x0: number, y0: number, x1: number, y1: number) {
      if (!ctx) return;
      /* ⚠️ THE EDGES GO BETWEEN DOTS — Liam, 2026-12-05: a row and a column of
         darker dots showed along the edges of the cursor's patch. The edges
         used to fall wherever the maths put them, often through the middle of
         a row of resting dots: each frame half-cleared those dots and painted
         them again over what was left, so they darkened (or faded) frame by
         frame. Snapped outward to the gaps halfway between dots, the edges
         never touch one. */
      x0 = Math.floor(x0 / GAP) * GAP;
      x1 = Math.ceil(x1 / GAP) * GAP;
      y0 = Math.floor((y0 + offY) / GAP) * GAP - offY;
      y1 = Math.ceil((y1 + offY) / GAP) * GAP - offY;
      ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
      const c0 = Math.max(0, Math.floor((x0 - GAP) / GAP));
      const c1 = Math.min(cols - 1, Math.ceil((x1 + GAP) / GAP));
      const r0 = Math.max(0, Math.floor((y0 + offY - GAP) / GAP));
      const r1 = Math.min(rows - 1, Math.ceil((y1 + offY + GAP) / GAP));

      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, x1 - x0, y1 - y0);
      ctx.clip();
      paint(c0, c1, r0, r1);
      ctx.restore();
    }

    function tick() {
      const now = performance.now();
      let anyHolding = false;
      let anyGlowing = false;
      /* A dot part-way home. The tween's first frames barely move, so without
         this the "nothing is changing" guard below would stop the loop and
         strand the field half-scattered. */
      let anyReturning = false;
      /* Only a moving cursor disturbs the field, in either sense — see
         GLOW_LIVE_MS. */
      const feeding = now - movedAt < GLOW_LIVE_MS;

      // 1. dots inside the cursor's reach get a target displacement
      if (feeding && cursor.x > -5000) {
        const c0 = Math.max(0, Math.floor((cursor.x - RADIUS) / GAP));
        const c1 = Math.min(cols - 1, Math.ceil((cursor.x + RADIUS) / GAP));
        const r0 = Math.max(0, Math.floor((cursor.y + offY - RADIUS) / GAP));
        const r1 = Math.min(rows - 1, Math.ceil((cursor.y + offY + RADIUS) / GAP));
        for (let c = c0; c <= c1; c++) {
          for (let r = r0; r <= r1; r++) {
            const dx = restX(c) - cursor.x;
            const dy = restY(r) - cursor.y;
            const d = Math.hypot(dx, dy);
            if (d >= RADIUS) continue;
            const f = (1 - d / RADIUS) ** 2 * PUSH;
            const nx = d < 0.01 ? 0 : dx / d;
            const ny = d < 0.01 ? 0 : dy / d;
            const i = c * rows + r;
            const cur = active.get(i) ?? { ox: 0, oy: 0 };
            (cur as { tx?: number; ty?: number }).tx = nx * f;
            (cur as { tx?: number; ty?: number }).ty = ny * f;
            (cur as { tg?: number }).tg = (1 - d / RADIUS) ** 1.4;
            active.set(i, cur);
          }
        }
      }

      // 2. ease every active dot toward its target (0 when out of reach)
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let moved = 0;
      for (const [i, o] of active) {
        const t = o as {
          ox: number;
          oy: number;
          tx?: number;
          ty?: number;
          until?: number;
          /** the return tween: where it started, and when */
          rx?: number;
          ry?: number;
          rt0?: number;
          g?: number;
          tg?: number;
          gUntil?: number;
        };
        /* The glow: rises quickly toward its target while in reach, holds,
           then fades — on its own clock, longer than the position's hold. */
        const tg = t.tg ?? 0;
        const g = t.g ?? 0;
        if (tg > 0) {
          t.g = g + (tg - g) * GLOW_RISE;
          t.gUntil = now + GLOW_HOLD_MS;
        } else if (t.gUntil === undefined || now >= t.gUntil) {
          t.g = g * (1 - GLOW_FADE);
        }
        t.tg = 0;
        if ((t.g ?? 0) > 0.01) anyGlowing = true;
        const tx = t.tx ?? 0;
        const ty = t.ty ?? 0;
        const inReach = tx !== 0 || ty !== 0;
        // The dot does not set off home the moment the cursor leaves it. It sits
        // where it was pushed for a beat first, which is what reads as the field
        // remembering rather than snapping back.
        if (inReach) t.until = now + HOLD_MS;
        const holding = !inReach && t.until !== undefined && now < t.until;

        const before = Math.abs(t.ox) + Math.abs(t.oy);
        if (holding) {
          anyHolding = true;
        } else if (inReach) {
          /* Outward, under the cursor: follow the push directly. */
          t.rt0 = undefined;
          t.ox += (tx - t.ox) * EASE;
          t.oy += (ty - t.oy) * EASE;
        } else {
          /* Home, on its own clock. */
          if (t.rt0 === undefined) {
            t.rt0 = now;
            t.rx = t.ox;
            t.ry = t.oy;
          }
          const k = Math.min(1, (now - t.rt0) / RETURN_MS);
          const e = 1 - easeInOut(k);
          t.ox = (t.rx ?? 0) * e;
          t.oy = (t.ry ?? 0) * e;
          if (k < 1) anyReturning = true;
        }
        moved = Math.max(moved, Math.abs(Math.abs(t.ox) + Math.abs(t.oy) - before));
        t.tx = 0; // consumed — re-set next frame only if still in reach
        t.ty = 0;

        if (
          !holding &&
          Math.abs(t.ox) < 0.05 &&
          Math.abs(t.oy) < 0.05 &&
          (t.g ?? 0) < 0.01
        ) {
          active.delete(i);
          continue;
        }
        const c = Math.floor(i / rows);
        const r = i % rows;
        const x = restX(c);
        const y = restY(r);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }

      // 3. clear and redraw only what moved, plus what moved last frame
      let dirty: [number, number, number, number] | null = null;
      if (minX !== Infinity) {
        const pad = PUSH + DOT + 2;
        dirty = [minX - pad, minY - pad, maxX + pad, maxY + pad];
      }
      const union =
        dirty && lastDirty
          ? ([
              Math.min(dirty[0], lastDirty[0]),
              Math.min(dirty[1], lastDirty[1]),
              Math.max(dirty[2], lastDirty[2]),
              Math.max(dirty[3], lastDirty[3]),
            ] as [number, number, number, number])
          : (dirty ?? lastDirty);

      if (union) redrawRect(union[0], union[1], union[2], union[3]);
      lastDirty = dirty;

      // everything is home: one clean full repaint, then stop
      if (active.size === 0) {
        drawAll();
        lastDirty = null;
        running = false;
        return;
      }
      // dots are held out by a stationary cursor and nothing is changing —
      // stop the loop rather than burn frames redrawing an identical field.
      // Only while the cursor is still on the page: once it leaves we must run
      // to completion, or the return stalls a fraction short of rest and the
      // final clean repaint never fires, leaving residue behind.
      // `!anyHolding` matters: during the hold nothing moves, so without it a
      // stationary cursor would stop the loop with dots frozen out of place and
      // nothing left running to bring them home.
      if (
        cursor.x > -5000 &&
        moved < 0.03 &&
        !anyHolding &&
        !anyReturning &&
        !anyGlowing &&
        cursor.x === lastCursor.x &&
        cursor.y === lastCursor.y
      ) {
        running = false;
        return;
      }
      lastCursor.x = cursor.x;
      lastCursor.y = cursor.y;
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (!running && !reduce) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      readDotRgb();
      RADIUS = reach();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / GAP);
      // one spare row, for when the grid scrolls with the page by part of a cell
      rows = Math.ceil(h / GAP) + 1;
      field = new Float32Array(cols * rows);
      zoneEls = null; // the layout changed: find the text and visuals again
      active.clear();
      lastDirty = null;
      drawAll();
    }

    /* Strength is tied to the page, so the whole field is redrawn when the
       page scrolls — at most once a frame. */
    let scrollRaf = 0;
    function onScroll() {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        drawAll();
      });
    }
    /* The page's own layout moves without a resize — fonts arriving, a FAQ
       answer opening, the calculator switching — so the text and visuals are
       found again whenever the page changes size, and the field follows. */
    let layoutRaf = 0;
    const layout = new ResizeObserver(() => {
      if (layoutRaf) return;
      layoutRaf = requestAnimationFrame(() => {
        layoutRaf = 0;
        zoneEls = null;
        drawAll();
      });
    });
    layout.observe(document.body);

    function onMove(e: PointerEvent) {
      if (e.clientX !== cursor.x || e.clientY !== cursor.y) movedAt = performance.now();
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      start();
    }
    /* ⚠️ TOUCH IS TRACKED SEPARATELY, AND NOT BY ACCIDENT — Liam, 2026-09-21:
       the field should answer a finger the way it answers a cursor. A finger
       does fire pointermove, but only until the browser decides the gesture is
       a SCROLL: at that moment it sends pointercancel and stops, which is
       exactly when the finger is travelling furthest. touchmove keeps firing
       through the whole scroll, so it is what the field listens to.

       Passive, always: this reads the finger, it must never be able to hold up
       the scroll it is riding on. Lifting off sends the cursor away, so the
       dots ease home instead of staying scattered where the finger left. */
    function onTouch(e: TouchEvent) {
      const t = e.touches[0];
      if (!t) return;
      if (t.clientX !== cursor.x || t.clientY !== cursor.y) movedAt = performance.now();
      cursor.x = t.clientX;
      cursor.y = t.clientY;
      start();
    }
    function onTouchEnd() {
      cursor.x = -9999;
      cursor.y = -9999;
      start();
    }
    function onLeave() {
      cursor.x = -9999;
      cursor.y = -9999;
      start();
    }
    function onVisible() {
      if (!document.hidden) {
        active.clear();
        lastDirty = null;
        drawAll();
      }
    }

    window.addEventListener("resize", resize);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("scroll", onScroll, { passive: true });
    resize();
    const settleFrame = requestAnimationFrame(resize);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(settleFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("scroll", onScroll);
      layout.disconnect();
      cancelAnimationFrame(scrollRaf);
      cancelAnimationFrame(layoutRaf);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
