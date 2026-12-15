# Nordic Logic — logo exports

Generated from the `Logo` component set on the **Logo** page of the Figma file
(`EzGVu3hhkt1THcxui26819`). Regenerate from there rather than editing these by hand.

## SVG — `svg/`

Vector, and **font-independent**: Figma outlined the wordmark into paths, so nothing
here depends on Schibsted Grotesk being installed. Tight bounding boxes, no padding.

| File | Box | Fills |
|---|---|---|
| `nordic-logic-horizontal-ink.svg` | 665 × 119 | mark + wordmark `#0C1116` |
| `nordic-logic-horizontal-signal.svg` | 665 × 119 | mark `#1B4DFF`, wordmark `#0C1116` |
| `nordic-logic-horizontal-knockout.svg` | 665 × 119 | mark + wordmark `#F7F9FB` |
| `nordic-logic-mark-ink.svg` | 276 × 240 | `#0C1116` |
| `nordic-logic-mark-signal.svg` | 276 × 240 | `#1B4DFF` |
| `nordic-logic-mark-knockout.svg` | 276 × 240 | `#F7F9FB` |

Knockout files are light artwork with **no background** — they are invisible on white
by design. Place them on Ink.

## PNG — `png/`

All RGBA with a real alpha channel.

| File | Size | Ground |
|---|---|---|
| `nordic-logic-horizontal-ink-800.png` | 797 × 142 | transparent |
| `nordic-logic-horizontal-knockout-800.png` | 797 × 142 | transparent |
| `nordic-logic-mark-ink-512.png` | 588 × 513 | transparent |
| `nordic-logic-mark-knockout-512.png` | 588 × 513 | transparent |
| `nordic-logic-app-icon-512.png` | 512 × 512 | Ink tile, 114px radius |
| `nordic-logic-apple-touch-180.png` | 180 × 180 | Ink tile, 40px radius |
| `nordic-logic-favicon-32.png` | 32 × 32 | Ink tile, 6px radius |

## Usage rules

Full specification in `DESIGN.md` §4. In short:

- **Minimum sizes.** Horizontal lockup: not below a 14px wordmark. Mark alone: 16px,
  where the bars begin to close and the void is lost.
- **Clear space.** `X = 0.214 × mark height` — one bar plus one gap.
- **Colour.** Ink `#0C1116`, Signal `#1B4DFF`, Knockout `#F7F9FB`. Never `#000000`.
  Never red: `--color-flag` is reserved for form validation.
- **The wordmark is never set in Signal.** The mark may be; a run of text may not.
- **Never** fill the void, outline the mark, stretch it, rotate it, or add effects.
  The void is the only reason the mark means anything.

## Not exported

Stacked lockup and wordmark-alone are available as variants in the Figma component set
but were not exported here. Ask if you need them.
