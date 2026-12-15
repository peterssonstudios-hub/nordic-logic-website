"use client";

import { useEffect, useRef, useState } from "react";
import s from "./HeroFilm.module.css";
import { DashboardDemo } from "./DashboardDemo";
import { canUseWebGL, loadHero, type Cut, type HeroScene } from "@/lib/scene3d/load";

/* ═══════════ The hero film — live 3D, then the live dashboard ═══════════

   ⚠️ PARKED 2026-12-05: not mounted anywhere. Liam: the home hero opens on
   the still dashboard, with no 3D intro (spec
   docs/superpowers/specs/2026-12-05-hero-still-and-dot-depth-design.md).
   Kept, with lib/scene3d, so the film can return.

   Liam, 2026-10-02/03: the approved sketch IS the final look, and it ships as
   live 3D in the page rather than a video (3d/sketches/hero-motion-v2.html;
   spec docs/superpowers/specs/2026-10-02-3d-hero-and-why-cards-design.md).

   13s, played once: a DHL invoice drifts in, its lines peel off and three
   flag, they become dispute cards, their overcharges fly into "Recovered to
   date", and the dashboard is dealt in around it and settles flat.

   DESKTOP: the canvas bleeds past the container (the hero clips x), and the
   film's last frame is laid exactly over the live DashboardDemo underneath —
   its box is measured and the camera solved for it. At the end the live
   dashboard fades in over 250ms and the 3D is disposed.
   PHONE: a portrait cut, full-bleed, in close shots so every word reads
   (2026-10-04); it ends close on "Recovered to date" and holds. The live
   dashboard stays desktop-only, as before.

   It always plays to the end (Liam, 2026-10-03: no cut on scroll). Off screen
   it keeps time but does not draw. Reduced motion, or no WebGL, shows
   the live dashboard straight away (resting, or its own animation if 3D
   could not run). Without JavaScript the <noscript> rule shows it. */

type Phase = "wait" | "film" | "live" | "fallback";

