"use client";

import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import s from "./Reveal.module.css";
import { useInView } from "./usePlayOnce";

/* useLayoutEffect does nothing on the server and React says so loudly. Arming
   has to happen before paint or the content flashes in at full opacity and then
   hides itself, so use the layout effect in the browser and skip it on the
   server, where nothing is hidden anyway. */
const useArmingEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Fades and lifts its direct children into place, once, when the group reaches
 * the middle of the screen. Children stagger in document order.
 *
 * Wrap a group, not a single item: one observer per section keeps the reveal
 * reading as one movement rather than six independent ones.
 */
export function Reveal({
  children,
  className = "",
  /** re-arm on the way out, so returning to the section plays it again */
  replay = false,
}: {
  children: ReactNode;
  className?: string;
  replay?: boolean;
}) {
  const { ref, played } = useInView<HTMLDivElement>({
    rootMargin: "-5% 0px -12% 0px",
    replay,
  });
  const [armed, setArmed] = useState(false);
  useArmingEffect(() => setArmed(true), []);

  return (
    <div ref={ref} className={`${armed ? s.armed : ""} ${played ? s.in : ""} ${className}`}>
      {children}
    </div>
  );
}
