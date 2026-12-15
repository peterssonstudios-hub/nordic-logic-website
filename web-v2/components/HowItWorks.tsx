"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./HowItWorks.module.css";
import { Container, Heading } from "./ui";
import { usePlayOnce } from "./usePlayOnce";
import { BRUSH_MAX_WIDTH, buildMap, type Box, type BuildResult } from "./mapPath";

/* THIS SECTION IS THE FIRST AUDIT, NOT THE SERVICE. "How it works" belongs to
   AfterFirstMonth — calling the recurring engagement a postscript made the thing
   a client signs a three-month term for sound optional.

   NO CLOCK MARKERS. I put "48 hours" and "1-2 weeks" in pills here and took
   them out of the sentences; that was the same fact twice in a smaller font.
   Both numbers are already stated in the hero and again in the closing CTA, so
   a third instance as a badge was noise, not evidence. The timings live in the
   step text, where they read as part of the account rather than as decoration. */
const STEPS: [string, string][] = [
  ["Send your invoices", "Export them as a CSV and upload. No integration, no account to set up."],
  [
    "Get a full breakdown",
    "Within 48 hours you get every error we found, itemised, with what each is worth.",
  ],
  ["You decide", "Look at the numbers and tell us whether to go after them. There is no obligation."],
  [
    "Sign a power of attorney",
    "A short document that lets us file disputes with the carrier in your name. Nothing else.",
  ],
  ["We file the disputes", "We deal with the carrier portals and the follow-up. You do not have to."],
  ["Carriers resolve", "Typically one to two weeks. The credit goes to your carrier account."],
];

const PIN = 1.3; // screens of scrolling to draw the map
/* The pen finishes drawing here rather than at the very end of the scroll. The
   last loop closes at the end of the path, so without this reserve its title
   and sentence would have nowhere left to land — the title would top out part
   faded and the sentence would never start. */
const DRAW_END = 0.88;
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const at = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export function HowItWorks() {
  const [scrub, setScrub] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [map, setMap] = useState<BuildResult | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLOListElement>(null);
  const titleRefs = useRef<(HTMLElement | null)[]>([]);
  const descRefs = useRef<(HTMLElement | null)[]>([]);
  const revealRef = useRef<SVGPathElement>(null);

  const { ref: playRef, played } = usePlayOnce<HTMLDivElement>();

  /* pin only where the map genuinely fits a screen */
  useEffect(() => {
    const decide = () =>
      setScrub(
        window.matchMedia("(min-width: 1000px)").matches &&
          window.innerHeight >= 720 &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    decide();
    window.addEventListener("resize", decide);
    return () => window.removeEventListener("resize", decide);
  }, []);

  /* Measure the rendered titles and draw the stroke to fit them. Loops size
     themselves to the text they encircle, so this has to happen after layout
     and again whenever the layout changes. */
  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const rebuild = () => {
      const box = scene.getBoundingClientRect();
      if (!box.width) return;
      const boxes: Box[] = titleRefs.current.map((el) => {
        const r = el!.getBoundingClientRect();
        return {
          cx: r.left - box.left + r.width / 2,
          cy: r.top - box.top + r.height / 2,
          hw: r.width / 2,
          hh: r.height / 2,
        };
      });
      setSize({ w: box.width, h: box.height });
      setMap(buildMap(boxes, scrub, box.width));
    };

    rebuild();
    const ro = new ResizeObserver(rebuild);
    ro.observe(scene);
    return () => ro.disconnect();
  }, [scrub]);

  /* progress → the reveal mask and the two text layers */
  const paint = useCallback(
    (p: number) => {
      const reveal = revealRef.current;
      if (reveal) reveal.style.strokeDashoffset = String(1 - clamp01(p / DRAW_END));
      if (!map) return;
      map.marks.forEach((m, i) => {
        // marks are distances along the stroke; scaling them into scroll space
        // keeps each title tied to the moment its own loop closes, while
        // leaving the tail of the scroll free for the last step to finish
        const mp = m * DRAW_END;
        // the title lands as its loop closes; the sentence follows after
        const t = titleRefs.current[i];
        if (t) t.style.opacity = String(at(p, mp - 0.012, mp + 0.02));
        const d = descRefs.current[i];
        if (d) d.style.opacity = String(at(p, mp + 0.03, mp + 0.065));
      });
    },
    [map],
  );

  useEffect(() => {
    if (!scrub) return;
    const onScroll = () => {
      const el = wrapRef.current;
      if (!el) return;
      // painted synchronously: scroll events are already frame-throttled, and an
      // rAF gate stops updating wherever rAF is throttled, freezing the map
      // part-drawn instead of simply not animating
      paint(clamp01(-el.getBoundingClientRect().top / (PIN * window.innerHeight)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scrub, paint]);

  /* leaving scrub mode: drop the inline styles CSS would otherwise fight */
  useEffect(() => {
    if (scrub) return;
    if (revealRef.current) revealRef.current.style.strokeDashoffset = "";
    [...titleRefs.current, ...descRefs.current].forEach((el) => el && (el.style.opacity = ""));
  }, [scrub]);

  const scene = (
    <ol
      ref={sceneRef}
      className={`${s.scene} ${scrub ? s.map : s.stack} ${!scrub && played ? s.playing : ""}`}
    >
      {map && size.w ? (
        <svg
          className={s.ink}
          viewBox={`0 0 ${size.w} ${size.h}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <mask id="nl-map-reveal" maskUnits="userSpaceOnUse">
              <path
                ref={revealRef}
                className={s.reveal}
                d={map.centre}
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth={BRUSH_MAX_WIDTH * 3}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset={scrub ? 1 : undefined}
              />
            </mask>
          </defs>
          {/* the pen stroke itself: a filled outline, not a stroked line */}
          <path d={map.outline} fill="var(--color-steel)" mask="url(#nl-map-reveal)" />
        </svg>
      ) : null}

      {STEPS.map(([title, body], i) => (
        <li key={title} className={s.step} style={{ ["--i" as string]: i } as React.CSSProperties}>
          <h3
            ref={(el) => {
              titleRefs.current[i] = el;
            }}
            className={`${s.title} font-display text-[17px] font-medium leading-tight tracking-[-0.015em] text-ink`}
          >
            {title}
          </h3>
          <p
            ref={(el) => {
              descRefs.current[i] = el;
            }}
            className={`${s.desc} mx-auto mt-7 max-w-[230px] text-[14px] leading-relaxed text-slate`}
          >
            {body}
          </p>
        </li>
      ))}
    </ol>
  );

  if (!scrub) {
    return (
      <section id="how" className="scroll-mt-20 py-16 md:py-24">
        <Container>
          <div ref={playRef}>
            <Heading
              lead="Your first audit."
              quiet="Six steps."
            />
            {scene}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section id="how" className="scroll-mt-20">
      <div ref={wrapRef} style={{ height: `${(1 + PIN) * 100}vh` }}>
        <div className={s.pinned}>
          <Container>
            <Heading
              lead="Your first audit."
              quiet="Six steps."
            />
            {scene}
          </Container>
        </div>
      </div>
    </section>
  );
}
