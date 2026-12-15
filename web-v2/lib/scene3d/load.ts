/* The typed doorway into the 3D scenes. three and the scene code load only
   when a scene is actually shown (dynamic import), so pages without one, and
   phones that fall back, never download it. */

export type Cut = "desk" | "mob";
export type WhyKind = "carriers" | "compare" | "shops" | "nominimum";

export interface HeroScene {
  duration: number;
  setSize(w: number, h: number): void;
  /** the live dashboard window's box, in the canvas's CSS px */
  setFinalRect(rect: { x: number; y: number; w: number; h: number }, cw: number, ch: number): void;
  /** where the story may play, in canvas CSS px: below the buttons, inside the first screen */
  setStory(rect: { x: number; y: number; w: number; h: number }): void;
  setLift(fraction: number): void;
  /** development: every moment where something touches the canvas edges */
  audit(step?: number, inset?: number): [number, string][];
  /** development: the worst frame-to-frame jolts in speed and size, per element */
  motion(step?: number): Record<string, { jolt: [number, number, number][]; zoom: [number, number][] }>;
  render(t: number): void;
  dispose(): void;
}

export interface WhyScene {
  setSize(w: number, h: number): void;
  /** the figure slot under the caption, in canvas CSS px: the subject is centred in it */
  setSafe(rect: { x: number; y: number; w: number; h: number }): void;
  step(dt: number): void;
  dispose(): void;
}

export function canUseWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* The canvases draw text with the site's own faces. next/font names them
   per build, so they are read from the CSS variables and loaded first. */
let fontsReady: Promise<void> | null = null;
async function siteFonts() {
  if (fontsReady) return fontsReady;
  fontsReady = (async () => {
    const css = getComputedStyle(document.documentElement);
    const fonts = {
      display: css.getPropertyValue("--font-display").trim(),
      body: css.getPropertyValue("--font-body").trim(),
      mono: css.getPropertyValue("--font-mono").trim(),
    };
    const kit = await import("./kit");
    (kit as unknown as { setFonts(f: typeof fonts): void }).setFonts(fonts);
    await Promise.race([
      Promise.all(
        ["400 16px", "500 16px", "600 16px"].flatMap((w) => [
          document.fonts.load(`${w} ${fonts.display}`),
          document.fonts.load(`${w} ${fonts.body}`),
          document.fonts.load(`${w} ${fonts.mono}`),
        ]),
      ),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  })();
  return fontsReady;
}

export async function loadHero(canvas: HTMLCanvasElement, cut: Cut): Promise<HeroScene> {
  await siteFonts();
  const { createHero } = await import("./hero");
  return (createHero as unknown as (c: HTMLCanvasElement, o: { cut: Cut }) => HeroScene)(canvas, { cut });
}

export async function loadWhy(el: HTMLElement, canvas: HTMLCanvasElement, kind: WhyKind, reduce: boolean): Promise<WhyScene> {
  await siteFonts();
  const { createWhyCard } = await import("./why");
  return (createWhyCard as unknown as (e: HTMLElement, c: HTMLCanvasElement, k: WhyKind, o: { reduce: boolean }) => WhyScene)(el, canvas, kind, { reduce });
}
