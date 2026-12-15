# Nordic Logic — Design System

Status: **BUILT (Run 2).** Tokens approved and built as Figma variables. Components and hero complete.
Theme: **light.** Palette: black, white, blue.
References chosen: AuthKit, Depot, Tailscale. See "What we took, what we changed".

Every colour, type and spacing value used in Figma or in code must come from this file.
No hardcoded hex values in components.

---

## 1. What we took, what we changed

### AuthKit — taken: blue lives in the edges, not in the fills
AuthKit's real idea is that blue is never a large fill. It sits in hairlines
(`rgba(186,215,247,0.12)`), inset frost highlights and a low-opacity blueprint grid.
On a dark canvas a pale blue hairline glows.

**Inverted for light.** A pale glowing hairline does not exist on a light ground, so the
technique becomes: *every neutral in the system carries a blue cast.* Our greys are blue-greys,
our off-white is cool, our borders are blue-tinted rather than neutral. The page reads
blue-forward even in areas containing no blue element. This is the single most important
decision in the system.

**Deliberately not taken:** the glassmorphism, the three-layer shadow stacks, the
120px cathedral rhythm, the violet CTA. AuthKit is dark-first by its own explicit rule
("do not introduce light-theme colors into core tokens"), so this is a translation, not a copy.

### Depot — taken: two-direction tracking, and radius discipline
Display type gets negative tracking (compressed, engineered). Body gets positive tracking
(airy, readable). The contrast between the two *is* the typographic personality, and it is a
technique rather than a look — it survives a full change of typeface and palette.
Also taken: hairline borders instead of shadows, and a hard cap on border radius.

**Deliberately not taken:** the terminal / server-rack framing, the near-black canvas,
the green LED accent, and 700-weight display type. That register is "industrial", which the
brief bans outright.

### Tailscale — taken: the voice
The only reference that solves *personal*. It treats a hard technical subject as approachable
instead of intimidating, using light display weights, near-invisible elevation (2% opacity),
a single accent at roughly 5% of the interface, and a ghost link sitting beside the filled CTA
at equal weight. Its rule "never default the page background to #ffffff" is adopted.

**Deliberately not taken:** the warm cream canvas and the red accent. Ours is cool, not warm —
that is the Nordic read, and it keeps us visually distinct from a well-known reference.

### Where we knowingly break a reference rule
Tailscale says *"don't use bright blue for CTAs."* We do. That rule protects Tailscale's own
red-accent identity; our brief requires blue to carry the brand. On a light page with blue-cast
neutrals, an ink-black CTA would leave blue appearing nowhere at size, and the brand would read
black-and-grey. The blue CTA is the one saturated element per viewport — Tailscale's 5% rule,
applied to a different hue.

---

## 2. Colour

All neutrals are blue-cast. There is no true grey in this system.

### Brand blue
| Token | Hex | Role |
|---|---|---|
| `--color-signal` | `#1B4DFF` | Brand blue. Primary CTA fill, links, focus ring, active states, the calculator's live number. One saturated blue element per viewport. |
| `--color-haze` | `#EDF2FA` | Pale blue wash. Calculator panel, highlighted cards, eyebrow chips, table banding. |

### Neutrals
| Token | Hex | Role |
|---|---|---|
| `--color-ink` | `#0C1116` | Primary text, headings, wordmark. Never `#000000`. |
| `--color-slate` | `#5A6672` | Secondary and muted text, helper text, captions. |
| `--color-steel` | `#7C8B9C` | Input borders, icon strokes, placeholder text. |
| `--color-frost` | `#E4EAF2` | Hairline dividers and card borders. Decorative only. |
| `--color-paper` | `#FFFFFF` | Card and surface fill. White is a *surface*, never the ground. |
| `--color-daylight` | `#F7F9FB` | Page canvas. Cool off-white. Never `#FFFFFF`. |

### Semantic
| Token | Hex | Role |
|---|---|---|
| `--color-flag` | `#C4342A` | Form validation errors only. Never decorative, never a brand colour. |

### Verified contrast (WCAG 2.1)
| Pair | Ratio | Result |
|---|---|---|
| Ink on Daylight | 17.9:1 | AAA |
| Slate on Daylight | 5.5:1 | AA normal text |
| Signal on Paper | 5.9:1 | AA normal text |
| Signal on Daylight | 5.7:1 | AA normal text |
| White on Signal | 5.9:1 | AA normal text — primary button is safe |
| Steel on Daylight | 3.3:1 | AA for UI boundaries (1.4.11) |
| Flag on Daylight | 5.2:1 | AA normal text |
| Frost on Daylight | 1.2:1 | Decorative hairline only — never an input border |

**Rule:** Frost is for dividers and card edges. Any border that identifies an interactive
control (input, select, file drop zone) must use Steel, which clears 3:1.

### Colour rules
- Do not introduce a second chromatic accent. Signal is the entire chromatic vocabulary.
- Do not use Signal for body text or long runs of copy. Links only.
- Do not use `#000000` for text or `#FFFFFF` for the page background.
- Do not use gradients on any UI element. The system is flat.
- Do not use Signal as a large background fill. Buttons, small chips and the live number only.
- Do not convey information by colour alone — pair with text or an icon.
- One Signal-filled element per visible viewport section.

---

## 3. Typography

Three faces, each with a job. All available on Google Fonts and self-hostable.

| Role | Face | Weights | Fallback |
|---|---|---|---|
| Display | **Schibsted Grotesk** | 400, 500 | `Söhne, Helvetica Neue, Arial, sans-serif` |
| Body / UI | **Instrument Sans** | 400, 500 | `system-ui, Segoe UI, Arial, sans-serif` |
| Label / numeric | **IBM Plex Mono** | 400, 500 | `ui-monospace, SFMono-Regular, Menlo, monospace` |

**Why these.** Schibsted Grotesk is a Norwegian grotesk — the Nordic provenance is real rather
than costume, and it has enough character at 52px+ to carry a brand with no logo. Instrument Sans
is a quiet neo-grotesque that recedes under it. IBM Plex Mono is used *only* for eyebrow labels
and computed figures, which is where "automated" and "precise" live.

**Not Inter.** Explicitly excluded by the brief, and it is the default of every competitor.

**Weight ceiling: 500.** Never 600, never 700, anywhere — including the wordmark.
Authority comes from size, tracking and space, not from weight.

### Two-direction tracking (from Depot)
Display type is compressed. Body type is airy. Never mix the direction.

| Token | Size | Weight | Line height | Tracking | Face |
|---|---|---|---|---|---|
| `display-xl` | 64px | 500 | 1.05 | -0.025em | Schibsted |
| `display` | 52px | 500 | 1.08 | -0.025em | Schibsted |
| `h1` | 40px | 500 | 1.10 | -0.022em | Schibsted |
| `h2` | 32px | 500 | 1.15 | -0.020em | Schibsted |
| `h3` | 24px | 500 | 1.25 | -0.015em | Schibsted |
| `subheading` | 20px | 400 | 1.45 | -0.010em | Instrument |
| `body-lg` | 18px | 400 | 1.60 | +0.005em | Instrument |
| `body` | 16px | 400 | 1.60 | +0.010em | Instrument |
| `body-sm` | 14px | 400 | 1.55 | +0.015em | Instrument |
| `caption` | 13px | 400 | 1.45 | +0.020em | Instrument |
| `eyebrow` | 12px | 500 | 1.20 | +0.080em | IBM Plex Mono, uppercase |
| `numeric-xl` | 56px | 500 | 1.00 | -0.020em | Schibsted, tabular figures |
| `numeric` | 16px | 500 | 1.40 | 0 | IBM Plex Mono, tabular figures |

### Mobile overrides (375px)
| Token | Desktop | Mobile |
|---|---|---|
| `display-xl` | 64px | 38px |
| `display` | 52px | 34px |
| `h1` | 40px | 30px |
| `h2` | 32px | 26px |
| `h3` | 24px | 20px |
| `numeric-xl` | 56px | 40px |

### Typography rules
- All currency and percentage figures use tabular figures (`font-variant-numeric: tabular-nums`)
  so the calculator never shifts layout as values change.
- Body copy measure: 65–75 characters. Never edge-to-edge paragraphs.
- Text is left-aligned. Do not centre body copy or headings.
- Do not set display sizes in Instrument Sans, and do not set body copy in Schibsted Grotesk.
- Do not use IBM Plex Mono above 16px except inside the calculator's figure rows.

---

## 4. Wordmark and mark

**Amended.** This section previously read "Typographic only. No icon, no mark, no symbol," and
§9 refused an icon outright. That was correct while the brand had no identity of its own. There
is now a mark, and the two are specified together below. The `Wordmark` Figma component was
deliberately built unnested so it could be swapped without touching any layout — that is what
this amendment spends.

### Wordmark

```
Nordic Logic
```
- Face: Schibsted Grotesk, weight 500
- Tracking: -0.03em
- Colour: Ink `#0C1116`
- Nav size: 18px. Footer size: 16px.
- Both words in Ink. No colour split, no period, no ligature trick.
- **Never set in Signal.** §2 reserves Signal for links and small accents, never runs of text.
  In the Signal lockup the mark carries the colour and the wordmark stays Ink.

### Mark

N and L sharing one stem — the N's right vertical is the L's — sliced into five bars across the
cap height. The diagonal is **30°**, measured off Schibsted Grotesk's own `N` at 29.99°, so mark
and wordmark share a governing angle and every sliced end is cut on it.

One row is missing its left-stem chunk. Every row starts on the same left margin except that one,
which never gets there: the billing error the company exists to find. It is the single element
permitted to break the system, and it is expressed as geometry rather than colour so the idea
survives being printed in one ink.

- Colour: Ink `#0C1116`. **Never `#000000`** — see §9.
- Signal `#1B4DFF` is permitted for the mark, on a light ground, with the wordmark in Ink.
- Knockout: Daylight `#F7F9FB` on Ink.

### Lockup metrics

Nothing here is chosen; each value is derived.

| Quantity | Value | Derived from |
|---|---|---|
| Mark height in lockup | 1.25 × cap height | optical correction — a sliced form carries less visual mass than a solid one at the same height |
| Mark ↔ wordmark gap | 0.520 × cap height | the H-counter ratio of the typeface |
| Clear space `X` | 0.214 × mark height | one bar plus one gap — the mark's own vertical rhythm |
| Lockup minimum | 14px wordmark | below this, drop to the mark alone |
| Mark minimum | 16px | below this the bars close up and the void is lost |

Four configurations — horizontal, stacked, mark alone, wordmark alone — across three tones: Ink,
Signal, Knockout. The full sheet, with construction, clear space, minimum sizes and misuse, is on
the **Logo** page of the Figma file.

---

## 5. Spacing

Base unit 4px.

`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120`

| Token | Desktop | Mobile |
|---|---|---|
| `section-gap` | 96px | 64px |
| `container-max` | 1200px | — |
| `gutter` | 24px | 20px |
| `card-padding` | 24px | 20px |
| `element-gap` | 16px | 16px |

---

## 6. Shape and elevation

### Radius — hard cap 8px
| Token | Value | Applied to |
|---|---|---|
| `radius-xs` | 2px | Tags, eyebrow chips |
| `radius-sm` | 4px | Buttons, inputs, selects |
| `radius-md` | 6px | Cards, FAQ rows, file upload |
| `radius-lg` | 8px | Calculator panel only |

Nothing exceeds 8px. No pills, no `9999px`. Large radii read startup-cute, which the brief bans,
and every competitor uses them.

### Borders
1px `--color-frost` for dividers and card edges.
1px `--color-steel` for interactive control boundaries.

### Elevation — near-invisible, from Tailscale
| Token | Value |
|---|---|
| `shadow-sm` | `0 1px 2px rgba(12,17,22,0.04)` |
| `shadow-md` | `0 4px 16px rgba(12,17,22,0.08)` |
| `highlight-inset` | `inset 0 1px 0 #FFFFFF` |

Do not exceed 8% shadow opacity. Elevation comes from the Paper-on-Daylight value step and the
hairline, not from shadow. The inset white highlight is used only on the calculator panel.

### Focus
2px `--color-signal` ring at 2px offset, on every interactive element. Always visible on
keyboard focus. Never removed.

---

## 7. Motion

The references are all static, calm and matte. Six of the seven brand words survive that;
**"alive" does not.** The calculator is the only thing on the page that moves, so motion is a
first-class part of this system rather than an afterthought.

| Token | Value |
|---|---|
| `duration-fast` | 120ms |
| `duration-base` | 180ms |
| `duration-slow` | 280ms |
| `ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` |

Rules:
- The calculator's figures roll to their new value over `duration-slow` with `ease-out`.
  Tabular figures mean the roll causes zero layout shift.
- Hover and focus transitions use `duration-fast`.
- Animate `transform` and `opacity` only. Never width, height, top or left.
- One or two animated elements per view. No scroll-jacking, no parallax.
- Every animation must be wrapped in `prefers-reduced-motion: reduce`, which disables the roll
  and snaps to the final value. The number must always be correct and readable without motion.

---

## 8. Components required

Only what the page needs.

| Component | States / variants |
|---|---|
| `Button / Primary` | default, hover, focus, disabled |
| `Button / Secondary` | default, hover, focus, disabled |
| `Field / Text` | default, filled, focus, error |
| `Field / Upload` | empty, file-selected, error |
| `Card` | default, highlighted |
| `FAQ Row` | collapsed, expanded |
| `Nav` | desktop, mobile |
| `Footer` | desktop, mobile |
| `Wordmark` | single |
| `Eyebrow` | single |

### Button specs
**Primary** — Signal fill, Paper text, `radius-sm`, padding 12px 20px, height 44px,
Instrument Sans 500 / 15px.
Hover: darken Signal to `#1540D6`. Focus: 2px Signal ring at 2px offset.
Disabled: Frost fill, Steel text, no shadow, `cursor: not-allowed`.

**Secondary** — transparent fill, 1px Steel border, Ink text, same metrics as Primary.
Hover: border to Ink, background to Haze. Sits beside Primary at equal weight, differentiated
only by fill (Tailscale).

Minimum touch target 44px on all controls.

### Field specs
Height 44px, `radius-sm`, 1px Steel border, Paper fill, 12px horizontal padding,
Instrument Sans 400 / 16px (16px prevents iOS zoom on focus).
Visible label above the field in `body-sm` — never placeholder-only.
Focus: border to Signal, plus the 2px Signal ring.
Error: border to Flag, message below the field in `caption` Flag, with `role="alert"`.

