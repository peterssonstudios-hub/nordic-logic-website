import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* One typographic card, reused as the default preview for every page that
   doesn't set its own. Colors are the brand tokens from globals.css
   (--color-paper, --color-ink, --color-signal) — ImageResponse can't read
   CSS variables, so they're copied here as literals. Keep them in sync if
   the palette in globals.css changes. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#ffffff",
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: "#1b4dff" }} />
          <div style={{ fontSize: 36, color: "#0c1116", fontWeight: 600 }}>Nordic Logic</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 64, color: "#0c1116", fontWeight: 500, lineHeight: 1.1 }}>
            Your carriers owe you.
          </div>
          <div style={{ fontSize: 30, color: "#5a6672", maxWidth: 900 }}>
            Every FedEx, DHL and UPS billing error, found. The audit is free.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
