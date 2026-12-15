"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./TiltStage.module.css";
import { useTiltStage } from "./SectionTilt";

/**
 * Gives its children a perspective and registers them with the section's shared
 * cursor. It no longer listens for anything itself — see SectionTilt for why one
 * cursor across the whole section beats five independent ones.
 */
export function TiltStage({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const register = useTiltStage();

  useEffect(() => {
    const el = ref.current;
    if (!el || !register) return;
    return register(el);
  }, [register]);

  return (
    <div ref={ref} className={`${s.stage} ${className}`}>
      {children}
    </div>
  );
}