---

## 9. System-wide refusals

- No gradients, glows, blurs or glassmorphism.
- No shadow above 8% opacity.
- No border radius above 8px.
- No font weight above 500.
- No second accent colour.
- No `#000000`, no `#FFFFFF` page background.
- No centred body copy.
- No stock photography, no abstract 3D, no illustrated mascots.
- No alternating dark and light section bands. One floating dark **panel** is allowed and used
  once, in "Why Nordic Logic" (§16) — it does not touch the edges of the screen, so it does not
  band the page. A second one would.
- No statistics, and no recovery figure stated as fact — every number on the page is an estimate.
- **Superseded:** "No icon in the wordmark." There is now a mark — see §4. The rules that replace
  it are below.
- No recolouring the mark outside Ink, Signal and Knockout. Never red: `--color-flag` is reserved
  for form validation and must never appear in the identity.
- Never fill the void, outline the mark, stretch it, rotate it, or add an effect to it. The void
  is the only reason the mark means anything; filling it leaves a decorative monogram.
- The wordmark is never set in Signal. The mark may be; a run of text may not.

---

## 10. Run 2 build record — what exists in Figma

File: `https://www.figma.com/design/EzGVu3hhkt1THcxui26819/Nordic-Logic---website`
The pre-existing `notes` page was not touched.

### Pages
`notes` (untouched) · `Foundations` · `Components` · `Hero`

### Variables — 54 across 4 collections, 0 hardcoded values in any component
| Collection | Mode | Count | Contents |
|---|---|---|---|
| Primitives | Value | 10 | Raw hexes, scopes hidden (`[]`) so they never pollute pickers |
| Color | Light | 16 | Semantic tokens, every one aliased to a primitive |
| Spacing | Value | 22 | `space/4`–`space/120` plus 9 layout tokens |
| Shape | Value | 6 | 4 radii (2/4/6/8) and 2 stroke widths |

Every variable has explicit scopes and WEB code syntax in `var(--token-name)` form,
so Run 3 can pull them straight into CSS custom properties.

### Text styles — 22
`Desktop/*` (14) · `Mobile/*` (6 display overrides) · `Brand/wordmark-nav`, `Brand/wordmark-footer`

### Effect styles — 3
`shadow-sm` (4%) · `shadow-md` (8%, hover only) · `highlight-inset`

### Components — 9 sets, 29 variants
| Component | Variants |
|---|---|
| Wordmark | Size=Nav, Size=Footer |
| Eyebrow | Type=Plain, Type=Chip |
| Button | Style=Primary/Secondary × State=Default/Hover/Focus/Disabled (8) |
| Field / Text | Default, Filled, Focus, Error |
| Field / Upload | Empty, File-selected, Error |
| Card | Default, Highlighted |
| FAQ Row | Collapsed, Expanded |
| Nav | Desktop, Mobile |
| Footer | Desktop, Mobile |

Audited: **0 unbound fills or strokes** across all 9 sets.

### Hero
- `Hero / Desktop 1440` — nav, headline, sub-line, three supporting facts, trust line, calculator panel
- `Hero / Mobile 375` — headline first, calculator stacked below it, never side by side
- `Calculator / State comparison` — 500,000 EUR against 1,200,000 EUR, showing the reflow

### Carried into Run 3 as code-only requirements
1. **Tabular figures.** Figma's plugin API rejected `setRangeFontFeature('TNUM')` on all 16
   numeric nodes, so this is not expressed in the file. In code it is mandatory:
   `font-variant-numeric: tabular-nums` on every currency figure. IBM Plex Mono is monospaced
   so the breakdown rows are already safe; the Schibsted display figure is the one that needs it.
   Without it the calculator's roll animation will shift layout.
2. **Motion.** Section 7 tokens are not representable as static frames. Build them in code.
3. **Focus rings** are drawn in Figma as a two-layer shadow (2px canvas gap, then 2px Signal).
   In CSS that is `box-shadow: 0 0 0 2px var(--color-bg-page), 0 0 0 4px var(--color-border-focus)`.

### One design note discovered during the build
The alternate calculator state earned its place immediately: at 1,200,000 EUR the figures were
wrapping mid-number (`€24,` / `000`) because the text nodes were set to wrap. Fixed by making every
numeric node hug its width. The honest reflow that remains is the range line growing to two lines,
which makes the panel 19px taller — worth knowing before the code build.

---

## 11. Run 2 revision — approved after the motion prototype

Prototype: `prototypes/hero-motion.html`. These decisions are **final** and apply site-wide.

### 11.1 The two-tone heading — use this everywhere

Headings are **one element, one colour, two alphas**. The second sentence is a `<span>` at the
same ink colour with `opacity: .55`, set at the **same size and the same weight**, forced onto its
own line with `display: block`.

```html
<h1 class="title">
  Know what your carriers owe you.
  <span class="quiet">Send your invoices, get every billing error back in 48 hours.</span>
</h1>
```

This replaces the old headline-plus-sub-line pattern completely. It reads as less text, it improves
hierarchy without adding a type size, and it lets a section carry two sentences in the space of one.
Apply it to every section heading on the site, not just the hero.

Do not substitute a separate grey token for the quiet half. The effect depends on it being the
*same colour at lower alpha* — a different grey reads as a second element.

### 11.2 Final hero copy — locked

| Slot | Copy |
|---|---|
| Title, full ink | Know what your carriers owe you. |
| Title, `.quiet` at 55% | Send your invoices, get every billing error back in 48 hours. |

The three supporting facts use the same device inline — statement in ink, qualifier at 55%:

- **35% of what we recover.** <span>The market standard is 40–50%.</span>
- **No setup fee.** <span>Nothing to pay to get started.</span>
- **30 days free.** <span>No commitment, cancel any time.</span>

The separate trust line is cut. The old sub-line and the old 9-word headline are retired.

### 11.3 New tokens — dark surface

The calculator stage is a dark surface inside a light card. Ink is a *text* colour and was never a
surface, so these are additions:

| Token | Hex | Role |
|---|---|---|
| `--color-bg-inverse` | `#0F151B` | The dark stage. Blue-cast, lifted off Ink so it reads as a surface. |
| `--color-bg-inverse-card` | `#19212B` | Cards sitting on the dark stage. |
| `--color-border-inverse` | `#2A3542` | Hairlines on the dark stage. |
| `--color-text-on-inverse` | `#8B98A6` | Secondary text on the dark stage. 6.2:1. |
| `--color-signal-lift` | `#5B82FF` | **Required.** Signal `#1B4DFF` only reaches **3.1:1** on `#0F151B` and fails AA. This lift is 5.3:1. Use it for any blue on a dark surface — never Signal itself. |

`--color-signal-lift` is an accessibility fix, not a second accent. It is the same brand blue,
lightened only so it stays legible. It must never appear on a light surface.

### 11.4 Tabular figures — rule narrowed

Section 3 required tabular figures on every currency value. That is wrong for display figures:
Schibsted gives the comma a full digit width, so `€6,500` renders as `€6 , 500`.

- **Tabular** (`tabular-nums`) — values in columns, right-aligned values, anything with content to
  its right that must not shift. The mono breakdown rows and the spend readout.
- **Proportional** (`proportional-nums`) — large left-aligned display figures. Nothing sits to
  their right, so there is no shift to guard against, and the comma spacing is correct.

### 11.5 The hero sequence

Five stages, ~5.5s, then it becomes a live instrument. It plays once on load and **never replays on
input** — changing the spend cuts straight to the resolved state and recomputes.

1. **Feed** — real invoices (carrier, invoice number, line items, total) rise from below in three
   columns, pushing each other up and rolling out of frame while more keep arriving.
2. **Stop and zoom out** — the feed scales to 62%, revealing the whole pile.
3. **Flag** — five invoices light up with the error type named on them; the rest drop to 12%.
4. **Merge** — the five converge to the centre and fade as the recovery figure is revealed in
   their place.
5. **Return** — the figure splits; what the client keeps lands large, our 35% shrinks to a chip.

No scan line. No stage meta bar. The panel answers one question only: what could I get back.

### 11.6 Panel eyebrow

"Your free estimate" → **"Estimated recovery."** It describes the output rather than implying the
figure belongs to the reader or that a service has been delivered. The caveat below the panel does
the honesty work: *An estimate, not a quote or a guarantee. Your real number comes from your own
invoices.*

### 11.7 Background dot field — SUPERSEDED, see §12.6

This described the motion-prototype spec: a 14px grid, dots that grew and turned Signal under the
cursor, and an 11-point cursor trail. **None of it shipped.** The field became movement-only with no
colour or size change and no trail. Kept only so the numbers below are not mistaken for current.

### 11.8 `color/text/quiet` — a Figma-only consequence

In CSS the two-tone device is `opacity: .55` on a span, so it needs no token. **Figma cannot
express "this variable at 55% alpha"** — it discards a manual opacity on any paint whose colour is
variable-bound. The quiet half therefore needs its own token in the file:

| Token | Value | Role |
|---|---|---|
| `base/ink-quiet` | `#0C1116` at `a: 0.55` | Primitive. Keep in lockstep with `base/ink`. |
| `color/text/quiet` | alias of `base/ink-quiet` | The quiet half of a two-tone heading. Scope `TEXT_FILL`. |

If `base/ink` ever changes, `base/ink-quiet` must change with it. They are the same colour.
In code, keep using `opacity: .55` rather than a second hex — the token exists to make Figma
behave, not to introduce a second grey.

### 11.9 Open reconciliation for Run 3

The prototype sets the hero title at **44px**, which is not on the type scale (`display` is 52,
`h1` is 40). Figma is on-scale at 52px in a wider column, and both read correctly. Before Run 3,
either add 44 to the scale or settle the hero on 52 — do not let the two drift.

---

## 12. Run 3 revision — approved after the built page

### 12.1 Section eyebrows are gone

The small mono all-caps label above each section heading has been removed everywhere.
It was an AI-design tell, and it was **redundant** — the eyebrow said "Where the money hides"
and the heading underneath said "Five things we look for." Two labels, one section.

The section name is now the ink half of the heading and the description is the quiet half:

> **Where the money hides.** <span>Five things you will recognise from your own invoices.</span>

One layer instead of two, less text, and the section name becomes the actual `<h2>` — better
semantically and for the nav anchors. Applied to all five sections.

**The mono label inside the calculator stays.** "ESTIMATED RECOVERY" labels a control, not a
section. Different job.

### 12.2 Hero is stacked at every width

The copy sits above the calculator on desktop as well as mobile. To keep the top of the
calculator above the fold on a 900px viewport: text block capped at 640px, hero padding
reduced to `pt-10 md:pt-14`, desktop stage height reduced from 420px to 360px.

Title copy is final:

| Half | Copy |
|---|---|
| Ink | Know what your carriers owe you. |
| Quiet, 55% | Every billing error back in 48 hours. |

Shortened rather than shrunk — the two-tone device depends on both halves sharing a size and
weight, so reducing the second line would have destroyed it. "Send your invoices" moved down
to the CTA, where it is an instruction rather than a claim.

### 12.3 Three invoice layouts, one per carrier

Built from each carrier's published invoice structure, differing **structurally** so they read
as different shapes at 62% zoom:

| Carrier | Structure |
|---|---|
| FedEx | Tracking-ID led, then the dimension block (DIM / BILLED / ACTUAL) that appears only when a package is billed on dimensional weight, rule, total |
| DHL | Three-up summary strip (freight / extra / discount), 10-digit waybill, origin→destination with pieces and billable weight, boxed total |
| UPS | Centred mark with a rule, account and billing period, indexed service lines, tinted total strip |

**No carrier brand colours.** All three render in the onyx palette. Nordic Logic's business is
disputing these companies' invoices; using their palettes would imply a relationship that does
not exist, and it is trademark use.

### 12.4 Result composition — one centred axis

Previously the recovery card lifted to `-88%` while the client's share sat bottom-left, giving
the frame two disconnected corners. Now everything sits on a single centred axis: the recovery
card shrinks toward the centre and settles above, the client's share is centred below it, and
the fee chip is centred under that.

This is a deliberate exception to §3's "text is left-aligned, never centred". That rule governs
prose. This is a display composition inside a graphic frame that is now up to 1200px wide, where
left-aligning the figure against a centred card would look broken.

**The invoices now clear completely** at the end — `opacity: 0` plus `visibility: hidden` once
the fade finishes, so nothing lingers faintly behind the result.

### 12.5 Replay is an icon

A circular-arrow icon parked top-right inside the dark stage, `aria-label="Replay the audit
sequence"`. Moving it out of the bottom row lets the primary CTA run full width.

### 12.6 Dot field — repel, not highlight

| Property | Value |
|---|---|
| Grid | 11px |
| Dot | round, 1.05px radius |
| Colour | `rgba(12,17,22, 0.17 × strength)` — strength per dot since 2026-12-05, see **Depth** below |
| Reach | 170px |
| Displacement | 13px at the centre, falling off with the square of distance |
| Hold | 320ms sitting where it was pushed, before the return starts |
| Return | eased at 0.1 per frame once the hold expires |

Dots are pushed away from the cursor and ease back. **Movement only** — no colour or size
change. The multi-point trail is gone: per-dot return easing produces the wake on its own and
costs a fraction as much.

**Visibility: size and alpha are not interchangeable here.** A sub-pixel dot spends most of its area
in antialiasing, so raising alpha alone lifts the faint edge more than the core; growing the dot is
what puts more device pixels at full coverage. Both were raised together. Measured peak alpha on the
canvas: **43/255**, from 36.

**Reach was widened from 120px to 170px** — the same displacement law over **twice the area**
(π·170² / π·120² = 2.006).

**The hold is what makes the return read as a delay.** Easing alone starts home the instant the
cursor leaves; the dot now sits where it was pushed for 320ms first. This has a trap: during the hold
nothing moves, so the idle-stop heuristic below would end the loop with dots frozen out of place and
nothing left running to bring them back. The stop condition therefore also requires that no dot is
still holding.

Performance notes, all of which matter at ~10,700 dots:
- The canvas is never cleared wholesale during motion. Only the dirty rectangle — dots currently
  displaced, unioned with last frame's — is cleared and redrawn.
- The loop stops when a stationary cursor is holding dots out and nothing is changing. It must
  **not** stop that way once the cursor has left, or the return stalls a fraction short of rest
  and the final clean repaint never fires, leaving residue on the canvas. Nor while any dot is
  inside its 320ms hold, for the same reason.
