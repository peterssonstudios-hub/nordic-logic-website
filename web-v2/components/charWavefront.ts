/* ═══════════ The per-character entrance, as one set of numbers ═══════════

   The reveal the intro paragraphs use on the way in: each character runs
   filter blur(20px) -> 0, opacity 0 -> 1 and a short X shift, swept by a
   wavefront, with each LINE rising into place as the sweep reaches it.

   The blur and opacity are read off bendingspoons.com's live page; the X shift
   and the line rise are ours. See SplitReveal.tsx for the full argument,
   including why the EXIT is deliberately not per-character.

   ── WHY THIS FILE EXISTS ──────────────────────────────────────────────────
   Two sections now run this entrance: the intro paragraphs, and the heading in
   "When a carrier says no". SplitReveal.tsx already states the rule these
   numbers broke once — "hardcoding them in two files is exactly how a pin ends
   up longer than the animation inside it" — so they live here and both import
   them.

   ⚠️ THE ALGORITHM IS STILL IN TWO PLACES, and that is a known debt rather
   than an oversight. `paintWavefront` below drives ONE block. SplitReveal runs
   a deck of them, and its copy is woven into per-paragraph state arrays it
   needs for the handover between paragraphs. Migrating it onto this function
   means unpicking that state, which is not a change to make in passing. The
   NUMBERS are shared, which is the part that was dangerous. */

/** peak blur, px */
export const MAX_BLUR = 20;
/** how far a character travels in, in em so it tracks the type size */
export const SHIFT_EM = 0.32;
/** how far a LINE rises into place on entry */
export const RISE_EM = 1.1;
/** the window a line rises over. Wider than BAND on purpose: a line that
    snapped up in the same distance a character resolves reads as one jolt
    instead of a character arriving on a line still coming to rest. */
export const LINE_BAND = 40;
/** How many characters are mid-transition at once — the width of the
    wavefront, and the single lever on this effect's cost. Every character
    inside the band carries BOTH a blur and a transform, and a filter on a
    moving element re-rasterises each frame. 26 with blur alone measured p90
    17.6ms; adding the X shift took the same band to p90 24.9ms with two frames
    over 33ms. At 18 it is back inside frame budget, and the tighter front
    reads better anyway. */
export const BAND = 18;

/** Position eases while opacity stays linear. That mismatch is the "snap": a
    character covers most of its distance early and settles the last of it
    slowly, instead of sliding at a constant rate. */
export const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Per-character state for one block, so a frame can skip characters whose
    values have not changed. Rebuilt whenever the character list is. */
export type WavefrontState = {
  chars: HTMLElement[];
  lastV: Float32Array;
  lastY: Float32Array;
  lineOf: Int32Array;
  lineFirst: number[];
};

export function createWavefront(root: HTMLElement): WavefrontState {
  const chars = Array.from(root.querySelectorAll<HTMLElement>("[data-c]"));
  return {
    chars,
    lastV: new Float32Array(chars.length).fill(-1),
    lastY: new Float32Array(chars.length).fill(-1),
    lineOf: new Int32Array(chars.length),
    lineFirst: [],
  };
}

/** LINES ARE NOT ELEMENTS. A heading wraps naturally, so a visual row exists
    only as a set of characters sharing an offsetTop. They are grouped by
    measuring, and must be re-grouped whenever the measurement could have
    changed — a resize, or a web font landing.

    offsetTop rather than getBoundingClientRect().top: it is unaffected by the
    transforms this module applies, so a measure taken mid-animation still
    returns the resting layout. */
export function measureLines(w: WavefrontState) {
  const first: number[] = [];
  let top = Number.NaN;
  for (let c = 0; c < w.chars.length; c++) {
    const t = w.chars[c].offsetTop;
    if (Number.isNaN(top) || Math.abs(t - top) > 2) {
      top = t;
      first.push(c);
    }
    w.lineOf[c] = first.length - 1;
  }
  w.lineFirst = first;
}

