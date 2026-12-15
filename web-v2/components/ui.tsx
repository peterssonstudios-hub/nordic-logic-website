import Link from "next/link";
import type { ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────
   Shared primitives. See DESIGN.md §11.1 for the two-tone rule.
   ───────────────────────────────────────────────────────────── */

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1200px] px-5 md:px-6 ${className}`}>{children}</div>;
}

export function Section({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-20 py-16 md:py-24 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-slate">{children}</p>
  );
}

/**
 * The two-tone heading — ONE element, one colour, two alphas, same size,
 * same weight. The quiet half always takes its own line.
 *
 * ONE DOCUMENTED EXCEPTION, level 1 only (2026-09-13). The "same size" half of
 * that contract was calibrated at SECTION scale, where the quiet half runs at
 * 34px, and it does not survive DISPLAY scale. At the hero's 44px the quiet
 * half stops reading as a subordinate clause and becomes a second headline —
 * two lines of 44px type competing with the line above them.
 *
 * So level 1, and only level 1, steps the quiet half down to a subtitle. Levels
 * 2 and 3 — which is every other heading on the site — keep the two-alpha
 * device untouched. The exception is justified by scale rather than by the hero
 * being special, which is why it is tied to `level` and not to a prop any
 * section could reach for. See DESIGN.md §11.1.
 */
export function Heading({
  lead,
  quiet,
  level = 2,
  tone = "ink",
  className = "",
}: {
  lead: string;
  quiet?: string;
  level?: 1 | 2 | 3;
  /**
   * `tone` rather than a colour class in `className`, for the same reason
   * `Card` takes `surface`: two `text-*` utilities have equal specificity, so
   * which one wins depends on their order in the generated stylesheet rather
   * than the order they are written in the attribute. Passing `text-paper`
   * alongside the default `text-ink` silently did nothing.
   *
   * The quiet half is the SAME colour at lower alpha in both tones — that is
   * the whole device, and a separate grey would break it.
   */
  tone?: "ink" | "paper";
  className?: string;
}) {
  const Tag = (`h${level}` as unknown) as "h1";
  const size =
    level === 1
      ? "text-[31px] sm:text-[38px] lg:text-[44px]"
      : level === 2
        ? "text-[26px] sm:text-[30px] lg:text-[34px]"
        : "text-[20px] lg:text-[22px]";
  const colour = tone === "paper" ? "text-paper" : "text-ink";
  /* The display-scale exception. Tracking loosens as the size drops — -0.025em
     is tuned for 44px and reads as cramped at 24px — and leading opens from
     1.1, which is a headline value and too tight for a wrapping subtitle. */
  const quietSize =
    level === 1
      ? "mt-3 text-[18px] leading-[1.3] tracking-[-0.01em] sm:text-[21px] lg:text-[24px]"
      : "";
  return (
    <Tag
      className={`font-display font-medium leading-[1.1] tracking-[-0.025em] text-balance ${colour} ${size} ${className}`}
    >
      {lead}
      {/* The space is for screen readers and copy-paste: the quiet half is a
          block, so without it the two halves ran together ("invoice,against"). */}
      {quiet ? " " : null}
      {quiet ? <span className={`quiet-block ${quietSize}`}>{quiet}</span> : null}
    </Tag>
  );
}

export function Button({
  children,
  href,
  type = "button",
  variant = "primary",
  className = "",
  ...rest
}: {
  children: ReactNode;
  href?: string;
  type?: "button" | "submit";
  variant?: "primary" | "secondary";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base =
    /* whitespace-nowrap is the actual guarantee here: a font step alone still
       wraps on a device with enlarged system type, and "Get my free audit" is
       the longest label on the site. The 14px mobile step is the belt to that
       braces — it also buys back width in the nav row. */
    "inline-flex h-11 items-center justify-center whitespace-nowrap rounded-xl px-5 text-[14px] font-medium leading-none transition-colors duration-150 sm:text-[15px]";
  const look =
    variant === "primary"
      ? "bg-signal text-paper hover:bg-signal-hover disabled:bg-frost disabled:text-steel disabled:cursor-not-allowed"
      : /* White fill (Liam, 2026-09-28) so the outlined button reads as a
           button on the dotted daylight ground, not a ring drawn on it. */
        "border border-steel bg-paper text-ink hover:border-ink hover:bg-haze";
  if (href) {
    return (
      /* onClick and tabIndex pass through to links too — the nav's mobile menu
         closes on click, and the scroll-gated CTA leaves the tab order while
         hidden. */
      <Link
        href={href}
        className={`${base} ${look} ${className}`}
        onClick={rest.onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
        tabIndex={rest.tabIndex}
      >
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={`${base} ${look} ${className}`} {...rest}>
      {children}
    </button>
  );
}

/**
 * `surface` rather than a background class in `className`: two `bg-*` utilities
 * have the same specificity, so which one wins depends on their order in the
 * generated stylesheet, not on the order they are written in the attribute.
 * Passing `bg-daylight` alongside the default `bg-paper` silently did nothing.
 *
 * ONLY MIST CARRIES A HAIRLINE NOW. Paper sits ABOVE the daylight ground and
 * is separated by the frame shadow (0 1px 2px at 4%), matching the hero's
 * recovery panel. Mist sits BELOW it — it is darker than the ground, so it
 * recedes, and a drop shadow on a recessed surface contradicts itself. The
 * hairline is the right device for a surface that sits into the page rather
 * than above it. Shadow = lifted, hairline = inset; two surfaces, two roles.
 *
 * Mist used to go without one — the fill alone
 * separated the card from the ground and a border that close in tone only
 * muddied the edge. At the container radius the edge is a longer curve and
 * reads as soft without it, so the hairline came back. See DESIGN.md §25.
 */
export function Card({
  children,
  className = "",
  surface = "paper",
}: {
  children: ReactNode;
  className?: string;
  surface?: "paper" | "mist";
}) {
  const look =
    surface === "mist"
      ? "border border-frost bg-mist"
      : "bg-paper shadow-[0_1px_2px_rgba(12,17,22,0.04)]";
  return <div className={`rounded-xl p-5 md:p-6 ${look} ${className}`}>{children}</div>;
}
