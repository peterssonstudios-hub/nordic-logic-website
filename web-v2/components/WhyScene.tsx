"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./WhyScene.module.css";
import { canUseWebGL, loadWhy, type WhyKind, type WhyScene as Scene } from "@/lib/scene3d/load";

/* ═══════════ A Why card's live 3D scene ═══════════
   From the approved sketch (3d/sketches/hero-motion-v2.html): onyx cards, a
   dot field per card, and one object each — vans driving on a road of dots,
   a dot map of the US with three carrier lanes per route, shops sending their disputes home
   along their lines, and parcels of every size through an open gate.

   The canvas fills the card behind its copy. It is created when the card first
   nears the screen, runs only while on screen, and hover tilts the camera ~3°.
   Reduced motion draws one still frame. Without WebGL the card keeps its
   previous CSS illustration (`fallback`). */
export function WhyScene({ kind, fallback, overlay }: { kind: WhyKind; fallback: ReactNode; overlay?: ReactNode }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"pending" | "3d" | "fallback">("pending");

  useEffect(() => {
    setMode(canUseWebGL() ? "3d" : "fallback");
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const card = host?.parentElement; // the card: pointer events, and the figure slot the subject is framed in
    if (mode !== "3d" || !host || !canvas || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: Scene | null = null;
    let raf = 0;
    let last = 0;
    let onScreen = false;
    let loading = false;
    let cancelled = false;

    const fit = () => {
      if (!scene) return;
      scene.setSize(host.clientWidth, host.clientHeight);
      // the figure slot under the caption, less the counts chip on the carriers card
      const hr = host.getBoundingClientRect(), fig = card.querySelector("[data-why-fig]")?.getBoundingClientRect();
      const chip = card.querySelector(`.${s.overlay}`)?.getBoundingClientRect();
      if (fig) {
        const top = fig.top - hr.top, bottom = (chip ? Math.min(fig.bottom, chip.top - 8) : fig.bottom) - hr.top;
        scene.setSafe({ x: fig.left - hr.left, y: top, w: fig.width, h: Math.max(0, bottom - top) });
        // the map is a ground that runs to the card's edges; under the caption it fades out, so the words stay clean
        if (kind === "compare") host.style.maskImage = host.style.webkitMaskImage = `linear-gradient(to bottom, transparent ${Math.max(0, top - 36)}px, #000 ${top + 8}px)`;
      }
    };
    const ro = new ResizeObserver(() => {
      fit();
      if (reduce) scene?.step(0);
    });
    const loop = (now: number) => {
      if (!scene || !onScreen) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      scene.step(dt);
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        if (onScreen && !scene && !loading) {
          loading = true;
          loadWhy(card, canvas, kind, reduce)
            .then((sc) => {
              if (cancelled) return sc.dispose();
              scene = sc;
              fit();
              ro.observe(host);
              start();
            })
            .catch(() => setMode("fallback"));
        } else if (onScreen && scene) start();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(card);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      scene?.dispose();
    };
  }, [mode, kind]);

  if (mode === "fallback") return <>{fallback}</>;
  return (
    <>
      <div ref={hostRef} className={s.host} aria-hidden="true">
        <canvas ref={canvasRef} className={s.canvas} />
      </div>
      {overlay ? <span className={s.overlay}>{overlay}</span> : null}
    </>
  );
}
