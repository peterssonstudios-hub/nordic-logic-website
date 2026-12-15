/* ═══════════════════ Nordic Logic — logo ═══════════════════

   Path exported from Figma, node 1085:2 ("Nordic Logic — logo lockups").
   N and L sharing one stem, sliced into five bars on a 30° diagonal taken from
   Schibsted Grotesk's own N. One row never reaches the left margin — the
   billing error the company exists to find. THAT GAP IS THE LOGO: the spec
   lists "don't fill the void" as misuse, so never put a background behind the
   mark or nudge the path.

   PROPORTIONS ARE DERIVED FROM THE SPEC, NOT GUESSED. Two lockups are drawn in
   the file — a 28px wordmark and the 14px minimum — and both resolve to the
   same two ratios:
     mark height = 0.854 x wordmark font-size   (23.918/28 and 11.96/14)
     gap         = 0.357 x wordmark font-size   (10/28 and 5/14)
   Expressed in `em`, so the lockup rebuilds itself correctly at any font size
   rather than needing a hand-tuned variant per placement.

   COLOUR. The mark takes `currentColor`, which is what makes the KNOCKOUT row
   free: over the dark chapters the nav sets its link colour to paper and the
   mark follows. The spec's one hard colour rule — "the wordmark is never set in
   Signal, in the Signal row the mark carries the colour and the wordmark stays
   Ink" — is why `tone="signal"` colours ONLY the mark.

   MINIMUM SIZES from the spec: the horizontal lockup holds down to a 14px
   wordmark; below that use the mark alone, which holds to 16px before the bars
   close up and the void is lost. Nav is 18px, footer 16px — both clear. */

const VIEW_BOX = "0 0 27.4521 23.918";
const MARK_PATH =
  "M4.89258 23.918H0V20.3848H4.89258V23.918ZM27.4521 23.918H13.8623L11.8145 20.3848H27.4521V23.918ZM4.89258 18.8223H0V15.2891H4.89258V18.8223ZM13.8623 15.4658V15.2891H18.7539V18.8223H10.9092L8.86133 15.2891H13.7598L13.8623 15.4658ZM12.8525 13.7256H7.95508L5.90723 10.1924H10.8037L12.8525 13.7256ZM18.7539 13.7256H13.8623V10.1924H18.7539V13.7256ZM9.89746 8.62988H5.00098L4.89258 8.44238V8.62988H0V5.08203H7.83984L9.89746 8.62988ZM18.7539 8.62988H13.8623V5.08203H18.7539V8.62988ZM6.93359 3.51953H0V0H4.89258L6.93359 3.51953ZM18.7539 3.51953H13.8623V0H18.7539V3.51953Z";

/** height as a multiple of the wordmark's font-size, from the spec's two lockups */
const MARK_H = 0.854;
/** the mark's own aspect ratio, 27.4521 / 23.918 */
const MARK_RATIO = 1.1478;
const GAP = 0.357;
/* Stacked lockup, from `Stacked · INK` in the spec: the mark is centred over
   the wordmark (61.27 + 27.45/2 = 75, exactly half the 150px wordmark box) with
   9px between the mark's baseline and the wordmark's box at a 28px wordmark. */
const STACK_GAP = 0.321;

/**
 * The mark on its own.
 *
 * `height` sizes it in px for standalone use; without it the mark sizes itself
 * against the surrounding font-size, which is how the two lockups drive it.
 *
 * THE 20PX FLOOR IS NOT THE SAME AS THE LOCKUP'S 14PX FLOOR, and mixing them up
 * is easy: the lockup minimum is measured on the WORDMARK, the mark-alone
 * minimum is measured on the MARK. The spec draws both — "MARK ALONE · 20PX"
 * and "MARK ALONE · 16PX — VOID CLOSING". Below 16px the bars close up and the
 * void goes, and the void is the whole idea. Standalone use is sized in px
 * precisely so this can be checked at a glance rather than inferred from an
 * em chain.
 */
export function LogoMark({
  height,
  className = "",
}: {
  height?: number;
  className?: string;
}) {
  const sized =
    height === undefined
      ? { height: `${MARK_H}em`, width: `${MARK_H * MARK_RATIO}em` }
      : { height: `${height}px`, width: `${height * MARK_RATIO}px` };
  return (
    <svg
      viewBox={VIEW_BOX}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={sized}
    >
      {/* No fill-rule: the export carries none, so this renders under the
          default `nonzero` exactly as Figma draws it. The bars are separate
          closed subpaths that never overlap, so evenodd would happen to look
          identical — but "happens to match" is not a reason to diverge from the
          source of truth on a logo. */}
      <path d={MARK_PATH} fill="currentColor" />
    </svg>
  );
}

/**
 * The lockups. Horizontal is the default and the one the minimum sizes are
 * written for; stacked is for closing sign-offs where the mark can sit over the
 * wordmark rather than beside it.
 *
 * `tone="signal"` puts Signal on the mark and leaves the wordmark in the
 * inherited ink, per the spec's colour rule.
 */
export function Logo({
  layout = "horizontal",
  tone = "inherit",
  className = "",
}: {
  layout?: "horizontal" | "stacked";
  tone?: "inherit" | "signal";
  className?: string;
}) {
  const stacked = layout === "stacked";
  return (
    <span
      className={`inline-flex whitespace-nowrap font-display font-medium tracking-[-0.03em] ${
        stacked ? "flex-col items-center text-center" : "items-center"
      } ${className}`}
      style={{ gap: `${stacked ? STACK_GAP : GAP}em` }}
    >
      <LogoMark className={tone === "signal" ? "text-signal" : ""} />
      Nordic Logic
    </span>
  );
}