/** `enter` runs 0 -> 1 across the entrance.

    `lineGap` spaces the lines apart along the sweep, in characters. At 0 (the
    default, and every caller before the manifest) the front runs straight
    from the end of one line into the start of the next. At BAND a line
    finishes resolving before the next line's first character starts — one
    line at a time, which the scroll manifest needs on a phone, where a line
    is barely longer than the band itself. */
export function paintWavefront(w: WavefrontState, enter: number, lineGap = 0) {
  const cs = w.chars;
  if (!cs.length || !w.lineFirst.length) return;

  /* The head runs past the end by BAND so the final character still gets a
     full transition rather than snapping in at enter = 1. */
  const head = enter * (wavefrontLength(w, lineGap) + BAND);

  /* One rise value per line, keyed off the wavefront reaching that line's
     FIRST character — so a row starts lifting as the sweep arrives and is
     still settling while its later characters resolve onto it. */
  const lf = w.lineFirst;
  const rise = new Float32Array(lf.length);
  for (let L = 0; L < lf.length; L++) {
    rise[L] = (1 - easeOut(clamp01((head - lf[L] - L * lineGap) / LINE_BAND))) * RISE_EM;
  }

  for (let c = 0; c < cs.length; c++) {
    const v = clamp01((head - c - w.lineOf[c] * lineGap) / BAND);
    const y = rise[w.lineOf[c]];
    if (v === w.lastV[c] && y === w.lastY[c]) continue;
    w.lastV[c] = v;
    w.lastY[c] = y;
    const el = cs[c];
    el.style.opacity = String(v);
    /* "none", NOT "" — clearing an inline value drops the character back onto
       the stylesheet rule, which is the HIDDEN start state. It is also the
       right terminal value on its own merits: unlike blur(0) it keeps no
       compositing layer and creates no backdrop root. */
    el.style.filter = v === 1 ? "none" : `blur(${((1 - v) * MAX_BLUR).toFixed(2)}px)`;
    /* "none" only once BOTH motions have finished. A character can be fully
       resolved while the line it sits on is still rising, and zeroing the
       transform then would drop it into place ahead of its own row. */
    const x = (1 - easeOut(v)) * SHIFT_EM;
    el.style.transform =
      x === 0 && y === 0 ? "none" : `translate(${x.toFixed(4)}em, ${y.toFixed(4)}em)`;
  }
}

/** The sweep's length in characters, before the BAND overrun: every
    character, plus `lineGap` between each pair of lines. */
export function wavefrontLength(w: WavefrontState, lineGap = 0) {
  return w.chars.length + Math.max(0, w.lineFirst.length - 1) * lineGap;
}

/** Terminal state for every character: fully resolved, no filter, no
    transform. What reduced motion and the un-scrubbed path both need. */
export function resolveWavefront(w: WavefrontState) {
  for (let c = 0; c < w.chars.length; c++) {
    if (w.lastV[c] === 1 && w.lastY[c] === 0) continue;
    w.lastV[c] = 1;
    w.lastY[c] = 0;
    const el = w.chars[c];
    el.style.opacity = "1";
    el.style.filter = "none";
    el.style.transform = "none";
  }
}

/** Split a string into WORDS of characters.

    ⚠️ THE WORD GROUPING IS NOT OPTIONAL. Every character becomes its own
    inline-block so it can carry a transform, and a run of inline-blocks may be
    broken between any two of them — so a heading split only into characters
    wraps mid-word. It did exactly that on the first build here: "one arg /
    ument, not the money."

    The fix is the structure SplitReveal already uses: each word is its own
    `.word` (inline-block, white-space: nowrap) and the spaces BETWEEN words
    are real text nodes, so a line can only break where a space is. Emitting
    non-breaking spaces instead does not work — it stops the line breaking at
    all, which moves the damage to an overflow. */
export function splitWords(text: string): { word: string; chars: string[] }[] {
  return text.split(" ").map((word) => ({ word, chars: Array.from(word) }));
}