- **The browser pane cannot verify any of this.** `requestAnimationFrame` measured 1 frame in 25
  seconds there — 0fps — so the repel, the hold and the return can only be checked in a real
  window. The static field can be measured (peak alpha above); the motion cannot.
- One full repaint when everything reaches rest, which guarantees a clean resting field.

**Depth — Liam, 2026-12-05.** The flat field read as flat. Each dot now carries a resting strength
(1 = the old 0.17), worked out from the page on every full redraw, so no section is marked up.
Picked by eye in a throwaway lab on the real page; values live in `web-v2/components/dotDepth.ts`:

| Setting | Value | What it does |
|---|---|---|
| Strength | 0.5 | every dot, before the rest |
| Hero fade | **off** (same day) | it left the title/line/buttons band nearly bare under full-strength dots behind the nav — "weird", Liam; the calm behind text gives the title its room instead |
| Glow round visuals and frames | 2.6, reach 320px | strongest at the edge; visuals are `[role=img]`, figures, `[data-dots=bloom]` **and every opaque rounded box ≥240×120** (cards, panels, trays), outermost only |
| Calm behind and round text | 0.75, reach 90px | headings, paragraphs, list items — not text sitting on a frame |
| Patchiness | 0.4 | slow value noise, ~190px, tied to the page |
| Wander | 36px | every boundary pushed in and out by slow noise |
| Blue | 0.3 | the strongest dots lean towards Signal |

**No edge anywhere — Liam: "seamless… like paint".** Every falloff is long and smooth; every
boundary wanders (so a halo is a blot, not a rounded rectangle); overlapping halos blend
(`1-(1-a)(1-b)`) and calms take the max, so neighbouring cards leave no seam; strength is quantised
into 129 levels and dithered by one level (dither tied to the page, so scrolling doesn't shimmer),
so a long gradient never shows as contour bands.

- **The grid scrolls with the page** now: the depth belongs to the page, so the dots travel with it.
  The whole field is redrawn once per scrolled frame and when the page's layout changes size.
- **The cursor lights dots the field has faded to nothing** — a level-0 dot is skipped only when it
  isn't glowing, so hover answers everywhere.
- **The dirty rectangle's edges are snapped to the gaps between dots.** Left where the maths put
  them, they cut through a row of resting dots, which were half-cleared and repainted every frame
  and showed as a darker (or fainter) seam round the cursor's patch.
- DPR is recomputed on resize. Capturing it once renders at a stale ratio after a monitor change
  or browser zoom.

---

## 13. Section icons — RETIRED

Five circle-framed icons (parcel, fuel drop, duplicate documents, location pin, house) sat at the
top of the "Where the money hides" cards. `SectionArt.tsx` and its stylesheet have been **deleted**.

They were superseded twice over: the two promoted cards took documents instead (§17.3), and then the
three small cards took record fragments (§17). At that point every card carried a specific artefact
and the icons were a second, vaguer picture of the same thing sitting above it. An icon of a parcel
adds nothing beside an invoice line that names the parcel.

Kept in this record because the reasoning applies to anything similar later: **a generic mark and a
specific artefact do not belong in the same card.** If icons return, they belong somewhere with
nothing concrete to show.

---

## 14. The "How it works" map

Six steps, drawn as **one continuous pen stroke**. The stroke touches down to the left of the first
step, loops around each title in turn, travels on to the next, and circles the last one twice. It
never lifts — there is not a single break in the path from the first step to the last.

**The stroke is the frame.** There are no cards, no icons and no step numbers: the line carries the
order and each loop carries the frame.

References: Ramp's connected collage for the layout, wiz.io's attack-path visualisation for the
motion — a graph that grows outward from one origin, unhurried, each element arriving with its line
rather than after it.

### 14.1 Why it is a filled shape, not a stroked line

A pen stroke is not an even line: it swells and thins, and it tapers to nothing where the nib lifts.
**SVG cannot vary stroke width along a path.** So `components/mapPath.ts` produces two things from
the same points:

- `centre` — the unbroken centreline. Used for the reveal mask, and for measuring how far along the
  stroke each loop finishes so the text can be timed to it.
- `outline` — that centreline offset either side by a width profile and closed into one shape. This
  is what is actually painted, with `fill`, not `stroke`.

**The width profile is where "computer-made" lives or dies.** The first version varied width with a
sine. A sine has a period, and the eye finds a period instantly — that is what read as plotted
rather than drawn. The current profile has no period. In order of how much each part matters:

1. **Curvature.** A hand slows into tight turns and speeds up on the straights — handwriting follows
   a two-thirds power law between speed and curvature — and a pen lays down more ink the slower it
   moves. So the stroke swells through every loop and thins along every sweep between them. This is
   the single thing that makes it read as drawn, and no amount of wobble substitutes for it.
2. **Nib angle.** The contact patch is not a circle, so width also depends on the angle between the
   direction of travel and the angle the pen is held at — taken as −35°, where a right hand sits.
3. **Pressure drift.** Seeded 1D value noise, fractal-summed. Slow, and never repeating.

Then an **asymmetric taper** — 26px of flick where the pen lands, 190px of release where it lifts,
measured in absolute px rather than percentages, because a taper expressed as a fraction of the path
scales with how long the map happens to be, which is not how a pen works. The two edges are offset
by independently noised amounts, so the stroke is never a mirror image of itself.

`MAX_W = 3.6px`, allowed to reach 1.15× that in the slowest turns.

The centreline also carries a **micro-tremor** — a slow ±0.55px wander along its own normal. A
mathematically exact curve is the second tell after periodic width. It is applied before the outline
is generated, so the reveal mask wanders with the ink rather than beside it.

Because the paint is a fill, it cannot be drawn with `stroke-dasharray`. It is revealed instead by
an **animated mask**: a fat white stroke along the centreline, dashed to its own length, whose
`stroke-dashoffset` runs 1 → 0. That keeps the draw scrubbable and reversible.

### 14.2 The loops are generated, and sized to their text

`HowItWorks.tsx` measures the rendered title boxes in `useLayoutEffect` (and again on every
`ResizeObserver` fire) and passes them to `buildMap`. Each loop is generated around its own box, so
**a loop is as big as the words inside it** — "You decide" gets a small ellipse, "Sign a power of
attorney" a wide one.

Each loop also carries a seeded per-step character — a slight tilt, its own padding, a noise-driven
radius rather than a sine — so no two match, without any of them looking like a different drawing.
The loop centre also **migrates** slightly over the circuit, because a hand does not pivot around a
fixed point. That is what stops the second pass of the double circle from landing exactly on the
first, and what keeps a single loop from closing perfectly.

**"Carriers resolve" is circled twice**, with a spiral `grow` so the second pass sits outside the
first and both read. The map arrives at the money and underlines it. Done on every step it would be
a tic; done once it is emphasis.

### 14.3 Routing: the stroke goes around text, never through it

Both layouts had the same failure and it is worth stating once: **the sentence sits directly below
its title, so any connector that leaves a loop downwards cuts straight through the text.**

- **Wide (3x2).** The long sweep between rows leaves the loop, lifts, runs out to the right-hand
  channel past the column, drops in the clear, then crosses back left below the first row's
  descriptions.
- **Stacked column.** The column is capped at **440px and centred** at every width. The descent
  channel is derived from the scene width, so letting the scene fill a tablet container threw the
  stroke out to the far edge and back on every step while the text stayed in a 300px column in the
  middle — which is what made the tablet layout look wrong. There is no room in that column for a
  turn-back — a reversal makes a visible
  pen point, and the brief was explicit that the line must stay round. So the loops **alternate which
  side they start on** (`from = π` or `0`): a loop entered on the left finishes on the right, the
  stroke descends the right-hand channel past the sentence, and enters the next loop on the right.
  The next one finishes on the left, and it descends the other side. Exit and entry are always on
  the same side, so there is no crossing and no reversal anywhere in the column.

### 14.4 Scroll-scrubbed, with a pin

On a screen at least 1000px wide and 720px tall, and without `prefers-reduced-motion`, the section
pins for **1.3 screens** while scroll draws the map. Progress maps 1:1 to scroll position, so it is
**reversible** — scrolling back un-draws it. Everywhere else the same loops render as the stacked
column, which plays once when it scrolls into view.

The pin is gated on viewport height on purpose: a short laptop would get a map cut off while the
page was held still, which is worse than no pin.

**Paint synchronously in the scroll handler — do not gate it behind `requestAnimationFrame`.**
Scroll events are already frame-throttled and the work is a handful of style writes. An rAF gate
stops updating wherever rAF is throttled, which leaves the map frozen part-drawn rather than simply
un-animated.

### 14.5 Text timing: title first, sentence after

The two layers are never revealed together. Each step's title rises as its loop closes
(`mark − 0.012 → mark + 0.02`) and its sentence follows afterwards
(`mark + 0.03 → mark + 0.065`). The stacked column does the same in CSS, with the description
delayed 260ms behind its title.

`marks` come from the real cumulative arc length of the centreline, so the text is tied to where the
pen actually is rather than to a guessed fraction.

### 14.6 `usePlayOnce` must use a callback ref

`HowItWorks` renders **a different tree either side of the pin breakpoint**, so the observed element
is swapped out on resize. An effect keyed on a `useRef` object never re-runs for that, and the new
element is never observed — the stacked section then sits at opacity 0 permanently. The hook holds
the node in state via a callback ref instead, so it re-observes whenever the node changes.

### 14.7 What could not be verified locally

The browser pane throttles `requestAnimationFrame` and delays scroll-event delivery, so **the scrub
interaction itself could not be exercised there** — only the geometry, by forcing progress to 1. The
map, the routing and both layouts were confirmed visually. The scrubbing needs a real browser window
to sign off.

Two traps that cost time here, recorded so they are not repeated:

- `html { scroll-behavior: smooth }` in `globals.css` animates programmatic `scrollTo`, so any
  scripted test reads stale values unless it sets `scroll-behavior: auto` first.
- **Navigating to the same URL with only a different `#hash` does not reload the page.** A whole
  round of "the mobile section is blank" was a stale document still running the previous bundle.
  Use a changing query string to force a real load.

---

## 15. Section motion

`components/Reveal.tsx`. One observer per group; direct children fade and lift 14px into place in
document order, 620ms on `--ease-out-soft`, staggered 70ms.

Deliberately small. The page sells care and precision, there is already a lot of motion in the hero
and the map, and anything that swoops undercuts the thing the page is trying to establish.

**Nothing is hidden until the client has armed it.** The hidden state is applied in a layout effect
after mount, not in the markup. If the JS never runs, or an observer never fires, the page renders
as plain static content rather than as six invisible sections. Armed in `useLayoutEffect` rather
than `useEffect` so it lands before paint and the content does not flash in and then hide itself.

Applied to: where the money hides (heading, then the five cards), why Nordic Logic, about, the FAQ
(heading, then the six questions), and the final CTA. Not the hero, which has its own sequence.

A section jumped over — an anchor link straight to the FAQ — is never observed and stays hidden
until it is scrolled back to. That is correct behaviour, not a bug: it is off screen either way.

---

## 16. "Why Nordic Logic" as a floating panel

Was a full-bleed white band with a plain definition list — the flattest thing on the page. Now a
panel that floats inside the container, so the dot field runs around and behind it. That is where
the depth comes from; the band it replaced sealed the field off.

**Settled: the panel is dark** — `--color-onyx` with `--color-onyx-card` items on `--color-onyx-line`
hairlines. It is the only dark object on the page.

Why dark won:

- **It lands on the right section.** "Nothing if nothing" — 35%, no setup fee, nothing owed if we
  recover nothing — is the commercial promise, and it was previously the least emphasised thing on
  the page. It now sits inside the one element that stops the eye.
- **The depth is real rather than implied.** The light version relied on a haze/daylight step of
  about 3% luminance, which had to be looked for. A dark panel sits forward without needing the
  shadow to say so, and the dot field reading right up to its edge does the layering.
- **It gives the page a spine.** Light hero → light cards → dark panel → the hand-drawn map. Before
  it, everything between the hero and the map was one continuous pale field.

Measured contrast: sentences **5.52:1**, terms **16.23:1**, both AA. Card against panel is 1.13:1 —
deliberately faint, enough to read as two surfaces without becoming stripes.

Reference: the "An agent for every use case" panel on monday.com. **Two things deliberately not
copied:**

- **The radius.** Theirs is ~24px. §9 caps us at 8px, and a single large-radius panel would read as
  imported from a friendlier product than this one. Held at `--radius-lg` (8px).
- **The internals.** Theirs is a pill list beside a carousel. Ours is four peer facts, and they are
  not a sequence, so they stay a 2x2 grid.

The depth comes from **two surface levels** instead of from roundness. Shadow stays inside §9 — 4%
at 1px, 7% on the wide soft drop.

**Watch when reviewing:** the panel is a large tonal event immediately before the hand-drawn map, and
the two compete for attention in sequence. That is the one thing to check on a real scroll.

---

## 17. "Where the money hides" — the bento and the bleed

Five equal cards became a bento, after the "Cards & Expenses" grid on ramp.com. Two ideas are
borrowed and they are worth keeping separate, because only one of them creates depth.

### 17.1 Unequal weighting on a strict grid

Row one is **7/5** on a twelve-column grid; row two is three equal. The grid stays rigid while the
weighting does not — 6/6 would read as two equal boxes and break nothing.

**The size means something.** Dimensional weight and fuel surcharge are the two biggest recurring
overcharge categories, so they take the large boxes. Emil should confirm that ordering; it is his
domain, not mine, and swapping which two are promoted is a one-line change.

### 17.2 The bleed

The illustration is **much larger than an icon, anchored to an edge, and cropped by the box**. That
crop is the entire trick: it implies the document continues past the frame, which is what reads as
depth. A centred illustration with margin around it produces none of it, at any size.

**Only the two large boxes get a document.** The three small ones get a *record fragment* instead —
a couple of lines lifted out of an invoice rather than an invoice — so they echo the large boxes at
a smaller scale without repeating them. They keep their §13 icons above the text.

### 17.3 The illustration is a document, not a drawing

Ramp's illustrations are screenshots of their product. Nordic Logic has no product UI — there is no
dashboard, only a CSV and Emil. So the illustration is the one thing in this business that is
visually specific: **a carrier invoice with the overcharge circled**.

This also avoids inventing a third illustration style. Two invented styles were already rejected on
this project before the icons landed; an invoice is a real artefact rather than a fourth attempt.

`components/SpecimenInvoice.tsx`, **not** the hero's invoice components. Those run at 7.5–9.5px
because they are seen at distance in a field of dozens; scaled up for a close-up they are illegible.
A close-up needs a genuinely more detailed document, on a light "printed" surface rather than the
hero's dark screen one — the hero is invoices *en masse, at distance* (the haystack), this is *one
invoice, close enough to read* (the needle).

Every figure on these sheets is a specimen built from published format documentation, and **each
sheet says EXAMPLE on its face**. At this size the document is legible enough that it has to.

### 17.4 The finding is said out loud

**No brush here.** A pen mark was tried and dropped: the pen belongs to "How it works", and circling
a line only points at it — it does not say what is wrong with it.

Instead, message bubbles overlapping the sheet, after the notification bubbles on ramp.com. **The
document carries only numbers; the bubbles carry what a person noticed about them.** That split is
the whole point — it is the difference between a statement and an audit. Two per box: what was
found, then what it cost, with the figure in Signal.

No emoji, unlike the reference. The voice here is sober.

**The arithmetic is internally consistent, deliberately.** The dimensions divide by the stated
divisor to give the billed weight, the charges sum to the total, and each stated overcharge is the
difference the bubble describes (60×40×38÷5000 = 18.2 kg billed against 50×35×30÷5000 = 10.5 kg
actual; €61.40 × 10.5/18.2 = €35.42, so €25.98). Wrong arithmetic on a page about auditing invoices
is the one detail a finance lead would notice.

**They reveal and then hold — no loop.** A permanent loop in the corner of a page pulls at the eye
for as long as the reader is there. Instead **the whole section re-arms when it leaves the screen**,
so coming back to it plays the findings again. `useInView({ replay: true })`, applied to this
section's bubbles, icons and card reveal; the rest of the page still latches and rests.

**Nothing arrives at the same moment as anything else.** Delays are 260/980ms in one box and
520/1400ms in the other, over 620ms and 700ms. Simultaneous arrivals read as one mechanical event
rather than as two findings.

There is no "EXAMPLE" label. It was tried and removed as over-addressing something already obvious
from context; the figures remain illustrative and the code says so.

**All five boxes animate, not just the two large ones.** Motion on some and not others reads as a
hierarchy nobody intended. Each small record has one element that arrives after the rest — the
duplicate line slides out from under its twin, the correction fee lands on an address, the
residential tag drops onto a business address — so in every case **the motion is the finding**,
not decoration added to make the box move. One bubble each, against two on the large boxes.

The bubble itself lives in `bubble.module.css` and is `composes`d into both scales, so the section
reads as one device at two sizes rather than two things that happen to look similar.

### 17.5 The crop runs downwards only, at every width

It takes the total line, which says "there is more document below" at no cost, while a side crop
would cut the figures the bubbles are talking about.

**The bubbles reach sideways rather than sitting on top of the sheet**, into the empty half of the
card — which is also what fills a 665px box that would otherwise hold a document in one corner and
text in another. How far they reach is per-card (`reach`): the 7-column box has 220px of room beside
its sheet, the 5-column box about 70px.

### 17.5.1 Two things are measured, not chosen

Both exist because a value tuned at one width is wrong at every other one — the sheets are different
heights, their flagged lines sit at different depths, and the bubble text rewraps as the column
narrows.

- **Bubble placement is anchored to the flagged row**: one sits above it, one below, so the charge
  they are discussing is never covered. Percentage placements that cleared the charge on desktop
  landed squarely on it on a phone — measured, both cards read clean at 375, 820 and 1280.
- **The in-flow crop depth is derived from where the lower bubble ends**, leaving 16px beneath it and
  cutting whatever remains. Hand-picked depths either cut the bubble on a phone or left nothing
  cropped on a tablet.

The DHL sheet carries a fourth charge line so there is enough document past its flagged row for the
crop to read as a crop — with three lines only 15px was left to cut.

**The two sheets are deliberately different heights** (about 50–75px apart, depending on width). The
FedEx sheet carries a zone row the DHL one does not; the DHL billing period sits in its header
rather than taking a row of its own. Two documents of matching height beside each other read as a
template rather than as two real invoices.

### 17.6 Two layouts, one component

Below the bento breakpoint the document sits in **normal flow underneath the text**, and a negative
bottom margin pulls its foot past the end of the card so the card's `overflow-hidden` cuts it there.
At `lg` it lifts out of flow, anchors to a corner and is cropped by position instead. The animation
plays on a phone exactly as it does on a desktop.

**All five cards sit on `--color-daylight`, at every width.** Everything placed inside them — sheets,
record fragments, bubbles — is paper. A paper document on a paper card has nothing to separate it,
which is exactly how the promoted boxes looked on a phone before this.

**A Tailwind trap that hid this for a round:** `Card` had `bg-paper` baked into its class string, and
passing `bg-daylight` through `className` did nothing. Two `bg-*` utilities have the same
specificity, so which one wins depends on their order in the generated stylesheet, not on the order
they appear in the attribute. `Card` now takes a `surface` prop instead.

**A width trap:** once the sheet lifts out of flow its wrapper is shrink-to-fit, so `width:
min(380px, 100%)` has nothing to resolve the percentage against and the whole sheet collapses. It
needs an explicit `width: 380px` at `lg` and the fluid rule only below.

### 17.7 A transform trap worth remembering

Recorded because it will come back the next time anything is measured inside a scaled box. The wide
box scales its sheet with a CSS transform. `getBoundingClientRect()` reports **post-transform**
pixels, while an absolutely positioned child is placed in the **untransformed** local coordinate
space — so measuring a row with `getBoundingClientRect` applies the scale twice and whatever is
being positioned lands somewhere else entirely. Use `offsetLeft` / `offsetTop` / `offsetWidth` /
`offsetHeight`, which are layout values and transform-independent.

---

## 18. "Why Nordic Logic" — four diagrams

The panel was the plainest thing on the page: four sentences in a grid, with the dark surface doing
all the work. Each card now carries a small diagram.

### 18.1 Diagrams, not documents

**The device from §17 was deliberately not reused**, for three reasons in ascending order of how
much they matter:

1. **The panel is dark and every artefact we own is paper.** White sheets and white bubbles inside
   the onyx panel either fight it or force dark sheets, which then collide with the hero's dark
   invoices. The constraint pushes elsewhere before taste does.
2. **There is nothing to photograph.** §17 works because each item *is* a document — numbers on paper
   you can point at. "We audit three carriers", "sub-accounts", "35%" are facts about an
   arrangement. Forcing a document around them is the invented-illustration trap that §13 records.
3. **It would have undone the bento.** The point of §17 was breaking five identical boxes. If every
   section becomes box + illustration + bubble, the repetition simply moves up a level: five
   identical sections instead of five identical boxes.

So the register is schematic — line and bar, *drawn* rather than depicted. **No bubbles here**; the
bubble is §17's signature and keeping it exclusive is what makes the two sections read as different.

### 18.2 Equal boxes, unlike the money grid

There, size encoded frequency — dimensional weight genuinely is more common than a residential
surcharge. Here the four are peers, so unequal sizing would encode something false. Each card is a
flex column with the diagram pushed to its foot, so all four figures sit on one line however many
lines each sentence runs to. Measured equal at 239px.

### 18.3 No figures, anywhere

The comparison shows relative bar lengths and the fee shows a proportion, neither with a number
attached. Every rate we could print would be invented, and inventing numbers on a page about
auditing invoices is the worst possible place to do it. The card text carries the one real number.

### 18.4 Colour on the dark panel

**Signal itself is unusable here — 2.75:1 on `--color-onyx-card`.** The accent is
`--color-signal-lift` (4.70:1) and neutral marks are `--color-onyx-text` (5.52:1); both clear the
3:1 that meaningful graphics need.

Hairlines are **onyx-text at 65%** (3.13:1), *not* `--color-onyx-line`. Onyx-line is a 1.30:1 border
colour — correct for the edge of a card that has a fill to define it, invisible when the line *is*
the drawing. The first build used it and the carrier rules effectively did not render.

### 18.5 The carrier tiles, and why they carry no logos

The "three carriers" box is a cluster of overlapping tiles reading `FEDEX` / `DHL` / `UPS` in mono,
after the integrations panel on monday.com.

**Their tiles carry partner logos. Ours cannot.** monday shows Slack and Gmail because those are
partners; Nordic Logic's relationship to these three carriers is the opposite — it files disputes
against them. Their trademarks on this page would imply an affiliation that does not exist, in the
one context where those companies are least likely to be relaxed about it, for a one-person company
at launch. §9 already refused their marks on the same grounds.

Naming a company in text to describe what you do is ordinary and necessary — the sentence above the
figure already does it. **The tile was always the device; the logo was never the point.**

One constraint the tiles impose: the horizontal padding must exceed the overlap, or each tile hides
the tail of the name on the one behind it. 18px padding against a 12px overlap.

### 18.6 The figures are centred — an off-centre pass was tried and reverted

The four figures sit **centred in their boxes and aligned to the card's own padding**, on the same
left and right edges as the title above them. Measured: 25px each side on desktop, 21px on mobile,
identical to the text inset.

A pass at breaking that grid was built and rejected in review. It is recorded because the reasoning
is worth keeping, not because the result was kept:

- Applying the §17 bleed to whole figures **cropped the carrier names clean off**. A 400px invoice
  has spare rows to lose; a 200px diagram does not, because every part of it carries meaning. The
  rule that survived the attempt — *only bars may overrun an edge, never text or glyphs* — is still
  the right rule if this is ever revisited.
- Aligning a figure to the top or bottom of its box leaves ~80px of dead space under the short ones,
  because the boxes are equal height and the figures are not. That reads as broken, not composed.
- Even with those corrections, the verdict was that the section needs the figures centred. Four
  aligned diagrams inside a single dark panel are already one composition; nudging each one off its
  own axis fights the panel rather than the grid.

### 18.7 The fee shows a conditional, not a split

It opens on an empty dashed track — nothing recovered, nothing owed — holds there a beat, and only
then does the recovery arrive with our share attached. A static split can only ever show the 35%,
which the sentence already says. It **rests on the informative state**, not the empty one, so a
reader arriving after the animation still sees something worth seeing.

### 18.8 Each card starts at a different moment

Every figure observes itself, which meant the top pair fired together and the bottom pair fired
together. Each card now carries a base offset (0 / 200 / 400 / 600ms) on top of its own internal
stagger, so the grid never fires as one at any scroll position.

### 18.9 Two layout traps, both caught by measuring

- **Bars must be sized against a track, not against the row.** As direct flex children they shrink to
  fit, and flex shrink is proportional to size — so the longest bar loses the most and the
  differences the diagram exists to show get flattened. With a `flex: 1` track between them, 82/54/97
  render as exactly 352/232/416px.
- **The fee split is a grid with `fr` units, not flex.** Two flex segments both shrink to make room
  for the gap; `65fr / 35fr` holds the proportion exactly (measured 0.35).
- **The branch diagram splits its paths from its nodes.** `preserveAspectRatio="none"` fills the card
  width but turns every node circle into an oval; scaling uniformly instead leaves the drawing
  letterboxed mid-card. The paths stretch, and the glyphs are HTML positioned on top. The connector
  SVG spans **only the gap between the two grid columns**, not the whole figure — a full-width SVG in
  percentage coordinates drifts as the card resizes and the wires stop meeting the glyphs.

---

## 19. Surfaces, and the contrast audit

### 19.1 The ladder

| Role | Token | Example |
|---|---|---|
| Page ground | `--color-daylight` #f7f9fb | everything sits on this |
| Section band | `--color-paper` #ffffff | About, the final CTA — full bleed, hairline top/bottom |
| Card | `--color-mist` #e8eef7 | the money grid, the CTA form, the portrait placeholder |
| Sheet inside a card | `--color-paper` #ffffff | invoice specimens, record fragments |

**`--color-mist` is new.** The money cards were `daylight` sitting on a `daylight` page — **1.000:1,
ΔL 0%**. Nothing but a hairline separated a card from the ground it sat on, which is why the section
read flat next to Ramp's. Mist sits 9.47% below the ground (Ramp's panel step is 8.75%) while still
leaving a paper sheet inside it at 1.166:1.