export function HeroFilm() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("wait");
  const [cut, setCut] = useState<Cut | null>(null);
  const [resting, setResting] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return setPhase("fallback");
    if (!canUseWebGL()) {
      setResting(false);
      return setPhase("fallback");
    }
    const wide = window.matchMedia("(min-width: 768px)");
    setCut(wide.matches ? "desk" : "mob");
    // a phone rotated or a window widened past the breakpoint mid-film: show the dashboard
    const onChange = () => wide.matches && setPhase((p) => (p === "live" ? p : "fallback"));
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!cut || !canvas || !wrap) return;
    let scene: HeroScene | null = null;
    let raf = 0;
    let t = 0;
    let last = 0;
    let visible = true;
    let hold = false; // development: ?filmHold freezes the clock
    let done = false;
    let cancelled = false;

    const fit = () => {
      if (!scene) return;
      if (cut === "mob") {
        /* the phone canvas runs edge to edge and takes the rest of the first
           screen under the buttons (at least 400px, at most 1.45 × its width) */
        const top = canvas.getBoundingClientRect().top + window.scrollY;
        const h = Math.round(Math.min(window.innerWidth * 1.45, Math.max(400, window.innerHeight - top - 8)));
        if (canvas.style.height !== `${h}px`) canvas.style.height = `${h}px`;
      }
      const cr = canvas.getBoundingClientRect();
      scene.setSize(cr.width, cr.height);
      /* the story box: inside the canvas with margins and, on desktop, within the
         first screen as it is when the page opens */
      if (cut === "desk") {
        const firstScreen = window.innerHeight - (cr.top + window.scrollY);
        scene.setStory({ x: 32, y: 24, w: cr.width - 64, h: Math.max(360, Math.min(cr.height - 48, firstScreen - 48)) });
      } else scene.setStory({ x: 10, y: 22, w: cr.width - 20, h: cr.height - 66 }); // clear of the faded top (22px) and bottom (30px + 14px) edges
      if (cut === "desk") {
        const win = wrap.querySelector("[data-dash-window]")?.getBoundingClientRect();
        if (win) {
          scene.setFinalRect({ x: win.left - cr.left, y: win.top - cr.top, w: win.width, h: win.height }, cr.width, cr.height);
          // development only: ?filmOutline draws the live dashboard's box over the film, to check the last frame lands on it
          if (process.env.NODE_ENV !== "production" && new URLSearchParams(location.search).has("filmOutline")) {
            const o = document.getElementById("film-outline") ?? document.body.appendChild(Object.assign(document.createElement("div"), { id: "film-outline" }));
            Object.assign(o.style, { position: "absolute", zIndex: "9999", pointerEvents: "none", outline: "1px solid red", left: `${win.left + scrollX}px`, top: `${win.top + scrollY}px`, width: `${win.width}px`, height: `${win.height}px` });
          }
        }
      }
      scene.render(done ? scene.duration : t); // a resized canvas is cleared; draw the current moment again
    };
    let fitTimer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(fitTimer);
      fitTimer = window.setTimeout(fit, 120);
    });

    const finish = () => {
      if (done || !scene) return;
      done = true;
      scene.render(scene.duration);
      cancelAnimationFrame(raf);
      if (cut === "desk") {
        setPhase("live");
        // after the crossfade the 3D has nothing left to do
        window.setTimeout(() => {
          scene?.dispose();
          scene = null;
        }, 600);
      }
    };

    const frame = (now: number) => {
      if (!scene) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!hold) {
        t += dt; // the clock runs on screen or off: the film is never skipped, only not drawn while unseen
        if (t >= scene.duration) return finish();
        if (visible) scene.render(t);
      }
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && scene && !done) scene.render(t); // back on screen: draw the moment it has reached
    });

    loadHero(canvas, cut)
      .then((sc) => {
        if (cancelled) return sc.dispose();
        scene = sc;
        // development only: ?filmT=9.5 starts the film at that second, for checking a moment
        if (process.env.NODE_ENV !== "production") {
          const q = new URLSearchParams(location.search);
          t = Number(q.get("filmT")) || 0;
          if (q.has("filmHold")) hold = true; // freeze on that moment
        }
        fit();
        if (process.env.NODE_ENV !== "production" && new URLSearchParams(location.search).has("filmAudit")) {
          const bad = scene.audit(); // every frame: does anything touch the canvas edges?
          (window as unknown as { __filmAudit: unknown }).__filmAudit = bad;
          console.log("FILM AUDIT", bad.length ? JSON.stringify(bad) : "clear");
        }
        if (process.env.NODE_ENV !== "production") (window as unknown as { __film: unknown }).__film = scene; // development: inspect the camera track
        if (process.env.NODE_ENV !== "production" && new URLSearchParams(location.search).has("filmMotion")) {
          (window as unknown as { __filmMotion: unknown }).__filmMotion = scene.motion(); // every element's worst jolts
        }
        ro.observe(wrap);
        io.observe(wrap);
        setPhase("film");
        scene.render(t);
        raf = requestAnimationFrame(frame);
      })
      .catch(() => {
        setResting(false);
        setPhase("fallback");
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(fitTimer);
      ro.disconnect();
      io.disconnect();
      scene?.dispose();
    };
  }, [cut]);

  const showLive = phase === "live" || phase === "fallback";
  return (
    <div ref={wrapRef} className={`${s.wrap} mt-4 md:mt-20`} data-phase={phase}>
      <noscript>
        <style>{`.hero-live{opacity:1!important}`}</style>
      </noscript>
      {/* the live dashboard: desktop only, as before */}
      <div className={`hero-live hidden md:block ${s.live} ${showLive ? s.liveOn : ""}`}>
        <DashboardDemo resting={resting} />
      </div>
      {cut ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`${cut === "desk" ? s.desk : s.mob} ${phase === "live" ? s.gone : ""}`}
        />
      ) : null}
    </div>
  );
}
