import type { ReactNode } from "react";
import DotField from "./DotField";
import Nav from "./Nav";
import { Footer } from "./sections";

/* The frame every page shares since the 2026-09-19 split: the dot field, the
   nav, a main, the footer. Each page supplies its sections. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <DotField />
      {/* ⚠️ THE FOOTER IS PINNED DOWN ON SHORT PAGES. /contact is one screen
          of content, and without this its footer ended 300px above the bottom
          of a tall window with bare page under it, which reads as something
          failing to load. A column at least the viewport tall with the main
          taking the slack costs nothing on every other page, where the content
          is longer than the screen anyway. dvh, not vh: on a phone the address
          bar makes vh the LARGER height, which would push the footer off
          screen and invent a scroll. */}
      <div className="relative z-10 flex min-h-dvh flex-col">
        <Nav />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </>
  );
}