The other route — a white page with tinted cards, which is structurally what Ramp does — was
rejected: it gives *less* separation (ΔL 5.51%) and §9 refuses a `#FFFFFF` page background.

**Mist cards carry no border.** Once the fill does the separating, a hairline that close in tone only
muddies the edge. Paper cards keep theirs, because there the hairline is the only thing working.

### 19.2 Measured, after the change

| Surface | On | Ratio | ΔL |
|---|---|---|---|
| money card | page | 1.105 | 9.47% |
| invoice sheet | money card | 1.166 | 14.98% |
| record fragment | money card | 1.166 | 14.98% |
| why card | why panel | 1.131 | 0.75% |
| CTA form card | paper band | 1.166 | 14.98% |
| portrait placeholder | paper band | 1.166 | 14.98% |

**One surface deliberately left alone: the hero calculator panel**, paper on daylight at 1.055 / ΔL
5.51% — the weakest on the page. It keeps its frost border, and it contains a 340px black stage, so
its edges are never in doubt. Changing it to mist would also strand the slider track, which is frost
and would vanish against it.

---

## 20. The hero feed — three bugs the eye could not have caught

### 20.1 Columns were overflowing the stage

`.col` is `flex: 1 1 0`, and **a flex item will not shrink below the min-content width of what is
inside it.** Asking for more columns than fit does not compress them, it overflows: at 375px the four
columns measured 85 + 100 + 100 + 100 = **385px inside a 333px feed**, so the entire fourth column —
and the flagged invoice in it — sat outside the stage with nothing reporting a problem.

The column count is now **derived from the measured stage width** (`COL_MIN` 175 unscaled px), in a
layout effect so it is right on the first paint. 10 columns at 1280px, 3 at 375px. This makes the
overflow unrepresentable rather than merely fixed.

### 20.2 One flag was silently lost on narrow screens

`flagAt` was a `Map` keyed by column, so the narrow spread's two entries for column 1 overwrote each
other: **four invoices lit, never five.** It is a `Set` keyed by `"column:row"` now.

### 20.3 The caption was stating a number that was not on screen

"Found across 5 flagged invoices" was hardcoded while narrow screens showed four. It counts the set.
On a page whose whole premise is that invoice figures should be checked, a wrong count in the hero is
the one detail a finance lead would notice.

### 20.4 Which rows can hold a flag

Each column is translated so its centre sits at the centre of the stage, and the stage shows roughly
two cards of that column. On a narrow screen a card is ~166 layout px against a 340px window, so
**row 5 is the only row that fits whole** — rows 4 and 6 lose about 47% off the top and bottom, which
is what made the flagged invoices look like they were falling off the screen. Where there is room the
five arc across rows 5/4/6/4/5; where there is not, they stay on the centre line.

### 20.5 The converge

Was 700ms with 45ms between each, which read as a single snap and lost the point that each invoice
was found separately. Now **1050ms, 165ms apart** — the five arrive one at a time over about 1.7s,
and the reveal waits for the last one rather than firing on a fixed timer.

---

## 21. 3D — a prototype on one card

Applied to **"Dimensional weight" only**, deliberately. Judge it there before it goes anywhere else.

### 21.1 How it is driven

`usePointerTilt` writes three custom properties onto the stage and nothing else:

| Property | Meaning |
|---|---|
| `--px` | −1 (pointer at the left edge) → 1 (right) |
| `--py` | −1 (top) → 1 (bottom) |
| `--pz` | 0 (pointer away) → 1 (pointer over) |

**No transform is ever set from JavaScript.** The CSS reads those properties, so the whole effect
stays on the compositor. The values ease toward their target and **the frame loop stops the moment
it arrives** — a pointer handler that keeps a callback alive forever is the ordinary way this kind
of effect quietly costs a page its battery.

`TiltStage` carries the `perspective` (900px, origin 50%/45%). It must never take `overflow: hidden`:
a clipped element forces its 3D children flat, which turns the whole thing back into 2D with no
error anywhere.

### 21.2 Three layers, three jobs — and no two alike

**One element cannot hold both an entrance animation and a hover transform.** A finished
`animation-fill-mode: forwards` pins the transform, and the hover has nothing left to write to. So
each layer is split: a wrapper that handles interaction, around an element that handles only its own
arrival. The sheet splits the same way — the wrap swings in, the sheet tilts.

**The reveal — a shared tumble, then three different spins.** The multi-axis rotation lives on the
*wrap*, so the sheet and both bubbles turn as one object: that is the "together". Each bubble then
adds its own spin, depth and timing on top: that is the "not identical".

| | Rotation | Depth at start | Duration | Starts |
|---|---|---|---|---|
| wrap (shared) | X −16° Y 28° Z −4° | −150px behind | 1150ms | 260ms |
| bubble 1 | **Z −9°** | **+96px in front** | 900ms | 560ms |
| bubble 2 | **Z +11°** | **+134px in front** | 950ms | 760ms |

The two Z-spins go **opposite ways**. All three overlap in time and none of them start or finish
together.

### 21.3 The lead fades — it does not freeze

`animation-fill-mode: both` holds the *from* pose for the whole delay. With a 500ms lead that parked
the sheet on screen rotated and pushed 150px back, motionless, and then jerked it into life — which
reads as **lag, not anticipation**. Nothing should be visible until it is already moving.

So the sheet fades up as the tumble starts (`sheetIn`, opacity only — the transform on that element
belongs to the hover), and the lead came down from 500ms to 260ms.

### 21.4 The bubbles start in FRONT, and that is what fixed the hitch

An earlier version sent each bubble from behind the sheet, out to the side, and round to the front,
because **a bubble crossing the sheet's plane while overlapping it gets split by the renderer** —
part draws in front, part behind, and it snaps as it passes.

Routing around it needed a third keyframe, and that third keyframe was felt. **CSS applies the timing
function between each pair of keyframes**, so an extra stop means ease-out into it and ease-out again
away from it: decelerate, hitch, re-accelerate.

Starting in front removes the reason for the detour entirely. Each bubble now begins nearer the
viewer than it ends (+96px and +134px absolute) and settles back to its resting depth, so it never
approaches the sheet's plane, nothing can intersect, and the arrival is **one uninterrupted segment**
again. Depth is carried by the settle rather than by a crossing; the spin is the Z tilt resolving in
place.

**A consequence of starting forward:** at +134px under a 900px perspective a bubble renders ~17%
larger, and that growth pushed its lower edge past the foot of the card. It starts 34px high rather
than 12px so the growth is absorbed rather than clipped. Measured at the start pose, every edge of
both bubbles sits inside the card.

### 21.5 All five boxes, none of them alike

The treatment now runs on both invoice cards and all three record cards. Every value is per-card, so
no two of the five move the same way — different axis mix, different depth, different timing,
different repel response.

| Box | Tumble axes | Depth back | Lead | Bubble(s) start at | Bubble delay |
|---|---|---|---|---|---|
| Dimensional weight | X −16 Y 28 Z −4 | −150px | 260ms | +96 / +134px | 560 / 760ms |
| Fuel surcharge | X 12 Y −24 Z 5 | −120px | 420ms | +88 / +126px | 700 / 900ms |
| Duplicate charges | X −13 Y 22 Z −3 | −112px | 560ms | +78px | 1040ms |
| Address correction | X 10 Y −19 Z 4 | −96px | 700ms | +98px | 1220ms |
| Residential surcharge | X −8 Y 26 Z −5 | −128px | 840ms | +87px | 1400ms |

The leads cascade down the section so the five arrive in reading order rather than at once. Every
bubble starts **in front** of the record it belongs to, so none of them can cross a plane.

Verified: all five rest at `matrix(1, 0, 0, 1, 0, 0)`, every bubble sits inside its card at both the
start pose and at rest, and on a coarse pointer **zero** wrappers carry any transform at all.

### 21.6 Scoped to a real pointer

The tumble and the 3D arrival are both gated on `.tilt` **and** on
`(hover: hover) and (pointer: fine)`. The fuel card keeps the plain rise — verified: no wrap
animation, bubbles still on the shared `say`.

The pointer gate matters for more than consistency: **on a touchscreen the bubbles sit ON the sheet
rather than beside it**, so the sideways route above has nowhere clear to cross. There, the flat rise
is the correct reveal rather than a lesser one.

### 21.7 Two traps this turned up

**CSS Modules scopes class names per file.** Writing `.bubbles.run .b1` inside
`SpecimenInvoice.module.css` compiled to *that* stylesheet's `run` — a different class from the one
`bubble.module.css` puts on the element. The selector matched nothing and the bubbles silently kept
the shared animation, with no error and no visible clue beyond the wrong motion. Fixed by
`composes: run from "./bubble.module.css"` so one class name carries both.

**Z breaks measurement that Z is invisible to.** The lower bubble's 42px of forward depth both scales
it (~5%) and displaces it downward from the perspective origin — but the crop is computed from
`offsetTop`/`offsetHeight`, which a transform never touches. The arithmetic reported 16px of
clearance while the rendered bubble sat **1px** off the card edge. The reserve is now larger when the
3D is on. This is the same family as the `getBoundingClientRect` trap in §17.7, from the other
direction: there, rect values were wrong because they *include* transforms; here, layout values were
wrong because they *exclude* them. **Neither is safe on its own once a layer moves in Z.**

### 21.8 What moves

- The sheet tilts `rotateX(±4°)` and `rotateY(±3°)`, and lifts `translateZ(10px)` while the pointer
  is over it.
- The bubbles rest at **26px and 42px** in front of the sheet. That separation is what actually
  reads as depth — under a 900px perspective they parallax against the sheet on their own, and it
  does more work than the rotation does.
- The entrance carries Z as well (`sayZ`): each bubble arrives **46px behind** its resting depth and
  comes forward, rather than only rising.

### 21.9 Why the hover angles stay small

Any element carrying a 3D transform is rasterized as a texture, and this sheet is 10–12px mono. Past
a few degrees the invoice figures visibly soften — on a page whose credibility rests on looking
precise, blurred numbers cost more than the depth gains. 4° is about where the depth reads and the
type still holds. **If it needs dialling, the numbers are the three multipliers in `.tilt` and the
two `--bz` values.**

### 21.10 Gated to a real pointer

Both the hook and the CSS are behind `(hover: hover) and (pointer: fine)`, and both are off under
`prefers-reduced-motion`.

Gating the CSS matters as much as gating the hook: with only the hook gated, the bubbles' resting
depth still applied on a touchscreen — where nothing drives it — and the perspective rendered them
**3–5% larger and slightly softer for no interactive payoff at all**. The media query on the CSS is
what makes the two agree.

`.wrap.tilt` outranks the shared `.run .bubble` rule on purpose. Equal specificity would have left
which animation wins depending on the order the two stylesheets happened to land in.

### 21.11 What was verified, and what was not

**Not verified: the motion.** `requestAnimationFrame` runs at 0fps in the browser pane, so the
easing, the pointer follow and the settle-back cannot be exercised here at all.

Verified instead by driving the properties directly: perspective 900px and `preserve-3d` on both
levels, the bubbles on `sayZ` at 26/42px, and `.wrap` resolving to a genuine `matrix3d` — with the
rotation terms mirroring correctly when the pointer position is flipped from (−0.9, −0.9) to
(0.9, 0.9). The geometry is right; how it *feels* needs a real cursor.

---

## 22. One cursor for the whole section

Every card used to own a pointer listener and a frame loop. That meant **five independent
perspectives — the camera in five places at once**, which is five dioramas rather than one space, and
it is why only the card under the cursor ever moved. `SectionTilt` shares a single cursor across all
five, so the section reads as one room with things at different distances in it.

It is also cheaper: one listener and one loop for the section instead of five of each.

### 22.1 Distance falloff is the effect, not a refinement

The shared cursor is written **already weighted by distance** into the same three properties the
per-card version used, so the CSS on the artwork is unchanged:

| | |
|---|---|
| `--px` / `--py` | direction from *this* card to the cursor, −1 → 1 |
| `--pz` | how strongly this card responds at all, 0 → 1 |

Full response within 220px of a card's centre, none past 700px, and the card actually under the
cursor takes a 1.4× boost so hovering still reads as something specific.

**Without the falloff this is worse than what it replaced.** If all five responded equally the grid
would tilt as one rigid plane — the page appearing to wobble — which destroys the depth it exists to
create. Measured with the cursor on the first card: weights 1.40 / 0.63 / 0.61 / 0.44 / 0.14 across
the five, so near cards move roughly four times as much as far ones. That gradient *is* the effect.

Direction is normalised against each card's own width and height, so a 665px box and a 300px box
reach full deflection at the same relative offset rather than the big one always winning.

### 22.2 The magnitudes had to come down, hard

These were tuned when one card moved at a time. **With five responding together the same angle is
roughly five times the visual noise.** Everything is now about a third of the single-card values:

| | was | now |
|---|---|---|
| sheet tilt | 4.0° / 3.2° | 1.6° / 1.3° |
| sheet lift | 8px | 5px |
| bubble 1 repel | 18 / 11px | 7 / 4.5px |
| bubble 2 repel | 10 / 20px | 4 / 8px |
| record tilt | 3.4° / 2.8° | 1.4° / 1.1° |

### 22.3 Unchanged

Still no transform set from JavaScript — the loop writes custom properties and CSS does the rest, so
it stays on the compositor. Still gated on `(hover: hover) and (pointer: fine)` and off entirely
under `prefers-reduced-motion`; when either applies no properties are ever written and the CSS falls
back to its zero defaults. Stage elements are still never transformed themselves, which is what keeps
`getBoundingClientRect` safe to read there.

Per-layer character is untouched: the sheet is rotation-led, the bubbles translate, each with its own
strength and settle time. Only the *input* became shared.

### 22.4 The small boxes reveal shorter than the sheets

They carry a couple of lines each, not a document. The tumble that suits a full invoice sheet is too
much motion for a two-row record and takes too long to resolve for what it reveals. Durations are
roughly a third shorter (620/660/600ms against the sheets' 1050–1150ms) and the travel about 40%
smaller. Still no two alike.

### 22.5 The lift shadow is an opacity, not a box-shadow

Illustrations only — the sheets and the record fragments. **Not the bubbles**, which already read as
forward on their own depth; shadowing them too would flatten the distinction between the document and
the thing said about it.

**Animating `box-shadow` repaints.** With five cards responding to every pointer frame that is five
repaints a frame. Instead each illustration carries a pseudo-element holding a *fixed* strong shadow,
and only its **opacity** is driven — which stays on the compositor and costs nothing. Measured: 0 at
rest, 0.4 at partial response, 1 at full.

It reads `--ps`, a clamped copy of `--pz`, because `--pz` overshoots to 1.4 on the card under the
cursor and that would push the shadow past §9's 8% ceiling. Peak alphas are 7.5% on the sheets and 7%
on the records.

---

## 23. `outputFileTracingRoot`

Next infers its workspace root from the nearest lockfile and was picking one in the user's **home
directory** over the project's own, which mis-traces the file set bundled for deployment. It is
harmless in dev and exactly the kind of thing that surfaces as a confusing missing-file error on a
first deploy.

Pinned in `next.config.mjs` to the directory of the config itself, so every build — local, CI or
Vercel — resolves the same root regardless of what lockfiles exist above the project. Chosen over
deleting the stray lockfile: the fix travels with the repo, and deleting a file outside the project
does not stop it coming back.

---

## 24. The Figma file — desktop, built from the code

The Figma project is a *record of what ships*, not a parallel source of truth. Where the two
disagreed, the code won and Figma was changed. Everything below was reconciled on 31 August 2026.

**File:** `EzGVu3hhkt1THcxui26819` · pages `Foundations`, `Components`, `Desktop 1440`,
`Hero (superseded — Run 2)`, `Logo`, `notes`.

### 24.1 The type scale had drifted at nearly every step

The Run 2 scale was designed before the page settled. Reconciled to what actually renders:

| style | was | now | why |
|---|---|---|---|
| `Desktop/h1` | 40 | **44** | `ui.tsx` level 1 |
| `Desktop/h2` | 32 | **34** | level 2 — every section heading |
| `Desktop/h3` | 24 | **22** | level 3 |
| `Desktop/subheading` | 20 | **19** | the FAQ question |
| `Desktop/body-lg` | 18 | **17** | step title, FAQ question below `md` |
| `Desktop/body` | 16 | **15** | body copy, nav links |
| `Desktop/body-sm` | 14 | **14.5** | the most-used size on the page |
| `Desktop/eyebrow` | 12 | **11** | `Eyebrow` in `ui.tsx` |

All three headings now share 110% line height and −2.5% tracking, because `Heading` applies
`leading-[1.1] tracking-[-0.025em]` to *every* level and differs only in size.

The body styles also carried positive letter-spacing (0.5–2%) and 145–160% line heights that exist
nowhere in the CSS. Running text sets neither, so it inherits Tailwind preflight's 1.5 at 0
tracking. Those were Figma-only inventions and are gone.

Added: `Desktop/eyebrow-sm` (10px mono) for the in-figure captions.

### 24.2 Colour: 66 → 92 variables

`--color-mist` had no variable at all — added as `base/mist` + `color/bg/card`.

The larger gap was the dark hero feed, which carried **nine raw hex values** in
`HeroCalculator.module.css`. They are used across three carrier layouts and two states, which makes
them system colours rather than one-offs, so they are now `base/feed-*` primitives with scoped
`color/feed/*` semantics. Same for the recovery card's ground and the replay control.

**Alpha has to be baked into the primitive.** `setBoundVariableForPaint` discards the paint's own
opacity — the bound variable supplies the whole colour. This is exactly why `base/ink-quiet` exists
rather than ink-at-55%-written-everywhere, and the same pattern now covers
`base/signal-lift-55`, `base/control-fill` and `base/control-line`.

### 24.3 What is a component and what is not

Componentised: `Card` (reconciled from the unused Default/Highlighted to the code's
**Surface=Paper/Mist**), `Finding Bubble`, `Invoice Sheet`, `Record`, `Hero Invoice`, `Why Card`,
`Step`, plus the existing Button / Field / FAQ Row / Nav / Footer / Wordmark / Eyebrow.

Not componentised: the four Why diagrams and the pen map appear once each. A component of one
instance buys indirection and nothing else.

`Finding Bubble` deliberately has **no TEXT property**. A bubble's money figure is a mono/signal run
*inside* the sentence, and a TEXT property replaces characters wholesale, wiping the range.

### 24.4 The pen map is the real stroke

Not redrawn. `mapPath.ts` was run under Node against the six title boxes measured from the live page
at 1440×900 (`buildMap(boxes, true, 1152)`), and the resulting outline imported as an editable
vector. The six loops land on the six titles because they were generated from those exact centres —
`cx` 170.66 / 576 / 981.33, `cy` 12.63 / 230.88.

Two things this exposed:

- The emulated viewport resize **does not dispatch a `resize` event** to the page, so the component
  stayed in its stacked (440px) tree until one was dispatched by hand. Anything that reads
  `matchMedia` in an effect will look wrong in the preview pane until then.
- The imported frame clips. The stroke genuinely reaches above the scene's top edge — the first row
  of titles sits at `cy 12.63` with a half-height of `10.63` — so the frame was grown by the
  measured overflow (20.7 top, 19.5 left, 27.5 right) rather than the artwork being moved.

### 24.5 The trap that cost the most time

**`resize()` on an auto-layout frame silently switches the primary axis from AUTO to FIXED.** Every
frame built as "resize to set the width, then hug the height" came out pinned to its placeholder
height and clipped its own content — the three small bento cards rendered as a 10px strip, the hero
copy collapsed, and the `Finding Bubble` component itself capped every bubble at 40px so two-line
text overflowed the white box.

Set `layoutSizingVertical = "HUG"` *after* every `resize()`. It bit five separate times.

Related: **a frame's stroke renders above its children**, the opposite of a CSS border. The dashed
empty track in the fee diagram striped straight across the bars it is meant to sit behind, and had
to become a sibling instead of a parent.

### 24.6 Deliberate departures from a literal screenshot

- **The hero shows the field.** Its true resting state (`data-stage="6"`) fades the feed to
  *opacity 0* and shows only the split. That is correct on the web and useless as a design
  document, so the page renders the moment the recovery card lands with the field still visible —
  50 tiles at 62%, five flagged, the rest at 12%.
- **The first FAQ row is open.** All six ship collapsed; one is open so the answer's type treatment
  appears on the page at all.
- **Motion is not represented.** Agreed up front: resting states only, with §14–§22 as the record.

### 24.7 Still open in Figma

Tablet and phone breakpoints (the `Mobile/*` text styles exist but were left untouched). The
portrait, the three real redacted invoices, and the contract term after day 30 are the same
blockers as everywhere else — the About portrait is a labelled placeholder, and the hero's third
fact still reads "No commitment for the first 30 days."

---

## 25. The design system, re-derived from the redesign

§24 recorded a Figma file built *from* the code. This inverts it: the redesigned
page — `Page / Desktop Liam's take`, node `732:10651` — is now the source of
truth, and the system below was extracted from it. Where the library and the
frame disagreed, the frame won. Reconciled 4 September 2026.

**The code has not moved.** Everything here describes Figma. The port is a
separate job and none of it ships until that happens.

### 25.1 The radius rule was already there, written as literals

The frame looked inconsistent and wasn't. It runs a clean two-tier rule:

| tier | radius | what |
|---|---|---|
| container | **24** | money cards, Why panel, hero stage, controls bar, CTA panel, CTA form, About card, buttons, inputs |
| content | **8** | invoice sheets, records, Why cards, the recovery card, bubbles |

That is a correct nesting relationship — a child's corner reads as nested when
it is roughly the parent's radius minus its padding. Only the content tier had a
token (`radius/lg`); every container was a literal, which is why it read as
arbitrary.

Added `radius/xl` (24) and `radius/full` (999), then bound **18 containers, 28
content surfaces and 2 tracks**. The existing xs/sm/md/lg values were *not*
re-spaced: re-spacing would change what the frame renders, and the frame is the
truth. The scale is therefore 2 / 4 / 6 / 8 / 24 / 999, with a deliberate gap
between 8 and 24 — that gap is the container/content boundary, not an oversight.

### 25.2 Gradients had to become paint styles

Figma has no gradient variable type, and the file had **zero paint styles**. The
frame uses exactly four gradients, now named for their role rather than for the
first node that happened to use them:

- `surface/dark` — the hero stage and the Why panel
- `surface/dark-rich` — a deeper four-stop variant, used once, on the Final CTA
- `surface/dark-card` — a card sitting *on* a dark panel (the four Why cards): an
  8% light gradient over the panel rather than its own solid, so the card
  separates without introducing a second dark value
- `mark/neutral` — small drawn marks: slider track and thumb, comparison bars,
  shop glyphs, legend swatches

Also added `color/glass/tile` (onyx-card at 10%, behind a 12px background blur,
45 uses) and `color/glass/edge`, plus `shadow-float` for the seven bubble
shadows that were unnamed local effects.

**Alpha is baked into the primitive**, as with `base/ink-quiet`:
`setBoundVariableForPaint` discards a paint's own opacity because the bound
variable supplies the whole colour.

### 25.3 What the audit turned up

- **The money cards carry a hidden dark gradient** — a leftover from the dark
  version of the section. Invisible, so it renders nothing, but it makes the
  cards *report* as dark. Left in place deliberately: it is the only cheap way
  back to that treatment. Six nodes have hidden fills.
- **In the hero, every tile shares one glass treatment.** The Flagged variants'
  blue fill and border were overridden away; a flagged tile is now distinguished
  only by its signal-lift text and its visible flag line.
- **Forty of the forty-five hero tiles sit at opacity 0.** The sparse field is
  achieved by hiding them, not by removing them. This is the "lost the haystack"
  problem in concrete form, and it is a compositional choice about this
  particular still — the component keeps Dimmed at 12%.
- **The `dot-our-share` swatch sits on the "YOU KEEP" row.** Pre-existing naming
  mismatch in the legend; not corrected, since renaming it would be a change to
  the design rather than to the system.

### 25.4 History was frozen before the components moved

Updating shared components rewrites every frame that uses them. Before touching
anything, **303 instances were detached** across the four superseded page
compositions and the three Run 2 hero frames, so they survive as accurate
snapshots of each round. They are now dead pixels — no longer connected to the
system — which is the price of keeping them.

Only `732:10651` still holds live instances.

### 25.5 Components

Restyled to the frame: **Button** (radius/xl), **Invoice Sheet** and **Record**
(radius/lg, `bg/page`, gradient edge, no drop shadow), **Hero Invoice**
(`glass/tile`, no stroke, 12px background blur), **Finding Bubble**
(`shadow-float`), **Card** (radius/xl, `bg/card`, hairline, no shadow),
**Field / Text** (radius/xl inputs, `bg/page`, with Focus and Error strokes left
alone because those states are real and the frame only shows the resting one).

**Why Card was rebuilt, not restyled.** The frame's version is a different
object: 1088 wide and horizontal, text left and diagram right, with a pie chart
and a labelled account node the old 536-wide vertical card never had. It was
cloned from the frame itself so the component *is* what the page shows, and the
frame's four plain frames were re-pointed at it. The old set was deleted.

`clone()` silently reordered children in the fee legend — the swatch ended up
after its label. Caught by diffing against the frozen copy. **Clone and
componentise is not order-preserving; diff the result against the original.**

### 25.6 Two things to carry into the port

- **The 6px background blur on sheets and records is a no-op.** Their fill is
  fully opaque, so it blurs nothing while costing a `backdrop-filter` per sheet.
  Drop it in CSS.
- **Never blur the element carrying `transform-style: preserve-3d`.** Measured:
  a child at `translateZ(200px)` under `perspective:900px` renders 128.57px
  wide; a filter or backdrop-filter on its preserve-3d parent collapses it to
  100px. Computed style still reports `preserve-3d`, so this fails silently.
  Blur `.sheet`, `.inv` and `.bubble`; never `.wrap` or `.bubbleAt`.

### 25.7 `globals.css` now carries the token layer

The code side of §25, done 4 September 2026. **Only the token layer moved** —
no component, section or layout has been ported.

Added: `--radius-xl` (24px) and `--radius-full` (999px), the ten `--color-feed-*`
values, `--color-glass-tile` / `--color-glass-edge`, and
`--color-control-fill` / `--color-control-line`. The existing xs/sm/md/lg radii
are unchanged, so nothing already bound to them shifted.

The header of that file has always said *"Components must never hardcode a hex
value"*, and fifteen hex values and three rgba() values were doing exactly that
in `HeroCalculator.module.css`. All eighteen now resolve through tokens; there
is no raw hex left in any module stylesheet. Verified in the browser: every
swapped value computes to its original colour — `#15243f`, `#dce6ff`, `#121a23`,
`#212b36`, `#4c5764` — with no console errors.

Deliberately left raw: the drop-shadow alphas (`rgba(12,17,22,…)`) and three
one-off state tints. They appear once each and naming them would invent
structure that isn't there.

**`@theme` became `@theme static`.** Tailwind v4 tree-shakes theme variables it
cannot see referenced, and it cannot see a `var()` used inside a CSS module —
so `--radius-xl`, `--radius-full` and both glass tokens were defined in source
but absent from the built `:root`. `static` emits them all. This will bite again
with any token added ahead of its first use.

---

## 26. The port — 1. Why Nordic Logic

First section actually rebuilt in code to match the redesign. 4 September 2026.
Files: `WhyFigure.tsx`, `WhyFigure.module.css`, `sections.tsx`.

### 26.1 What changed

A 2×2 grid of 536px cards became **four full-width rows**, text left and figure
right. Each row is 160px tall with the panel at `--radius-xl` and the rows at
`--radius-lg` — the container/content tiers from §25.1, now doing real work.

Two figures **break their row on purpose**: the carrier tiles rise above it and
the fee circle bleeds top and bottom. **Nothing in this section may take
`overflow: hidden`** or both are lost. The row is `position: relative` with the
figure never clipping.

The diagrams changed with the layout. The dashed empty-track fee bar became a
conic-gradient circle; the shops figure gained a named `Main` account node; the
carrier cluster became three large rotated tiles instead of a small chip row.

### 26.2 Three things that only showed up in the browser

**A gradient border needs an opaque padding-box layer.** The
`padding-box` / `border-box` two-layer trick puts the edge gradient behind the
*whole* element, so with a 25% fill the bright edge bled through and the tiles
rendered near-white — nothing like the glass in Figma. Replaced with a
translucent hairline, which reads the same and cannot fail that way.

**A 25% wedge on a dark card is not a wedge.** The fee circle's rest segment
disappeared into the card and the chart read as a disc with a bite taken out of
it — which says the other 35% is *missing*. Fixed with `--color-fee-rest`, the
same colour resolved to an opaque value. This is the third time this exact
failure has appeared; a segment that carries meaning cannot be defined by
transparency alone.

**A rotated tile needs far more vertical room than its height.** At 25.5° a
190×100 tile occupies **172px** vertically. Below the bento breakpoint the
figure sits under the sentence rather than beside it, and the tiles' bounding
boxes reached straight up into the text. They are smaller and turned less there,
and the bleed simply does not survive the stack — correctly, since there is
nothing above them to bleed over.

### 26.3 A CSS-modules trap worth remembering

The narrow-width chip overrides were written into the media block near the top of
the file, above the desktop `.chip:nth-child(n)` rules. Equal specificity, so the
**later** desktop rules won and the media query silently did nothing — while
`matchMedia` reported it as matching. Only reading computed styles off the live
element caught it. In a single-file module, a media override must come after the
rule it overrides.

### 26.4 Verified

`tsc --noEmit` clean, no console errors, no horizontal overflow at 700px.
Desktop: panel 1152, four rows at 160. Narrow: rows stack and every tile clears
the sentence above it, checked against bounding boxes rather than by eye.
Definition text measures **5.4:1** on the card — AA.

---

## 26.5 The port — 2. About, FAQ and the Final CTA

Second batch, same day. Files: `ui.tsx`, `sections.tsx`, `FinalCta.tsx`,
`globals.css`.

**About** stopped being a full-bleed paper band with a border top and bottom and
became a **floating white card** at `--radius-xl`. The band sealed the dot field
off; the card lets it run around and behind, which is where the depth comes from
— the same argument as the dark panel in §16. The card carries its own vertical
padding so the section needs none, which is why it is a bare `<section>` rather
than the shared `Section` wrapper: `Section` hardcodes `py-16 md:py-24` and
overriding a padding utility from outside runs straight into the specificity
collision below.

**FAQ needed nothing.** Measured against the frame — 820px column, rows padded
20/0 with a 12px gap and a bottom hairline, question at 19px — the shipped code
already matched at every point. Worth recording so nobody "ports" it later.

**Final CTA** became the third dark chapter. A `--surface-dark-rich` panel at
`--radius-xl` with the white form card inside it, which makes the form the
highest-contrast object on the page at the exact moment the reader has to act.

### 26.6 `Heading` gained a `tone` prop, for the third time in this project

Putting white type on the dark CTA meant passing `text-paper`, and `Heading`
hardcoded `text-ink`. Two `text-*` utilities have **equal specificity**, so which
one wins depends on their order in the generated stylesheet rather than the order
they are written in the attribute — the override silently did nothing.

This is the same failure as `Card` ignoring `bg-daylight` (§19) and the
money-card fill before it. The fix is the same shape: a typed prop that picks the
class, never a class passed in from outside. **Any component whose colour or
surface can vary needs a prop for it — `className` cannot carry that.**

The quiet half stays the same colour at lower alpha in both tones. A second grey
would break the two-tone device.

### 26.7 A token referenced before it existed

The CTA shipped transparent on first render: I wrote `var(--surface-dark-rich)`
against a token I had never defined — §25 created `surface/dark-rich` as a Figma
*paint style*, and only `--surface-dark`, `--surface-dark-card`, `--mark-neutral`
and `--glass-edge-line` had CSS counterparts. An undefined custom property fails
silently to `none`; nothing warns.

Now defined, with the stops and centre lifted from the Figma style rather than
guessed: `#18202a` → `#202c3a` at 30% → `#0a0e12` at 67% → `#1d252d`, centred at
56%/33%.

**When a gradient is a paint style in Figma, it needs a matching custom property
in `globals.css` at the same time.** Check the pair exists before referencing it.

### 26.8 Verified

`tsc --noEmit` clean. No horizontal overflow at 1440. About renders as a 1152
card, the CTA panel at 1152 with its heading resolving to `rgb(255,255,255)` and
its background actually set — both checked from computed styles, not by eye,
because the transparent-panel bug looked fine in a thumbnail.

Dev-server logs still carry the `WhyFigure.module.css` brace errors from §26.3.
They are historical: the file now parses at brace depth 0 with no stray closes,
and the section renders. The log buffer accumulates across recompiles and does
not clear.

---

## 26.9 The port — 3. Where the money hides

Third batch. Files: `ui.tsx`, `sections.tsx`, `SpecimenInvoice.module.css`,
`SmallFinding.module.css`.

**Surfaces.** All five cards moved to `--radius-xl` and gained a hairline;
sheets and records moved to `--radius-lg` on `--color-daylight` with a gradient
edge, and **lost their resting drop shadow** — the frame gives them none.

That last part settles a conflict flagged three rounds ago: §9 caps shadow alpha
at 8% and the pointer-proximity lift peaks at 7.5%, so a resting shadow would
have left the lift almost no headroom. With the resting shadow gone the lift has
the full range, and `.sheet::after` is now the only shadow the element ever
shows.

**The gradient border works here and did not on the Why panel's glass tiles.**
The trick needs an *opaque* padding-box layer to mask the border-box gradient;
the sheet's daylight fill is opaque, the tiles' 25% fill was not, which is why
those tiles rendered near-white until they were given a plain hairline instead.
Same technique, opposite outcome, decided entirely by the fill's alpha.

**Card's doc comment had to be rewritten, not just its code.** It stated that
mist deliberately carries no border — "a hairline that close in tone only muddies
the edge" — which the frame now contradicts. A comment left describing the
opposite of the code is worse than no comment.

### 26.10 Bubble placement: the measured system was kept

The frame positions the four bubbles by hand at one width. The code measures
them against the flagged row so they stay correct at every width, and that is
the better mechanism — it was built to fix a real bug (§20) and hand coordinates
would reintroduce it.

So only the two constants moved, derived from the frame rather than guessed:
bubble width 250 → **240**, and `reach` 170 → **220** (dim) and 70 → **74**
(fuel). Dim bubbles now land at card x≈44–52 against the frame's 65; fuel at 216
against 215.

The requirement was never pixel parity with a hand-placed frame — it is that
**the flagged charge and the total are never covered**. Verified by hit-testing
rather than by eye, at 1440 and at 768:

| card | covers flagged row | covers total | flagged row survives crop |
|---|---|---|---|
| Dimensional weight | no, no | no, no | yes |
| Fuel surcharge | no, no | no, no | yes |

At 768 both bubbles sit inside their card on both cards, with no horizontal
overflow.

---

## 26.11 The port — 4. The hero

Restyle only. **The sequence is untouched** — verified running end to end after
the changes (stage `0 → 5 → 6`, replay control present, 110 tiles, 5 flagged, no
console errors). The exit-through-frame, travel-into-card and count-up ideas
discussed earlier were proposals and are **not** part of this.

**The panel dissolved.** It was a near-white card on a near-white ground,
separated by a hairline, wrapped around the one element on the page that already
has enormous contrast. Controls became their own card at `--radius-xl`; the
stage became a separate object with `--surface-dark`; the CTA centres beneath
them rather than filling a container that no longer exists.

### 26.12 The frame break is a clip-path, not an overflow

`overflow: hidden` clips on all four sides. The feed genuinely has to be clipped
left and right — mid-sequence it renders at `scale(1)`, which is 1/0.62 of the
stage's width — but the top and bottom rows should cross the edge. A negative
top and bottom inset opens exactly those two edges and still catches the columns
travelling in from ±620px:

```css
clip-path: inset(-22px 0px -26px 0px);
```

**The lift is not the overhang.** The feed is scaled 0.62 about its own centre,
so raising its top by `T` moves the *rendered* top by only `0.81T + 65`. A −22px
offset produced a rendered top **51px below** the stage — no break at all. Solved
for a 22px overhang, `T = −107`. Change the scale or the stage height and this
has to be solved again.

**Columns are staggered with `margin-top`, not `transform`** — the sequence
drives them with inline transforms and clears those at the end, so anything set
as a transform would be overwritten while it plays and snap back afterwards.
Without the stagger every column crossed at the same depth and the result read
as a light fringe around the stage — a border artefact, not tiles escaping. Now
five columns break the top at three different depths.

Honest limitation: **all ten columns break the bottom**, because every column is
928px long and something is always crossing the clip line. The frame gets a
scattered bottom break by hand-placing only 25 visible tiles. Matching that would
need per-column masking; the bottom inset was trimmed to 26px instead so it reads
as a bleed rather than a band.

### 26.13 Two deviations from the frame, both deliberate

**The recovery card is darker than the frame draws it.** The frame fills it with
onyx-text at 25%, which composites to `rgb(55,64,75)` — a mid grey, the worst
possible ground for the light type on it. Measured there:

| element | frame | after |
|---|---|---|
| `OVERCHARGED` (10.5px) | **3.04:1** | 5.63:1 |
| `€10,000` (38px) | 10.49:1 | 19.43:1 |
| proof line (12px) | **3.57:1** | 6.61:1 |

Two of three failed AA. Darkening the glass to `onyx 62%` restores all three
without giving up the translucency or the blur.

**A flagged tile keeps its fill.** In the frame every tile shares one glass fill
and a flagged one differs only by text colour. That works in a still; in motion
it throws away the payoff of the whole sequence — the moment the findings light
up. The fill stays, translucent, so it still reads as glass.

Related: at the frame's 10% tile fill a *dimmed* tile lands at 10% × 12% ≈ 1% and
the haystack disappears entirely. The frame never hits this because its cleared
tiles sit at opacity 0 — it has no dim state. Tile fill raised to 42% and the dim
state to 34%, so a cleared invoice is recessive rather than absent.

### 26.14 Copy

The proof line reads **"Across N kinds of billing error"**, and N stays derived
rather than hardcoded to five: `FLAG_COUNT` is only 5 at seven or more columns.
Each flagged tile takes the next entry from `ERRORS`, so N flags means N distinct
kinds — but only while N ≤ 5, so the narrow spread is now capped at
`ERRORS.length`. Above that the list wrapped and the caption's claim stopped
being true.

The disclaimer shortened to "Your real number comes from your own invoices." The
panel's own label already says ESTIMATED; repeating it twelve pixels away was
noise. What the line carries now is the reason to upload, not a caveat.

---

## 26.15 The frame break, second attempt: arriving invoices

The bleed from §26.12 is **reverted**. It was passive — tiles that happened to
overlap an edge — and a static overlap reads as a clipping fault however
carefully it is placed. It also had a limitation no amount of tuning fixed: all
ten columns broke the bottom, because every column is 928px long and something
is always crossing the clip line.

Replaced by four invoices that arrive from beyond the edges of the screen and are
absorbed by the recovery card. The frame is now broken by something *crossing*
it at a moment, rather than by something overlapping it at rest. **Motion
supplies the intent a still cannot** — which was the original objection to the
static break, and it applies to its own replacement.

The stage keeps clean edges again.

### 26.16 How it is put together

**The stage no longer clips; a dedicated `.clip` layer wraps the feed alone.**
Putting the flyers inside the stage's own clip would cut them off at its edge —
the exact opposite of arriving from outside it. `.clip` is `position: absolute;
inset: 0` so the feed's coordinates are untouched.

**They start a fixed distance outside the stage, not at the viewport edge:**
`max(740px, 54vw)`. A purely viewport-relative start makes the travel swing from
~150px on a laptop to ~700px on a wide monitor, and the timing stops holding.
`max()` keeps them clear of the screen edge without letting the distance run
away.

**`overflow-x: clip` on the hero wrapper — not `hidden`.** The right-hand flyers
would otherwise widen the document and add a horizontal scrollbar. `hidden` would
make that element a scroll container and break the sticky nav; `clip` does not.
Verified: `scrollWidth` 1440 against a 1440 viewport, no scroll.

**Transform is declared only at 0% and 100%.** The stops between carry opacity
alone. Extra transform stops would make CSS re-ease between each pair and put a
hitch mid-flight — the same trap as §17.

**The fade runs from 62% to 92% of the travel**, which at this distance is the
stretch either side of the card's edge. The invoice is gone before it would have
to overlap the glass, so the translucent card never has to hide anything behind
it — which it could not do.

**No figures on them.** A per-invoice amount would be a number we invented, and
the panel already carries the only estimate the page is willing to state. Each
names a different kind of error instead — the same five the next section
explains.

### 26.17 A rule that silently did nothing

The reduced-motion rule for the flyers was written against a
`@media (prefers-reduced-motion: reduce)` block that **does not exist in that
file** — the only one is in `globals.css`. The replace matched nothing and the
rule was never added; nothing failed, and the page looked correct.

It happened to be harmless: the blanket rule in `globals.css` collapses every
animation to 0.01ms, which lands the flyers on their final keyframe at opacity 0.
But an element that flies across the screen should not depend on a blanket rule
in another file to stay still, and a string replace without an assertion is how
this goes unnoticed. Both fixed: the rule is now explicit, and every edit in this
batch asserts its anchor.

## 26.18 The carrier tiles: a cluster laid out in percentages is not a cluster

Reported: the three carrier tiles in "Three carriers" sit too high on desktop
and spread too wide on tablet. They are one bug, not two.

**The tiles were positioned at `left: 0 / 38% / 67%`.** Percentages of a figure
whose width changes with the breakpoint, so the overlap only ever existed at
the width it was authored at. Measured at the tablet width, where the figure is
795px and the rules gave `0 / 34% / 62%` on widths of 150/120/120, the three
tiles spanned 0–150, 270–390 and 493–613 — no overlap at any point. The stack
had come apart into three separate tiles.

**Rotation is the second half.** A rotated rectangle's bounding box is
`w·sinθ + h·cosθ` tall, which is much more than its height: the 231×120 tile at
25.5° occupied 208px and rose 60px above a 160px row. The panel has 32px of
padding, so the tile cleared the dark panel entirely and floated on the page
background — which reads as a clipping fault, not as a deliberate break.

The fix is to stop describing the cluster relative to its container. It is now a
fixed-size group pinned to the figure's centre — `left: 50%` plus a negative
margin — with two custom properties, `--tile` and `--step` (the distance between
tile centres), and every breakpoint changes only those two numbers. Tiles are
equal size now; 231/180/180 encoded a hierarchy between three carriers that does
not exist.

Measured after: overlap 58.7px and 59.2px, **identical at 1440, 1200 and 900**,
which is the property the percentages could not give. The tallest tile clears
its row by 19.6px and sits 12.4px inside the panel. Phone gets its own `--tile`
step because a fixed-width cluster has to be told to get smaller: at 375px the
row's content box is 263px and the cluster measures 254px, so the page does not
scroll sideways.

### 26.19 Tightening the stack moved a problem into the type

The old layout hid a second issue by not overlapping at all. Once the tiles
actually overlap, a centred label lands in the overlap — where two 25% fills
compose to roughly 44% and the edge of the tile above runs through the word.

Labels now sit against an edge rather than centred. The rule is the paint order:
each tile is covered on its **trailing** side by the next one in the stack, so
the first two lead and the last one — which nothing covers — trails instead.
That puts all three clear of the edge above them.

One case does not resolve. On phone the middle tile's clean band is 18px wide
and its label is 41px, so an edge crosses "DHL" whatever the alignment. Closing
it would mean either loosening the overlap, which is the thing that was asked
for, or making the fill opaque enough to occlude what is underneath — which
would trade away the glass. Left as is, and worth a look on a real phone.

## 26.20 The carrier tiles were never actually glass

The frame's tiles are frosted glass. The site's were three flat translucent
rectangles: a solid `--color-glass-edge` fill and a flat hairline, with no
`backdrop-filter` anywhere. `--glass-edge-line`, extracted from the frame in
§25 as the tiles' edge, was sitting in globals.css unused by anything.

**What the blur is actually for here.** Behind a tile there is only the flat
row card and the OTHER TILES — nothing textured. So the visible work the filter
does is soften the tile underneath: its edge stops cutting through the label
above it, and the overlap reads as depth instead of as the bright wedge two
translucent fills compose to. It is not decoration on top of the effect; it is
the effect. This is also why §26.19's label problem disappeared on desktop and
tablet — with real occlusion the labels went back to centred, as in the frame.

**The edge is a masked ring, not a border.** §25 recorded that the
border-box/padding-box gradient-border trick fails on a translucent fill: it
needs an opaque padding-box layer to mask the gradient, a glass tile has none,
and the tile renders near-white. That was the reason the flat hairline went in.
Masking a 1px ring out of the gradient (`mask-composite: exclude`) has no such
dependency and works over any fill.

New token, beside the other paint-style equivalents:

```css
--glass-tile-fill: linear-gradient(
  135deg,
  color-mix(in srgb, var(--color-onyx-text) 30%, transparent),
  color-mix(in srgb, var(--color-onyx-text) 14%, transparent)
);
```

`--color-onyx-text` is rgb(139,152,166), so the top stop is exactly
`--color-glass-edge` and the bottom is about half of it. The frame's tile is a
falloff, not a flat fill.

**Not matched: tile size.** The frame's tiles are ~231x120 at 25.5deg. Those are
the ones §26.18 shrank, because at that size and angle they rise 60px above a
160px row and leave the panel entirely. The treatment now matches the frame; the
geometry stays where the last fix put it.

### 26.21 "Main" was invisible to everyone except reduced-motion users

`.account` is hidden at `opacity: 0` like every other part of these figures, and
every other part has a `.run` rule to bring it back. It did not. So the branch
in "Multiple shops" appeared to start from nothing.

It was in the `prefers-reduced-motion` block, which forces `opacity: 1` on the
same set — so the one group of users guaranteed to see the label was the group
that had switched animation off. A reduced-motion rule that lists an element the
normal path never reveals is worth reading as a signal, not a safety net.

## 26.22 The CTA gap was 24 above and 42 below

`.panel` is a flex column with `gap: 24px`, and `.bottom` also carried
`margin-top: 18px`. Gap and margin add, so the stage had 24px above it and 42px
below. Removed; measured 24/24 at both 1440 and 375.

## 26.23 The hero field: full from the first frame, and half the speed

Two complaints, one cause. The columns started entirely off-stage — `translateY`
of `stageH` or `-scrollHeight` — and travelled their whole
`scrollHeight - stageH` during the fill. On desktop that is **1294px in 3000ms:
431px/s**, which puts a card on the stage for **1.15s**, and leaves a visible
empty band for the first ~0.84s while the columns arrive.

They now start SETTLED and drift. Nothing enters; the field is complete before
the sequence begins and stays complete through the converge, where the flagged
tiles fade out but the dimmed ones remain.

A settled column is centred, so it overhangs the stage by
`(scrollHeight - stageH) / 2` at each end — 647px on desktop. The drift has to
stay inside that overhang or a gap opens at the extreme, so it is clamped per
column (`DRIFT_MAX` 500px, less a 24px margin) rather than assumed from a
measurement that a narrower screen would invalidate.

Measured after, at 1440: all ten columns cover the stage at both ends of their
travel, zero gap top or bottom. 500px over 4000ms is **125px/s**, and a card is
on the stage for **3.97s**. At 375 the three columns clear it too.

### 26.24 The recovery card is now the same glass, on a different ground

The frame's own glass measured 3.04:1 on OVERCHARGED, which is why this card was
a flat `onyx 62%` rather than the tile treatment. It now takes the same blur, the
same 135deg falloff and the same masked `--glass-edge-line` ring as the carrier
tiles, with a dark fill — `--glass-card-fill`, onyx 56%→70%.

Measured across four backdrops (bare stage, an ordinary tile, a flagged tile, a
dimmed tile) at both corners of the gradient, worst case of each:

| | worst | needs |
|---|---|---|
| OVERCHARGED, 10.5px | 4.83 | 4.5 |
| €10,000, 38px | 16.68 | 3.0 |
| proof line, 12px | 5.67 | 4.5 |

Slightly below the flat fill it replaces (5.63 / 19.43 / 6.61) and still clear of
AA, in exchange for the treatment matching.

### 26.25 Blur is a token now

Three components each hard-coded a radius — 12px, 14px, 6px — so "the same
blurred background" was three numbers that happened to be near each other, and in
the recovery card's case were not. `--blur-glass: 12px`, the figure the frame
specifies for a hero tile, is now the single source for all three.

Resolved in §26.27 — the values were read out of the frame.

### 26.26 Two Figma servers, and I checked the wrong one

The server was configured with `headers.Authorization: "Bearer figd_…"`. Figma
requires a personal access token in `X-Figma-Token`, and setting `Authorization`
additionally disables the OAuth fallback that would otherwise have covered it.
Rewritten in `~/.claude.json` (both the global entry and one other project's),
`Bearer ` prefix stripped.

**But that server was never the one to use.** A second Figma server — the
connector — was connected and working the whole time. A failure notice about one
server is not evidence that a capability is unavailable; the right check is what
tools are actually reachable, which I did not do. The frame was readable from the
start.

## 26.27 The stroke, read out of the frame

There is exactly ONE stroke in the file. Invoice Sheet, Record, Why Card, the
carrier chip and the recovery box all read back the identical paint:

```
GRADIENT_LINEAR · 1px · INSIDE
  #e4eaf2 @ alpha 0.60  →  #84878c @ alpha 0.00
```

**It fades to nothing.** That is the whole point of it, and it is what the old
token got wrong at both ends: `linear-gradient(160deg, #e4eaf2, #84878c)` was
opaque throughout, so it drew a hard grey line along the bottom-right of every
card while washing out at the top-left. On the light cards the visible defect was
the grey end; the near-invisible start was correct all along, because in the
frame that end is a 60% highlight over the card's own fill.

**The angle.** Figma's gradientTransform is object-normalised, so one paint
resolves to a different visual angle per shape — inverting the matrix gives a
direction of (0.53, 0.63) in normalised space, which is ~122deg on a 231x120 chip
and ~132deg on a 380x287 invoice sheet. CSS gradients are pixel-space, so no
single angle is exact. 135deg is within ~10deg of every use and matches the other
gradient tokens.

The end stop is written `rgba(132, 135, 140, 0)` rather than `transparent` so the
fade keeps its hue instead of running through grey.

### 26.28 Three more things the frame contradicted

**The tile fill is flat, not a falloff.** `SOLID #8b98a6 @ 25%` — exactly
`--color-glass-edge`. §26.20 built it as a 30%→14% gradient from reading a
screenshot; the falloff visible there is the *stroke* fading out, plus the
backdrop blur. Corrected to the flat value.

**There are two blur radii, not one.** Every card, chip and the recovery box take
`BACKGROUND_BLUR 6`; only the hero's feed invoices take 12. §26.25 unified all
three on 12px, which was wrong for two of them. Now `--blur-glass: 6px` and
`--blur-glass-tile: 12px`.

**The Why Card's fill runs horizontally.** Its gradientTransform inverts to a
pure +x direction — 90deg, not the 135deg the token had.

**The ring needed no opacity multiplier.** The masked ring carried
`opacity: 0.45` on top of what was assumed to be a flat gradient. The frame's
stroke carries its own alpha, so the damping doubled the fade. Removed.

### 26.29 The one place the frame is not followed

The frame gives the recovery card the **same** `#8b98a6 @ 25%` as the carrier
chips. Measured on it, OVERCHARGED comes to **3.04:1**. It keeps the dark
`--glass-card-fill` instead — same blur, same ring, same radius, different
ground — measured at 4.83 / 16.68 / 5.67 across four backdrops. The hero feed
tile is the other departure and predates this: the frame's `#19212b @ 10%` over a
dimmed field left the haystack invisible, so it runs at 42%.

Everything else on the glass surfaces now matches the frame exactly.

## 26.30 Full audit against the frame

Read with the connector, node by node, as a census of every distinct radius,
stroke, shadow and text style in `732:10651` rather than a node-by-node dump.

**Corrected**

| | was | frame |
|---|---|---|
| CTA field radius | 4px (`rounded-sm`) | **24** — a pill at 44px, same figure as the Button |
| CTA field fill | `paper` #ffffff | **`daylight` #f7f9fb** — an inset, not another white box on a white card |
| CTA field border | `steel` #7c8b9c | **`frost` #e4eaf2** |
| CTA field text / label | 16px / 14px | **15px / 14.5px** |
| "Multiple shops" wires | onyx-text @65%, 2px | **`signal` #1b4dff, 1px** |
| Carrier comparison labels | 9px / 0.14em / paper | **12px / 0.10em / steel** |
| Fee legend | 9px / steel | **12px / onyx-text** |
| "Main" tracking | 0.08em | **0.14em** |
| Fee circle | no shadow | **0 4px 16px #0c1116 @0.08** |
| Nav + footer links | 14px (`text-sm`) | **14.5px**, the convention everywhere else already |
| CTA promises | onyx-text | **paper** |

**Verified already exact** — the two-tier radius rule (24 on containers, 8 on
anything nested); all three static shadows (`controls` 0/1/2 @0.04, slider
`thumb` 0/1/4 @0.28, `Finding Bubble` 0/2/10 @0.07); the Button (44px, radius 24,
#1b4dff, 15px Medium, 20px padding); FAQ at 19/16/15px; How at 17/14px; headings
at 44px hero and 34px section; and the glass stroke and blur corrected in §26.27.

**The whole file has exactly four drop shadows.** Everything else that reads as
an edge is the one gradient stroke. Worth knowing before adding a fifth.

### 26.31 Three deliberate departures, all previously recorded

1. The recovery card's fill — the frame's #8b98a6 @25% measures 3.04:1 on
   OVERCHARGED (§26.29).
2. The hero feed tile at 42% rather than the frame's 10% — at 10% over a dimmed
   field the haystack disappears.
3. The fee legend's family. The frame sets it in **Inter Medium**, which is not
   in the type system — every other label in the file is IBM Plex Mono. Size and
   colour matched, family not. This looks like a stray default in the frame
   rather than a decision.

### 26.32 The shadow request was the controls card, not the recovery box

The card meant was `732:10663` — the white one carrying the ESTIMATED RECOVERY
eyebrow and the spend slider, not the glass box floating over the feed.

It separates from the page by **shadow alone**: white fill, radius 24,
`0 1px 2px #0c1116 @0.04`, and `strokes: []` — only a leftover `bottom: 1` side
weight with no paint to draw it. The site had a full `1px solid frost` border
doing that job instead, which reads as a heavier, flatter object.

Border removed. Verified: `border 0px`, `radius 24px`, `#ffffff`,
`rgba(12,17,22,0.04) 0 1px 2px` — the frame exactly.

**The file changed mid-audit.** On the first read this card returned a
`#e4eaf2` stroke; on the second it returned none. Worth re-reading a node before
acting on a census taken earlier in the same session — the frame is live, not a
snapshot.

`recovery` is unchanged and still correct as built: gradient stroke, 6px
background blur, no shadow.

### 26.33 Two dots, for completeness

The frame gives the fee legend's blue dot a glass stroke and its grey dot the
same `0 4px 16px @0.08` the fee circle carries. Both are 10px, so neither is
visible at any size — encoded anyway, since the instruction was identical rather
than equivalent.

## 27. The hero portal

Liam, 2026-12-05: the hero's desktop dashboard became the client portal
designed for Emil (his repo, branch `design/client-portal` @ 091be6a) — all six
client pages, the sidebar working, hover states everywhere, nothing uploaded or
sent. Code: `web-v2/components/portal/`. Plan:
`docs/superpowers/plans/2026-12-05-hero-portal.md`. Phones keep `PhonePortal`.

### 27.1 How it is put together

- **A React port, not iframes.** One file per page (`Overview`, `Disputes`,
  `Savings`, `Documents`, `ReportClaim`, `Contact`), the shell in
  `HeroPortal.tsx`, Emil's shared classes (cards, stats, buttons, fields,
  alerts, tables, fold-outs) in `Portal.module.css`.
- **Laid out at 1387 × 943 and scaled by `--k`**, exactly as `DashboardDemo`
  was: an inline script sets it before first paint, a ResizeObserver after.
  Not pure CSS — Safari 18.6 gets `tan(atan2())` wrong.
- **The page area scrolls inside the window** (`data-native-scroll`, so the
  site's eased wheel leaves it alone).
- **Charts are SVG + HTML** (`charts.tsx`), drawn to look like Emil's Chart.js
  ones: frost grid, ink mono tooltip, pale `#c9d5ff` bars that turn Signal under
  the pointer. No chart library.

### 27.2 The figures

- **The site's own** (`dashboardFigures.ts`) everywhere a page shows one, so the
  hero agrees with the rest of the site.
- **No rates.** Where Emil's portal shows an approval rate the hero shows counts:
  Track Record became "Disputes this month" (Filed / Resolved / Open), Approval
  Rate became a Rejected count.
- **The dispute rows are generated** (`portalDisputes.ts`, seeded, so every visit
  sees the same list) and **add up**: each month's approved amounts sum to that
  month's figure, all of them to the all-time total; this month's 47 pending are
  the "Open disputes". Savings' issue-type breakdown is those rows, grouped.
- **Dated from today.** The six months, the quarterly reports (a quarter inside
  those months, once it has closed) and the tax packages (only after January
  2nd) all move with the calendar.
- Savings drops Emil's "FedEx vs UPS" — its figures would be new claims.
- Contact drops "typically within 48 hours" — the hero makes no turnaround
  promise, and the site's own (a week) is not 48 hours.

### 27.3 What works and what does not

Works: the sidebar, the top-bar search (opens Disputes with it filled in),
Disputes' filters and search, the Track Record period, every select, chart
tooltips, fold-outs. Does nothing: every action button and the photo box —
they hover, and carry `aria-disabled` so a screen reader says so. Text fields
are read-only.

### 27.4 Proportional digits, not tabular

The first build set `font-variant-numeric: tabular-nums` on the numbers. In the
display face that opens a wide gap around the comma and the point
("$29 , 807 . 30"). Liam asked for them as they were; `DashboardDemo` had already
made this call. **Do not add tabular figures to the portal.**

### 27.5 Accessibility

- Sidebar items are buttons with `aria-current="page"`; the top bar's page name
  is `aria-live`, so a page change is announced.
- The page area is a focusable region (Safari gives a scroll box no focus of its
  own), so the arrow keys scroll it.
- Each chart is one focusable `role="img"` whose label reads every month and
  value. With focus, ← → (and Home / End) walk the tooltip month by month.
- Reduced motion: the site-wide rule and the portal's own turn every transition
  off; nothing in the portal animates otherwise.

### 27.6 Verified

- All six pages in Chromium and in WebKit (Playwright's, 27.2): no console
  errors, `--k` 0.83 at 1440 wide.
- Page switches at normal CPU: no long tasks. At 4× slowdown, opening Disputes
  (707 rows, rendered in chunks) and leaving it give tasks of 50–220 ms.
- Bundle: the home page's first-load JS went from 232 kB to 244 kB.
