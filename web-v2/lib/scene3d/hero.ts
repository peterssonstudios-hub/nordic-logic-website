// @ts-nocheck
/* Ported from 3d/sketches/hero-motion-v2.html (the approved sketch, tag
   hero-v1-finishing for v1). Kept close to the sketch on purpose, so the two
   can be compared line by line; the typed surface the components use is in
   ./types.ts. three is pinned to 0.149.0, the version the sketch runs. */
import { T, clamp, seg, lerp, eio, eout, bump, PX, C, usd, slabGeo, mat, mesh, txt, rr, paperU, paperize, roundedPanel, doubleSided, segPlane,
  spring, wobble, backOut, face, fade, makeRenderer, studio, FB, FD, FM } from "./kit";

/* The hero: invoice → peel → dispute → recovered → the live dashboard.
   cut "desk" ends on the dashboard, laid exactly over the live one; cut "mob"
   ends close on "Recovered to date" and holds. */
export function createHero(canvas, { cut = "desk" } = {}) {
const DUR = 13;
const hr = makeRenderer(canvas, { maxDpr: cut === "desk" ? 2 : 1.5 });
const hs = new T.Scene(); // transparent: the page and its dot field show through
/* key 0.7 / fill 0.9 keeps the brightness of 1.0 / 0.7 but lifts the shadows (≈66% instead of ≈52%),
   so a lifted line no longer drops a hard grey block that notches the invoice edge */
studio(hs, { key: 0.7, fill: 0.9, size: 8, shadowRes: cut === "desk" ? 2048 : 1024, radius: 14 });
const cam = new T.PerspectiveCamera(cut === "desk" ? 30 : 44, 16 / 9, 0.1, 100);
// no floor: the hero floats over the page, its depth comes from the shadows between its layers

/* ── the invoice: a US FedEx Ground invoice, 420 × 594 px ──
   Liam, 2026-10-04: US and $. Built on the site's own FedEx specimen ("Where
   the money hides": 1840 Commerce St, Dallas, TX 75201; 42 lb billed; $64.15
   + $10.26 fuel; billable weight 25 lb → $25.97), shipped from Newark, NJ like
   the comparison card. The two other findings (residential delivery on a
   business address, a delivery-area surcharge on a ZIP that has none) and
   their amounts were approved by Liam the same day. */
const invoice = new T.Group(); hs.add(invoice);
/* paper: a little self-light, so its edges stay light (a dark rim reads as an uneven stroke) */
const PAPER = () => mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.25 });
const sheet = doubleSided(mesh(roundedPanel(420 * PX, 594 * PX, 0.024, 0.07, 1, 60), PAPER())); sheet.name = "invoiceSheet"; invoice.add(sheet);
const sheetFace = face(420, 594, (c, w) => {
  txt(c, "FEDEX GROUND", 28, 52, { size: 22, weight: 600, font: FD, ls: -0.01 });
  c.fillStyle = "#ebe9e6"; c.fillRect(28, 70, w - 56, 1);
  const meta = (k, v, y) => { txt(c, k, 28, y, { size: 10.5, color: C.steel, font: FM, ls: 0.14, upper: true }); txt(c, v, 112, y, { size: 13 }); };
  meta("Service", "FedEx Ground", 93); meta("From", "Newark, NJ 07114", 112); meta("Ship to", "1840 Commerce St, Dallas, TX 75201", 131);
  c.fillStyle = "#ebe9e6"; c.fillRect(28, 142, w - 56, 1); c.fillRect(28, 486, w - 56, 1);
  txt(c, "Total", 28, 522, { size: 11, weight: 500, font: FM, color: C.slate, ls: 0.14, upper: true }); txt(c, usd(84.56), w - 28, 524, { size: 22, weight: 500, font: FD, ls: -0.02, align: "right" });
});
sheetFace.position.z = 0.0135; sheetFace.name = "invoiceFace"; invoice.add(sheetFace);
segPlane(sheetFace, 60, 1);
const sheetU = paperU(1); paperize(invoice, sheetU);

const LINES = [
  { label: "Transportation charge", amt: 64.15, short: "Billable weight 25 lb, not 42", title: "Transportation charge", reason: "Shipped 20 × 14 × 12 in: 25 lb billable, not 42", back: 25.97 },
  { label: "Fuel surcharge", amt: 10.26 },
  { label: "Residential delivery", amt: 5.95, short: "Commercial address", title: "Residential delivery", reason: "1840 Commerce St is a business address", back: 5.95 },
  { label: "Delivery area surcharge", amt: 4.2, short: "Not a delivery-area ZIP", title: "Delivery area surcharge", reason: "75201 is not a delivery-area ZIP", back: 4.2 },
];
const FLAGGED_AT = LINES.map((L, i) => (L.short ? i : -1)).filter(i => i >= 0); // which lines flag, in order
/* One object per flagged line, start to finish: the line on the invoice grows
   into its own dispute card (same paper, same fill, same words), and the
   overcharge chip on that card is what flies to "Recovered to date". */
const SW = 380, SH = 58, CH = 128, TOP = (SH / 2) * PX;
function row(text, baseline, opts = {}, x = null) {
  const f = segPlane(face(SW, 30, c => txt(c, text, x ?? (opts.align === "right" ? SW - 16 : 16), 21, opts)));
  f.position.set(0, TOP - (baseline - 6) * PX, 0.013); return f;
}
const strips = LINES.map((L, i) => {
  const g = new T.Group(); hs.add(g);
  const body = doubleSided(mesh(roundedPanel(SW * PX, SH * PX, 0.022, 0.05), PAPER())); g.add(body);
  const fill = new T.Mesh(roundedPanel(SW * PX, SH * PX, 0, 0.05), new T.MeshBasicMaterial({ color: C.haze, transparent: true, toneMapped: false, depthWrite: false, side: T.DoubleSide }));
  fill.position.z = 0.0115; fill.renderOrder = 1; g.add(fill);
  const lab = row(L.label, 24, { size: 14.5, weight: 500 }); g.add(lab);
  const amt = row(usd(L.amt), 24, { size: 15, weight: 500, font: FD, ls: -0.01, align: "right" }); g.add(amt);
  const s = { g, body, fill, lab, amt, flagged: !!L.short, i, L, order: L.short ? LINES.slice(0, i).filter(l => l.short).length : -1, home: new T.Vector3(0, (297 - (178 + i * 72)) * PX, 0.03) };
  if (s.flagged) {
    s.shortR = row(L.short, 45, { size: 12, weight: 500, color: C.signal }); g.add(s.shortR);
    s.fullR = row(L.reason, 46, { size: 12.5, color: C.slate }); g.add(s.fullR);
    s.filed = row("Dispute filed", 106, { size: 10.5, weight: 500, color: C.slate, font: FM, ls: 0.14, upper: true }); g.add(s.filed);
    s.over = row("Overcharge", 106, { size: 10.5, weight: 500, color: C.slate, font: FM, ls: 0.14, upper: true, align: "right" }, SW - 16 - 128 - 10); g.add(s.over);
    const chip = new T.Group(); hs.add(chip);
    chip.add(mesh(slabGeo(128 * PX, 40 * PX, 0.04, 0.06), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35 })));
    // printed white with a frost hairline, like the dashboard's cards (a lit front came out grey)
    const cf = face(128, 40, c => { rr(c, 0.5, 0.5, 127, 39, 12, "#ffffff"); c.strokeStyle = "#ebe9e6"; c.lineWidth = 1; c.stroke(); txt(c, usd(L.back), 64, 27, { size: 19, weight: 500, color: C.signal, align: "center", font: FD, ls: -0.02 }); });
    cf.material.toneMapped = false;
    cf.position.z = 0.021; chip.add(cf);
    s.chip = chip; s.chipLocal = new T.Vector3((SW / 2 - 16 - 64) * PX, TOP - 100 * PX, 0.04);
  }
  return s;
});
strips.forEach(s => { s.U = paperU(0); paperize(s.g, s.U); });
const flagged = strips.filter(s => s.flagged);
function setHeight(s, hpx) {
  const h = hpx * PX, cy = TOP - h / 2, r = lerp(10, 14, (hpx - SH) / (CH - SH)) * PX;
  if (Math.abs(hpx - (s.lastH ?? SH)) > 0.4) { // rebuilt rather than stretched, so the corners stay round
    s.lastH = hpx;
    s.body.geometry.dispose(); s.body.geometry = roundedPanel(SW * PX, h, 0.022, r);
    s.fill.geometry.dispose(); s.fill.geometry = roundedPanel(SW * PX, h, 0, r);
  }
  s.body.position.y = cy; s.fill.position.y = cy;
}
/* the phone builds the stack just in front of the invoice, so its camera pushes in rather than travelling 3 units across (which pulled it far back, unreadable, around 5.4s) */
const STACK = cut === "mob" ? new T.Vector3(-1.35, 0.95, 2.1) : new T.Vector3(1.7, 0.95, 1.4), STACK_ROT = new T.Euler(-0.06, -0.28, 0.02);
// the phone stacks the dispute cards tighter and straight, so all three read at full width in its shorter frame
const stackPos = k => STACK.clone().add(cut === "mob" ? new T.Vector3(0, -0.7 * k, 0.06 * k) : new T.Vector3(0.08 * k, -0.78 * k, 0.12 * k));

/* ── the dashboard: an exact copy of the live DashboardDemo ──────────────
   1387 × 943 design px, laid out from DashboardDemo.module.css (210px onyx
   sidebar, 74px header, 32px body padding, 16px gaps, 14px card radius,
   frost hairlines, the same type). Every card's front is drawn unlit, so its
   colours are the page's colours; the 3D is in the slabs, their edges and
   shadows. In the last second it all settles flat and the live HTML takes over. */
const DW = 1387 * PX, DH = 943 * PX;
const MONTHLY = [4215.6, 5480.35, 3160.8, 4870.25, 5795.4, 6284.9];
const TO_DATE = 29807.3, FROM = 29771.18; // + $25.97 + $5.95 + $4.20 = $29,807.30
const D = { frost: "#ebe9e6", daylight: "#f9f9f8", haze: "#edf2fa", onyx: "#0f151b", onyxText: "#8b98a6", onyxLift: "#212b38", paper: "#ffffff" };
const TY = {
  label: { size: 11, weight: 500, font: FM, color: C.slate, ls: 0.14, upper: true },
  caption: { size: 12.5, color: C.steel },
  value: { size: 28, weight: 500, font: FD, ls: -0.02 },
  big: { size: 44, weight: 500, font: FD, ls: -0.03 },
  count: { size: 32, weight: 500, font: FD, ls: -0.02 },
};
const ICON = {
  overview: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
  disputes: "M3 18h12v-2H3v2zM3 6v2h18V6H3zm0 7h18v-2H3v2z",
  savings: "M14 6V4h-4v2h4zM4 8v11h16V8H4zm16-2c1.11 0 2 .89 2 2v11c0 1.11-.89 2-2 2H4c-1.11 0-2-.89-2-2l.01-11c0-1.11.88-2 1.99-2h4V4c0-1.11.89-2 2-2h4c1.11 0 2 .89 2 2v2h4z",
  documents: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z",
  contact: "M12 6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2m0 10c2.7 0 5.8 1.29 6 2H6c.23-.72 3.31-2 6-2m0-12C9.79 4 8 5.79 8 8s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 10c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  search: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  person: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
};
const MARK = "M4.89258 23.918H0V20.3848H4.89258V23.918ZM27.4521 23.918H13.8623L11.8145 20.3848H27.4521V23.918ZM4.89258 18.8223H0V15.2891H4.89258V18.8223ZM13.8623 15.4658V15.2891H18.7539V18.8223H10.9092L8.86133 15.2891H13.7598L13.8623 15.4658ZM12.8525 13.7256H7.95508L5.90723 10.1924H10.8037L12.8525 13.7256ZM18.7539 13.7256H13.8623V10.1924H18.7539V13.7256ZM9.89746 8.62988H5.00098L4.89258 8.44238V8.62988H0V5.08203H7.83984L9.89746 8.62988ZM18.7539 8.62988H13.8623V5.08203H18.7539V8.62988ZM6.93359 3.51953H0V0H4.89258L6.93359 3.51953ZM18.7539 3.51953H13.8623V0H18.7539V3.51953Z";
function icon(c, d, x, y, size, color, box = 24) { c.save(); c.translate(x, y); c.scale(size / box, size / box); c.fillStyle = color; c.fill(new Path2D(d)); c.restore(); }
function cardBg(c, w, h, r = 14, fill = D.paper) { rr(c, 0.5, 0.5, w - 1, h - 1, r, fill); c.strokeStyle = D.frost; c.lineWidth = 1; c.stroke(); }
const months = Array.from({ length: 6 }, (_, i) => { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth() - 5 + i, 1); return d.toLocaleString("en-US", { month: "short", year: "numeric" }); });

const dash = new T.Group(); hs.add(dash);
const P = (x, y) => new T.Vector3(x * PX - DW / 2, DH / 2 - y * PX, 0);
const unlit = f => { f.material.toneMapped = false; return f; };
function dcard(x, y, w, h, color, z, d, draw, r = 0.07) {
  const g = new T.Group();
  g.add(mesh(slabGeo(w * PX, h * PX, d, r), mat(color, { emissive: color, emissiveIntensity: 0.35 })));
  if (draw) { const f = unlit(face(w, h, draw)); f.position.z = d / 2 + 0.0015; g.add(f); }
  const c = P(x + w / 2, y + h / 2); g.position.set(c.x, c.y, z); g.userData.home = g.position.clone();
  g.userData.half = [(w * PX) / 2, (h * PX) / 2]; g.userData.d = d;
  dash.add(g); return g;
}
/* the window: daylight body, white header with its hairline, search, profile */
const dBase = dcard(0, 0, 1387, 943, 0xf9f9f8, 0, 0.06, (c, w, h) => {
  c.save(); c.beginPath(); c.roundRect(0.5, 0.5, w - 1, h - 1, 20); c.clip();
  c.fillStyle = D.daylight; c.fillRect(0, 0, w, h);
  c.fillStyle = D.paper; c.fillRect(211, 1, w - 212, 74); c.fillStyle = D.frost; c.fillRect(211, 75, w - 212, 1);
  c.restore(); c.beginPath(); c.roundRect(0.5, 0.5, w - 1, h - 1, 20); c.strokeStyle = D.frost; c.stroke();
  /* positions measured off the live DashboardDemo (design px, window-relative) */
  txt(c, "Your company", 243, 32.9, { size: 19, weight: 500, font: FD });
  txt(c, "Active Account Overview", 243, 58.3, { size: 12.5, color: C.slate });
  rr(c, 921.1, 19, 299, 37, 18.5, D.daylight); c.strokeStyle = D.frost; c.stroke();
  icon(c, ICON.search, 937.6, 29, 17, C.steel);
  txt(c, "Search ", 964.6, 42.5, { size: 14, color: C.steel }); c.font = `400 14px ${FB}`;
  txt(c, "an address", 964.6 + c.measureText("Search ").width, 42.5, { size: 14, color: C.slate });
  c.beginPath(); c.arc(1254.6, 37.5, 18, 0, Math.PI * 2); c.fillStyle = D.haze; c.fill();
  icon(c, ICON.person, 1243.6, 26.5, 22, C.signal);
  txt(c, "My profile", 1284.6, 43, { size: 15, weight: 500 });
}, 0.1);
/* the onyx sidebar */
const dSide = dcard(1, 1, 210, 941, 0x0f151b, 0.032, 0.012, (c, w, h) => { // inside the window's 1px border, as live
  c.beginPath(); c.roundRect(0, 0, w, h, [19, 0, 0, 19]); c.fillStyle = D.onyx; c.fill();
  rr(c, 20, 23.9, 36, 36, 10, C.signal);
  icon(c, MARK, 20 + (36 - 20.66) / 2, 32.9, 18, D.paper, 23.918);
  txt(c, "Nordic Logic", 68, 38, { size: 15, weight: 500, color: D.paper });
  txt(c, "Freight Audit Portal", 68, 59.4, { size: 12, color: D.onyxText });
  txt(c, "Navigation", 20, 101.9, { size: 11, font: FM, color: D.onyxText, ls: 0.14, upper: true });
  [["Overview", ICON.overview], ["Disputes", ICON.disputes], ["Savings", ICON.savings], ["Documents", ICON.documents], ["Contact", ICON.contact]].forEach(([n, d], i) => {
    const y = 115.8 + i * 44, col = i === 0 ? D.paper : "rgba(255,255,255,0.72)";
    if (i === 0) rr(c, 12, y, 186, 40, 10, D.onyxLift);
    icon(c, d, 24, y + 11.45, 17, col); txt(c, n, 53, y + 20.5, { size: 14.5, color: col });
  });
  txt(c, "Powered by Nordic Logic", 105, 915.5, { size: 12, color: D.onyxText, align: "center" });
}, [19 * PX, 0, 0, 19 * PX]);
/* KPI row: 4 × 266.25 × 117 from x 242, y 106 */
const KW = 265.7;
const KPI = [["Recovered this month", usd(6284.9), "Current billing period"], ["Recovered this week", usd(1586.2), "Last 7 days"], ["Open disputes", "47", "Pending or appealed"], ["Last audit", "Today", "As invoices arrive"]];
const dKpis = KPI.map(([a, b, cpt], k) => dcard(243 + k * 281.75, 107, KW, 117, 0xffffff, 0.03, 0.03, (c, w, h) => {
  cardBg(c, w, h); txt(c, a, 21, 34, TY.label); txt(c, b, 21, 75.9, TY.value); txt(c, cpt, 21, 105.4, TY.caption);
}));
/* row 2: "Recovered to date" (its slot; the card itself flies) and "Disputes this month" */
const TW = 567.3, DWD = 527.7;
const dSlot = dcard(243, 240, TW, 252.2, 0xecebe8, 0.0322, 0.001, (c, w, h) => rr(c, 0, 0, w, h, 14, "#eceae6")); // a shallow well on the window face
const dDisp = dcard(826.3, 240, DWD, 252.2, 0xffffff, 0.03, 0.03, (c, w, h) => {
  cardBg(c, w, h); txt(c, "Disputes this month", 25, 34, TY.label);
  [["Filed", "186"], ["Resolved", "139"], ["Open", "47"]].forEach(([l, v], k) => { const x = [25, 188.2, 351.5][k]; txt(c, v, x, 91.4, TY.count); txt(c, l, x, 117.4, TY.caption); });
  const inner = 477.7, res = (inner - 4) * 139 / 186;
  rr(c, 25, 185.7, res, 14, 7, C.signal);
  rr(c, 25 + res + 4, 185.7, inner - res - 4, 14, 7, D.haze); c.strokeStyle = "rgba(27,77,255,0.25)"; c.stroke();
  rr(c, 25, 216.4, 10, 10, 3, C.signal); txt(c, "Resolved", 42, 225.6, { size: 12, color: C.slate });
  rr(c, 110.2, 216.4, 10, 10, 3, D.haze); c.strokeStyle = "rgba(27,77,255,0.25)"; c.stroke(); txt(c, "Open", 127.2, 225.6, { size: 12, color: C.slate });
});
/* the 6-month chart: axis, gridlines, labels; its bars are drawn flat on the face AND raised in 3D */
const BAR_MAX = 7500, BAR_H = 236;
const BARS_H = 347.9;
let barsFlat = false; // the flat bars are printed on the face only once the raised ones have settled into them
const drawChart = (c, w, h) => {
  cardBg(c, w, h); txt(c, "6-month recovery trend", 25, 38, TY.label);
  ["$7.5k", "$5k", "$2.5k", "$0"].forEach((t, i) => txt(c, t, 69, 73.4 + i * 72.7, { size: 11, color: C.steel, align: "right" }));
  c.fillStyle = D.frost; for (let j = 0; j < 4; j++) c.fillRect(81, 60.9 + j * 78.67, 1005, 1);
  MONTHLY.forEach((m, i) => {
    const x = 105 + i * 168.8, bh = (m / BAR_MAX) * BAR_H;
    if (barsFlat) { c.beginPath(); c.roundRect(x, 296.9 - bh, 112.8, bh, [8, 8, 3, 3]); c.fillStyle = D.haze; c.fill(); }
    txt(c, months[i], x + 56.4, 318.9, { size: 12, color: C.slate, align: "center" });
  });
};
const dBars = dcard(243, 506, 1111, BARS_H, 0xffffff, 0.03, 0.03, drawChart);
function setBarsFlat(v) { if (v !== barsFlat) { barsFlat = v; dBars.children[1].userData.redraw(drawChart); } }
// not tone-mapped: ACES greys the haze; lit lightly, so the front reads as the haze printed on the face and the sides shade
const BAR_MAT = mat(new T.Color(0xedf2fa).convertSRGBToLinear().multiplyScalar(0.8), { toneMapped: false }); // the front comes out at the haze
function barGeo(b, hpx) {
  const q = Math.max(1, Math.round(hpx)); // whole design px, so a growing bar is rebuilt at most once a px
  if (q === b.userData.q) return; b.userData.q = q;
  b.geometry.dispose(); b.geometry = slabGeo(112.8 * PX, q * PX, 0.07, [8 * PX, 8 * PX, 3 * PX, 3 * PX]);
}
const bars = MONTHLY.map((m, k) => {
  const h = (m / BAR_MAX) * BAR_H * PX, b = mesh(slabGeo(112.8 * PX, PX, 0.07, 0), BAR_MAT.clone());
  b.userData.h = h; b.userData.x = (105 + 56.4 + 168.8 * k - 1111 / 2) * PX; b.userData.base = (BARS_H / 2 - 296.9) * PX; dBars.add(b); return b;
});
const SLOT_LOCAL = dSlot.userData.home.clone().setZ(0.045);

/* ── the phone's portal (Liam, 2026-10-04) ─────────────────────────────
   The phone ends inside the product, as desktop does: the dashboard at phone
   width — the onyx bar with the mark, "Recovered to date" (where the counter
   docks), this month and this week, and this month's disputes. Every figure is
   the live dashboard's own. 358 × 408 design px, sketched and approved first. */
const PW = 358, PH = 408;
const portal = new T.Group(); hs.add(portal); portal.visible = cut === "mob";
const PP = (x, y) => new T.Vector3(x * PX - (PW * PX) / 2, (PH * PX) / 2 - y * PX, 0);
function pcard(x, y, w, h, z, d, color, draw, r = 0.07) {
  const g = new T.Group();
  g.add(mesh(slabGeo(w * PX, h * PX, d, r), mat(color, { emissive: color, emissiveIntensity: 0.35 })));
  const f = unlit(face(w, h, draw)); f.position.z = d / 2 + 0.0015; g.add(f);
  const c = PP(x + w / 2, y + h / 2); g.position.set(c.x, c.y, z); g.userData.home = g.position.clone();
  g.userData.half = [(w * PX) / 2, (h * PX) / 2]; g.userData.d = d;
  portal.add(g); return g;
}
const pBase = pcard(0, 0, PW, PH, 0, 0.04, 0xf9f9f8, (c, w, h) => {
  c.save(); c.beginPath(); c.roundRect(0.5, 0.5, w - 1, h - 1, 20); c.clip(); c.fillStyle = D.daylight; c.fillRect(0, 0, w, h);
  c.fillStyle = D.onyx; c.fillRect(0, 0, w, 53); c.restore();
  c.beginPath(); c.roundRect(0.5, 0.5, w - 1, h - 1, 20); c.strokeStyle = D.frost; c.lineWidth = 1; c.stroke();
  rr(c, 16, 12, 30, 30, 8, C.signal);
  icon(c, MARK, 16 + (30 - 17.3) / 2, 19.5, 15, D.paper, 23.918);
  txt(c, "Nordic Logic", 56, 26, { size: 15, weight: 500, color: D.paper });
  txt(c, "Freight Audit Portal", 56, 43, { size: 12, color: D.onyxText });
}, 0.1);
const pKpis = [["Recovered this month", usd(6284.9), "Current billing period"], ["Recovered this week", usd(1586.2), "Last 7 days"]].map(([a, b, d], k) =>
  pcard(14 + k * 169, 209, 161, 77, 0.035, 0.02, 0xffffff, (c, w, h) => {
    cardBg(c, w, h); txt(c, a, 13, 22, { ...TY.label, size: 9, ls: 0.1 }); txt(c, b, 13, 50, { ...TY.value, size: 20 }); txt(c, d, 13, 67, { size: 11, color: C.steel });
  }));
const pDisp = pcard(14, 294, 330, 101, 0.035, 0.02, 0xffffff, (c, w, h) => {
  cardBg(c, w, h); txt(c, "Disputes this month", 16, 24, { ...TY.label, size: 10.5 });
  [["186", "Filed"], ["139", "Resolved"], ["47", "Open"]].forEach(([v, l], k) => { const x = 16 + k * 104; txt(c, v, x, 55, { ...TY.count, size: 22 }); txt(c, l, x, 71, { size: 11.5, color: C.steel }); });
  const bw = w - 32, res = (bw - 3) * 139 / 186;
  rr(c, 16, 81, res, 8, 4, C.signal); rr(c, 16 + res + 3, 81, bw - res - 3, 8, 4, D.haze); c.strokeStyle = "rgba(27,77,255,0.25)"; c.stroke();
});
const PSLOT = PP(14 + 165, 66 + 67.5).setZ(0.05); // the counter's place: clear of the window face

/* ── "Recovered to date": the dashboard's own card, detached; it counts, then goes home ── */
// on a phone the counter is the portal's own phone-width card (Liam, 2026-10-04), so no shot ever crops it
const REC_W = cut === "mob" ? 330 : TW, REC_H = cut === "mob" ? 135 : 252.2;
const recCard = new T.Group(); hs.add(recCard);
recCard.add(doubleSided(mesh(roundedPanel(REC_W * PX, REC_H * PX, 0.05, 0.07, 0, 40), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35 }))));
let recShown = "";
const recFace = segPlane(unlit(face(REC_W, REC_H, c => drawRec(c, FROM))), 40); recFace.position.z = 0.0265; recCard.add(recFace);
const recU = paperU(0); paperize(recCard, recU);
function trendPts(w) {
  let run = 0; const pts = [[0, 98]].concat(MONTHLY.map(m => { run += m; return [0, 98 - (run / 36000) * 98]; }));
  return pts.map((p, i) => [(i / (pts.length - 1)) * w, p[1]]);
}
function drawRec(c, v, ink = C.ink, w = REC_W, h = REC_H) {
  if (cut === "mob") { // label, amount, caption, and the same trend as a spark line
    cardBg(c, w, h); txt(c, "Recovered to date", 16, 26, { ...TY.label, size: 10.5 });
    txt(c, usd(v), 16, 66, { ...TY.big, size: 34, color: ink }); txt(c, "Since your first audit", 16, 87, TY.caption);
    const x0 = 16, x1 = w - 16, y0 = 100, sh = 24; let run = 0;
    const pts = [[0, 1]].concat(MONTHLY.map(m => { run += m; return [0, 1 - run / 36000]; })).map((p, i, a) => [x0 + (i / (a.length - 1)) * (x1 - x0), y0 + p[1] * sh]);
    c.fillStyle = D.frost; c.fillRect(x0, y0 + sh, x1 - x0, 1);
    c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = (a[0] + b[0]) / 2; c.bezierCurveTo(m, a[1], m, b[1], b[0], b[1]); }
    c.strokeStyle = C.signal; c.lineWidth = 2.2; c.lineCap = "round"; c.stroke();
    return;
  }
  cardBg(c, w, h); txt(c, "Recovered to date", 21, 34, TY.label);
  txt(c, usd(v), 21, 89.4, { ...TY.big, color: ink }); txt(c, "Since your first audit", 21, 121.4, TY.caption);
  ["$36k", "$24k", "$12k", "$0"].forEach((t, i) => txt(c, t, 61, 149.2 + i * 26.97, { size: 10.5, color: C.steel, align: "right" }));
  const X0 = 69, Y0 = 137.7, SWD = 477.3;
  c.fillStyle = D.frost; for (let g = 0; g < 4; g++) c.fillRect(X0, Y0 + g * 32.6, SWD, 1);
  const pts = trendPts(SWD);
  c.beginPath(); c.moveTo(X0 + pts[0][0], Y0 + pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], cx = (a[0] + b[0]) / 2; c.bezierCurveTo(X0 + cx, Y0 + a[1], X0 + cx, Y0 + b[1], X0 + b[0], Y0 + b[1]); }
  c.strokeStyle = C.signal; c.lineWidth = 2.5; c.lineCap = "round"; c.stroke();
}
/* Where "Recovered to date" waits for the amounts: beside the dispute cards on
   desktop, above them on a phone so the tall frame holds both. */
const REC_NEAR_AT = { desk: new T.Vector3(-0.85, 0.55, 2.2), mob: new T.Vector3(-1.27, 2.15, 2.2) }; // phone: above the stack, as before
let REC_NEAR = REC_NEAR_AT.desk.clone();

/* MONEY (2026-10-03): one beat per amount, one chip in the air at a time —
   chip leaves its card → hits the amount → the card pulses once → the amount
   counts (blue while it counts) → still; the next chip leaves only after that.
   The camera holds still for the whole moment (HOLD). */
const TOK = [[7.65, 8.1], [8.3, 8.75], [8.95, 9.4]]; // leave, land
/* HOLD starts inside the counter's pop, after the invoice has fully faded, and
   ends before the dashboard joins the framing (9.6) — a faint invoice or the
   huge far-off dashboard in it would widen or drag the held frame */
const COUNT = 0.22, HOLD = cut === "mob" ? [7.95, 9.55] : [7.5, 9.55]; // phone: after its stack shot (7.6), or the held frame takes the cards in too and shrinks them
const mixHex = (a, b, k) => "#" + [0, 2, 4].map(i => Math.round(lerp(parseInt(a.substr(1 + i, 2), 16), parseInt(b.substr(1 + i, 2), 16), k)).toString(16).padStart(2, "0")).join("");
/* where a chip lands: centred on the last digits of the amount (measured, design px) */
let VALUE_AT = null;
function valueLocal() {
  if (!VALUE_AT) {
    const size = cut === "mob" ? 34 : TY.big.size, x = cut === "mob" ? 16 : 21, mid = cut === "mob" ? 54 : 74;
    const c = document.createElement("canvas").getContext("2d"); c.font = `${TY.big.weight} ${size}px ${FD}`;
    if ("letterSpacing" in c) c.letterSpacing = `${TY.big.ls * size}px`;
    const right = x + c.measureText(usd(FROM)).width;
    VALUE_AT = new T.Vector3((right - (cut === "mob" ? 52 : 70) - REC_W / 2) * PX, (REC_H / 2 - mid) * PX, 0.05);
  }
  return VALUE_AT;
}

/* ── poses and camera ── */
const INV_POSE = { p: new T.Vector3(-1.55, 0.35, 1.2), r: new T.Euler(-0.55, 0.38, -0.1) };
const INV_FROM = { p: new T.Vector3(-3.4, 2.2, -9), r: new T.Euler(0.6, -0.9, 0.5) };
const DASH_FROM = new T.Euler(-0.32, 0.36, 0.03);
const vfov = () => 2 * Math.tan(T.MathUtils.degToRad(cam.fov / 2));
function finalKey(cutName) {
  if (cutName === "desk") {
    if (finalDesk) return finalDesk; // set from the live dashboard's measured box, so the last frame lands on it exactly
    const d = Math.max(DH / (0.9 * vfov()), DW / (0.92 * vfov() * cam.aspect)); return [[0, 0, d], [0, 0, 0]];
  }
  const s = SLOT_LOCAL, d = (REC_W * PX) / (0.84 * vfov() * cam.aspect);
  return [[s.x, s.y, s.z + d], [s.x, s.y, s.z]];
}
let t = 0, finalDesk = null;
const qa = new T.Quaternion(), qb = new T.Quaternion(), tmpV = new T.Vector3(), tmpQ = new T.Quaternion();
const qOf = e => new T.Quaternion().setFromEuler(e);
const STACK_Q = qOf(STACK_ROT);
let recNearQ = new T.Quaternion();
/* ── camera: one track, always on the subject ──────────────────────────
   The camera looks at whatever carries the story at that moment: the invoice
   as it arrives, the line the wave is lifting, the three dispute cards, then
   "Recovered to date" as the amounts land and as it goes home. The raw path is
   sampled once over the whole 13s and Gaussian-smoothed, so it can never slide
   off and snap back; the last 0.8s eases onto the exact final frame. */
// the phone smooths a little tighter: its shots are close, and at 0.3s the stack shot already leaned halfway to the counter above it (cards framed small)
const TRACK_DT = 0.025, SIGMA = cut === "mob" ? 0.22 : 0.3;
const DIST = {
  desk: [[0, 13], [2.4, 8.9], [5.0, 8.9], [7.0, 8.9], [9.0, 9.1], [10.8, 10.8], [13, null]],
  mob: [[0, 11], [2.4, 5.6], [5.0, 6.9], [7.2, 7.3], [9.0, 7.6], [13, null]],
};
const DIRS = {
  desk: [[0, [0.05, 0.34, 1]], [5.5, [0.16, 0.22, 1]], [9.0, [0.1, 0.12, 1]], [12.2, [0, 0, 1]], [13, [0, 0, 1]]],
  mob: [[0, [0.05, 0.34, 1]], [5.5, [0.12, 0.22, 1]], [9.0, [0.06, 0.12, 1]], [11.8, [0, 0, 1]], [13, [0, 0, 1]]],
};
function keyed(keys, t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1]; return [a[1], b[1], eio(clamp((t - a[0]) / (b[0] - a[0])))];
}
const avg = vs => vs.reduce((a, v) => a.add(v), new T.Vector3()).multiplyScalar(1 / vs.length);
function dirAt(t) { const [a, b, u] = keyed(DIRS[cut], t); return new T.Vector3(...a).lerp(new T.Vector3(...b), u).normalize(); }
function distAt(t, dEnd) { const [a, b, u] = keyed(DIST[cut], t); return lerp(a, b ?? dEnd, u); }
function rawFocus(t) {
  const wi = clamp((t - 2.3) / 0.5, 0, 3), i0 = Math.floor(wi), i1 = Math.min(3, i0 + 1);
  const wave = strips[i0].g.position.clone().lerp(strips[i1].g.position, eio(wi - i0));
  const cards = avg(flagged.map(s => s.g.position.clone())).add(new T.Vector3(0, -0.2, 0));
  // desktop keeps the whole invoice centred; the phone frame is narrow enough to ride the wave
  const F = cut === "mob" ? invoice.position.clone().lerp(wave, eio(seg(t, 2.2, 3.0))) : invoice.position.clone();
  F.lerp(cards, eio(seg(t, 4.9, 6.0)));
  if (cut === "mob") {
    F.lerp(cards.clone().lerp(recCard.position, 0.5), eio(seg(t, 6.6, 7.5))); // both in frame while the amounts rise
    F.lerp(recCard.position, eio(seg(t, 8.9, 9.7)));
  } else F.lerp(recCard.position, eio(seg(t, 6.9, 8.1))); // follows the cards' amounts into the counter as it appears
  if (cut === "desk") F.lerp(new T.Vector3(0, 0, 0), eio(seg(t, 9.8, 12.3)));
  return F;
}
let track = null, building = false, trackDirty = true;
function registerPaper() {
  invoice.traverse(n => n.isMesh && paperOf.set(n, sheetU));
  strips.forEach(st => st.g.traverse(n => n.isMesh && paperOf.set(n, st.U)));
  recCard.traverse(n => n.isMesh && paperOf.set(n, recU));
}
/* ── AUTO-FRAMING (2026-10-03) ───────────────────────────────────────────
   The camera no longer follows a single focus point. For every sampled moment
   it measures everything visible (invoice, lines, chips, counter, dashboard)
   and places itself — along the art-directed direction — just far enough for
   ALL of it to fit inside the story box: the part of the canvas below the
   hero's buttons and inside the first screen, with margins. Nothing can then
   rise over the buttons or leave the screen. The path is smoothed as before,
   and the last 0.8s still eases onto the exact live-dashboard frame. */
let cw = 1, ch = 1, story = null;           // canvas and story box, CSS px
const FIT_MARGIN = cut === "mob" ? 1.04 : 1.12; // room for the push-ins in camAccents; the phone shots fill the width
const tmpBox = new T.Box3(), objBox = new T.Box3(), corner = new T.Vector3();
function shown(o) {
  let v = false;
  o.traverse(n => { if (!v && n.isMesh && n.visible && (!n.material.transparent || n.material.opacity > 0.02)) v = true; });
  return v;
}
/* What is on screen: the 8 corners of every visible mesh, in its own
   orientation (a tilted card's world-aligned box is far bigger than the card). */
function contentPoints(tt) {
  if (cut === "mob") return shotPoints(tt);
  const subjects = [invoice, ...strips.map(s => s.g), ...flagged.map(s => s.chip), recCard];
  if (tt > 9.6) subjects.push(dash);
  return meshPoints(subjects, tt);
}
/* ── PHONE SHOTS (Liam, 2026-10-04) ──────────────────────────────────────
   On a phone the details have to read, so the phone camera no longer fits
   everything in: it frames one subject at a time across the full-bleed canvas
   and moves between them on the one smoothed track — the invoice whole, its
   lines as they peel, the three dispute cards, then the left of "Recovered to
   date" (label, amount, caption) as the amounts land, as it goes home, and as
   it holds. Whatever is not the subject may run off the canvas; its top and
   bottom edges fade (HeroFilm). Regions are in design px of their object. */
function rectPts(o, x0, y0, x1, y1, w, h, U) {
  o.updateMatrixWorld(true); const out = [];
  for (const px of [x0, (x0 + x1) / 2, x1]) for (const py of [y0, (y0 + y1) / 2, y1]) {
    const x = (px - w / 2) * PX, y = (h / 2 - py) * PX; let z = 0;
    if (U) { const c = U.axis.value ? y : x, dp = Math.max(0, c - U.peelX.value); z = U.bow.value * c * c + U.peel.value * dp * dp; }
    out.push(new T.Vector3(x, y, z).applyMatrix4(o.matrixWorld));
  }
  return out;
}
function shotPoints(tt) {
  if (tt < 2.3) return rectPts(invoice, 0, 0, 420, 420, 420, 594, sheetU); // header and lines; the total comes in with the peel
  if (tt < 5.6) return rectPts(invoice, 0, 140, 420, 540, 420, 594, sheetU).concat(meshPoints(strips.map(s => s.g), tt));
  // where the three cards will stand, not where they are in flight: they fly into a frame that holds still
  if (tt < 7.6) return [0, 1, 2].flatMap(k => [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy]) =>
    new T.Vector3(sx * (SW / 2) * PX, sy > 0 ? TOP : TOP - CH * PX, 0).applyQuaternion(STACK_Q).add(stackPos(k))));
  if (tt < 10.1) return rectPts(recCard, 0, 0, REC_W, REC_H, REC_W, REC_H, recU); // then up with the first chip, onto the amount
  return rectPts(portal, 0, 0, PW, PH, PW, PH); // and back for the portal as it assembles round the counter
}
function meshPoints(subjects, tt) {
  const pts = [];
  /* the dashboard joins the framing over a second, grown out from the counter
     (added at once, it made the camera jump back right after the last amount) */
  const dashIn = eio(seg(tt, 9.65, 10.65)), anchor = recCard.position;
  for (const o of subjects) {
    if (!o.visible) continue;
    o.updateMatrixWorld(true);
    o.traverse(n => {
      if (!n.isMesh || !n.visible || (n.material.transparent && n.material.opacity <= 0.02)) return;
      for (let q = n.parent; q; q = q.parent) if (!q.visible) return;
      const g = n.geometry; if (!g.boundingBox) g.computeBoundingBox();
      const b = g.boundingBox, U = paperOf.get(n);
      // the paper bend happens on the GPU, so it is added here: corners, plus the middle of each long edge
      const xs = [b.min.x, (b.min.x + b.max.x) / 2, b.max.x], ys = [b.min.y, (b.min.y + b.max.y) / 2, b.max.y], zs = [b.min.z, b.max.z];
      for (const x of xs) for (const y of ys) for (const z of zs) {
        let zz = z;
        if (U) { const c = U.axis.value ? y : x, dp = Math.max(0, c - U.peelX.value); zz += U.bow.value * c * c + U.peel.value * dp * dp; }
        const q = new T.Vector3(x, y, zz).applyMatrix4(n.matrixWorld);
        pts.push(o === dash ? q.sub(anchor).multiplyScalar(dashIn).add(anchor) : q);
      }
    });
  }
  return pts.length ? pts : null;
}
/* which paper uniforms bend which mesh (filled once the scene is built) */
const paperOf = new Map();
function storyRect() { return story || { x: 0, y: 0, w: cw, h: ch }; }
/* how far back along `dir`, looking at `at`, the camera must be for the whole box to sit in the story box */
function needDist(pts, at, dir) {
  const r = storyRect(), half = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
  const tanV = half * (r.h / ch), tanH = half * cam.aspect * (r.w / cw);
  const fwd = dir.clone().negate(), right = new T.Vector3().crossVectors(fwd, new T.Vector3(0, 1, 0)).normalize(), up = new T.Vector3().crossVectors(right, fwd);
  let d = 0;
  for (const p of pts) {
    corner.copy(p).sub(at);
    const x = corner.dot(right), y = corner.dot(up), z = corner.dot(dir);
    d = Math.max(d, Math.abs(x) / tanH + z, Math.abs(y) / tanV + z);
  }
  return d * FIT_MARGIN;
}
function fitCamera(pts, dir) {
  // aim at the middle of what is on screen, as seen from this direction
  const fwd = dir.clone().negate(), right = new T.Vector3().crossVectors(fwd, new T.Vector3(0, 1, 0)).normalize(), up = new T.Vector3().crossVectors(right, fwd);
  const ctr = pts.reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / pts.length);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { corner.copy(p).sub(ctr); const x = corner.dot(right), y = corner.dot(up); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const c = ctr.clone().addScaledVector(right, (x0 + x1) / 2).addScaledVector(up, (y0 + y1) / 2);
  let p = c.clone().addScaledVector(dir, needDist(pts, c, dir));
  /* that centre ignores perspective (near things look bigger), which put a tall
     phone frame ~70px off-centre: re-centre on the real projection, twice */
  fitCam.fov = cam.fov; fitCam.aspect = cam.aspect; fitCam.updateProjectionMatrix();
  for (let k = 0; k < 2; k++) {
    fitCam.position.copy(p); fitCam.lookAt(c); fitCam.updateMatrixWorld(true);
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const q of pts) { corner.copy(q).project(fitCam); a0 = Math.min(a0, corner.x); a1 = Math.max(a1, corner.x); b0 = Math.min(b0, corner.y); b1 = Math.max(b1, corner.y); }
    const hh = Math.tan(T.MathUtils.degToRad(cam.fov / 2)) * p.distanceTo(c), hw = hh * cam.aspect;
    const cr = new T.Vector3().setFromMatrixColumn(fitCam.matrixWorld, 0), cu = new T.Vector3().setFromMatrixColumn(fitCam.matrixWorld, 1);
    c.addScaledVector(cr, ((a0 + a1) / 2) * hw).addScaledVector(cu, ((b0 + b1) / 2) * hh);
    p = c.clone().addScaledVector(dir, needDist(pts, c, dir));
  }
  return { p, l: c, box: pts };
}
const fitCam = new T.PerspectiveCamera();
function buildTrack() {
  building = true;
  if (!paperOf.size) registerPaper();
  const n = Math.round(DUR / TRACK_DT) + 1, fk = finalKey(cut), P = [], L = [], B = [];
  let prev = null;
  for (let i = 0; i < n; i++) {
    const tt = i * TRACK_DT; heroPose(tt);
    const box = contentPoints(tt);
    const f = box ? fitCamera(box, dirAt(tt)) : prev;
    P.push(f.p.clone()); L.push(f.l.clone()); B.push(box || prev?.box || null); prev = f;
  }
  /* HOLD: one frame for the whole money moment — fitted to everything that
     moves in it (cards, counter, every chip's flight), so nothing makes it breathe */
  const held = [], hp = [];
  for (let i = 0; i < n; i++) { const tt = i * TRACK_DT; if (tt >= HOLD[0] && tt <= HOLD[1]) { held.push(i); if (held.length % 3 === 1 && B[i]) hp.push(...B[i]); } }
  if (hp.length) {
    const f = fitCamera(hp, dirAt((HOLD[0] + HOLD[1]) / 2));
    held.forEach(i => { P[i] = f.p.clone(); L[i] = f.l.clone(); B[i] = hp; });
    // into and out of the hold over half a second each side, not at a hard edge (a jolt at 9.57s on the phone)
    for (let i = 0; i < n; i++) {
      const tt = i * TRACK_DT, out = tt < HOLD[0] ? HOLD[0] - tt : tt - HOLD[1];
      if (out > 0 && out < 0.5) { const w = 1 - eio(out / 0.5); P[i].lerp(f.p, w); L[i].lerp(f.l, w); }
    }
    // until the dashboard has grown in, the frame keeps at least the held one: no push-in, then back out
    if (cut === "desk") for (let i = 0; i < n; i++) {
      const tt = i * TRACK_DT;
      if (tt > HOLD[1] && tt < 10.7 && B[i]) { B[i] = B[i].concat(hp); const g = fitCamera(B[i], dirAt(tt)); P[i] = g.p.clone(); L[i] = g.l.clone(); }
    }
  }
  const r = Math.ceil(3 * SIGMA / TRACK_DT);
  const smooth = arr => arr.map((_, i) => {
    const acc = new T.Vector3(); let ws = 0;
    for (let k = -r; k <= r; k++) { const w = Math.exp(-0.5 * ((k * TRACK_DT) / SIGMA) ** 2); acc.addScaledVector(arr[clamp(i + k, 0, n - 1)], w); ws += w; }
    return acc.multiplyScalar(1 / ws);
  });
  /* Smoothing lags behind fast moves (the invoice flying in), so every smoothed
     frame is re-measured from where it actually looks, and pulled back wherever
     anything would leave the story box; the distances are then eased and the
     larger of eased and needed kept, so the fix never shows as a jolt. */
  const Ps = smooth(P), Ls = smooth(L);
  /* the phone measures what its shot needs as if aimed at it: during a pan
     between two close shots the aim is still between them, and fitting the new
     subject from there asked for ~2x the distance — which the envelope below
     then pulled back for over a second (the cards were framed small). */
  const need = Ps.map((p, i) => {
    if (!B[i]) return 0;
    const dir = p.clone().sub(Ls[i]).normalize();
    if (cut === "mob") { const f = fitCamera(B[i], dir); return f.p.distanceTo(f.l); }
    return needDist(B[i], Ls[i], dir);
  });
  /* MOTION PASS (2026-10-04): what the frame needs can jump (something appears,
     a shot changes), and taking it as-is snapped the camera back in a frame —
     the jolts measured at 7.32s (desktop) and 7.45s (phone). The camera now
     follows a smooth upper envelope of it: it starts making room up to ~1s
     before it is needed and eases into it — a parabola, so its speed runs
     smoothly into the frame it was making room for (a straight ramp ended in a
     kink: a 4.7% zoom snap at 10.12s on the phone). */
  const K = 2.0 * TRACK_DT * TRACK_DT, RW = Math.round(1.5 / TRACK_DT);
  const env = need.map((_, i) => { let m = 0; for (let j = Math.max(0, i - RW); j <= Math.min(n - 1, i + RW); j++) m = Math.max(m, need[j] - K * (i - j) * (i - j)); return m; });
  const dist = Ps.map((p, i) => Math.max(p.distanceTo(Ls[i]), env[i]));
  const R = Math.ceil(2 * 0.15 / TRACK_DT);
  for (let i = 0; i < n; i++) {
    let acc = 0, ws = 0;
    for (let k = -R; k <= R; k++) { const w = Math.exp(-0.5 * ((k * TRACK_DT) / 0.15) ** 2); acc += dist[clamp(i + k, 0, n - 1)] * w; ws += w; }
    const d = Math.max(acc / ws, need[i]), dir = Ps[i].clone().sub(Ls[i]).normalize();
    Ps[i].copy(Ls[i]).addScaledVector(dir, d);
  }
  track = { P: Ps, L: Ls, n, fk, dbg: { raw: P.map((p, i) => p.distanceTo(L[i])), need, env, final: Ps.map((p, i) => p.distanceTo(Ls[i])), lookShift: Ls.map((l, i) => l.distanceTo(L[i])) } };
  building = false; trackDirty = false; recShown = "";
}
function cameraAt(t) {
  const x = clamp(t / TRACK_DT, 0, track.n - 1), i = Math.floor(x), j = Math.min(track.n - 1, i + 1), u = x - i;
  const p = track.P[i].clone().lerp(track.P[j], u), l = track.L[i].clone().lerp(track.L[j], u);
  const e = cut === "desk" ? eio(seg(t, 10.6, 13)) : 0; // the phone's last shot is its own final frame
  p.lerp(new T.Vector3(...track.fk[0]), e); l.lerp(new T.Vector3(...track.fk[1]), e);
  return { p, l };
}
function aimRec() {
  REC_NEAR.copy(REC_NEAR_AT[cut]);
  const o = new T.Object3D(); o.position.copy(REC_NEAR);
  o.lookAt(REC_NEAR.clone().addScaledVector(dirAt(8.8), distAt(8.8, 8)));
  recNearQ = o.quaternion.clone();
}

/* ── MOTION v2: bold paper, same flow ───────────────────────────────────
   arrival  the invoice drifts in curled and flattens with a springy settle
   peel     each line peels off like tape, flags blue at the top of its arc,
            then springs into its layer with a flutter      (boldest)
   dispute  flagged lines bow as they slide out and land with an overshoot
   money    chips dip, snap off, flip like coins along their arc and punch
            into the counter, which squashes and ticks       (second boldest)
   build    the dashboard is dealt in with springy tilts, then goes still and
            settles flat — the last second is exact and calm */
const PEEL0 = 2.0, PEEL_STEP = 0.5, PEEL_LEN = 0.75;
const peelAt = i => PEEL0 + i * PEEL_STEP;
const FLAG_T = FLAGGED_AT.map(i => peelAt(i) + 0.55);   // the push-ins
function heroPose(t) {
  /* arrival: drifts in curled, flattens to a gentle resting curl */
  const arrive = eout(seg(t, 0, 2.2));
  invoice.position.lerpVectors(INV_FROM.p, INV_POSE.p, arrive);
  invoice.quaternion.copy(qa.copy(qOf(INV_FROM.r)).slerp(qOf(INV_POSE.r), arrive));
  invoice.rotateY(Math.sin(t * 0.5) * 0.04 * (1 - seg(t, 5.5, 8)));
  const sink = eio(seg(t, 6.4, 8.4));
  invoice.position.z -= sink * 1.8; invoice.position.y -= sink * 0.7;
  sheetU.bow.value = lerp(0.42, 0.045, eout(seg(t, 0.2, 2.1))) + 0.05 * wobble(t - 2.1, 9, 4);
  const gone = 1 - eio(seg(t, 6.4, 7.5)); // faded out before the counter appears, so no see-through ghost lingers behind it
  fade(sheet, gone); fade(sheetFace, gone);
  invoice.updateMatrixWorld(true);

  /* build: dealt in, springy tilts, then still */
  const come = eio(seg(t, 9.45, 11.05)), straight = eio(seg(t, 9.5, 12.3));
  dash.position.set(0, lerp(-0.7, 0, come), lerp(-6, 0, come)); dash.scale.setScalar(lerp(0.55, 1, come)); // starts small, so far back it still fits the frame the camera holds; full size well before it lands
  dash.quaternion.copy(qa.copy(qOf(DASH_FROM)).slerp(new T.Quaternion(), straight));
  const flat = cut === "desk" ? eio(seg(t, 11.9, 12.75)) : 0; // the phone hands over to nothing: its portal keeps its depth
  dash.visible = cut === "desk";
  const deal = (g, a, z = 0.55, dir = 1) => {
    const u = t - a, k = clamp(spring(u, 10, 6.5), 0, 1.15);
    g.position.copy(g.userData.home); g.position.z += (1 - eout(clamp(u / 0.55))) * z;
    g.rotation.x = (1 - k) * 0.55 * dir * (1 - flat); g.rotation.z = (1 - k) * 0.12 * dir * (1 - flat);
    // a tilted card reaches back by half its height × sin(tilt); keep it in front of the window face
    const [hw, hh] = g.userData.half || [0, 0], reach = hh * Math.abs(Math.sin(g.rotation.x)) + hw * Math.abs(Math.sin(g.rotation.z)) * 0.2;
    if (z > 0) g.position.z = Math.max(g.position.z, g.userData.home.z + reach + 0.004);
    fade(g, eout(clamp(u / 0.3)));
  };
  deal(dBase, 9.5, 0); dBase.rotation.set(0, 0, 0); deal(dSlot, 9.8, 0); dSlot.rotation.set(0, 0, 0);
  deal(dSide, 10.0, 0.6, -1);
  dKpis.forEach((g, k) => deal(g, 10.15 + k * 0.09, 0.6, k % 2 ? 1 : -1));
  deal(dDisp, 10.35, 0.6, 1); deal(dBars, 10.5, 0.6, -1);
  [dSide, ...dKpis, dDisp, dBars].forEach(g => {
    const sz = lerp(1, 0.05, flat), [body, front] = g.children;
    g.position.z = lerp(g.position.z, 0.0345, flat);           // lands 2mm-equivalent clear of the window face
    body.scale.z = sz; if (front) front.position.z = (g.userData.d / 2) * sz + 0.0015;
  });
  bars.forEach((b, k) => {
    const u = t - (10.95 + k * 0.08), g = clamp(spring(u, 11, 6), 0, 1.12);
    barGeo(b, (g * b.userData.h) / PX); b.position.set(b.userData.x, b.userData.base + (b.userData.q * PX) / 2, 0.05);
    b.scale.z = lerp(1, 0.02, flat); fade(b, (1 - seg(t, 12.45, 12.75)) * (u < 0 ? 0 : 1));
  });
  if (!building) setBarsFlat(t >= 12.45);
  /* the phone's portal is dealt in around the waiting counter, in the counter's
     own place: the counter does not travel, the product assembles round it */
  if (cut === "mob") {
    portal.position.copy(REC_NEAR).sub(PSLOT); portal.quaternion.identity();
    deal(pBase, 9.95, 0); pBase.rotation.set(0, 0, 0);
    pKpis.forEach((g, k) => deal(g, 10.15 + k * 0.09, 0.45, k % 2 ? 1 : -1));
    deal(pDisp, 10.35, 0.45, 1);
  }
  dash.updateMatrixWorld(true); portal.updateMatrixWorld(true);
  const slotQ = cut === "mob" ? portal.quaternion.clone() : dash.quaternion.clone();
  const slotW = cut === "mob" ? portal.localToWorld(PSLOT.clone()) : dash.localToWorld(SLOT_LOCAL.clone().setZ(lerp(0.045, 0.0378, flat))); // stays clear of the slot's face

  /* the counter: pops in with a flip, squashes as each chip lands, flexes home, lands with a spring */
  const A0 = cut === "desk" ? 7.35 : 7.3; // phone: as the camera pans up to it, not while it would show half-cut above the cards
  const pop = clamp(spring(t - A0, 9, 6), 0, 1.2), appear = eout(seg(t, A0, A0 + 0.3));
  let landed = 0;
  flagged.forEach(s => { landed += s.L.back * eio(seg(t, TOK[s.order][1], TOK[s.order][1] + COUNT)); });
  const tint = TOK.reduce((a, [, l]) => Math.max(a, seg(t, l - 0.02, l) * (1 - seg(t, l + COUNT, l + COUNT + 0.25))), 0);
  const value = Math.round((FROM + landed) * 100) / 100, ink = mixHex(C.ink, C.signal, tint), shown = usd(value) + ink;
  if (shown !== recShown && !building) { recShown = shown; recFace.userData.redraw(c => drawRec(c, value, ink)); }
  /* home in one move (2026-10-03): it starts visibly as the blue fades, aims
     at where the slot will be once the dashboard is in (so it never drifts
     back towards a slot still flying in), and only takes the moving slot for
     the last stretch, landing exactly. Critically damped: quick off the mark,
     no overshoot, still at the end for the settle. */
  const homeK = seg(t, 9.75, 10.95), home = (1 - Math.exp(-6 * homeK) * (1 + 6 * homeK)) / (1 - 7 * Math.exp(-6));
  const slotAim = cut === "mob" ? slotW : SLOT_LOCAL.clone().setZ(lerp(0.045, 0.0378, flat)).lerp(slotW, eio(seg(t, 10.25, 10.95)));
  { const sz = lerp(1, 0.05, flat); recCard.children[0].scale.z = sz; recFace.position.z = 0.025 * sz + 0.0015; }
  recCard.position.copy(REC_NEAR).lerp(slotAim, home);
  recCard.quaternion.copy(recNearQ).slerp(slotQ, home);
  recCard.rotateY((1 - pop) * 0.9);                                   // flips in
  recCard.position.add(tmpV.set(0, 0, 1).applyQuaternion(slotQ).multiplyScalar(0.06 * wobble(t - 10.95, 12, 5)));
  const squash = TOK.reduce((a, [, l]) => a + bump(seg(t, l, l + 0.26)), 0); // one pulse per hit, no ringing
  recCard.position.add(tmpV.set(0, 0, -1).applyQuaternion(recNearQ).multiplyScalar(0.035 * squash * (1 - home))); // pushed back by the hit
  const base = lerp(0.6, 1, pop);
  recCard.scale.x = base * (1 + 0.035 * squash); recCard.scale.y = base * (1 - 0.035 * squash);
  recU.bow.value = 0.05 * Math.sin(Math.PI * homeK) + 0.06 * (1 - clamp(pop, 0, 1)) - 0.025 * squash;
  fade(recCard, appear);
  const recN = new T.Vector3(0, 0, 1).applyQuaternion(recNearQ);
  const valueAt = REC_NEAR.clone().add(valueLocal().clone().applyQuaternion(recNearQ));

  /* the lines */
  const SWu = SW * PX;
  strips.forEach(s => {
    const ps = peelAt(s.i), pk = seg(t, ps, ps + PEEL_LEN);
    // peel: the far end curls up first, the fold runs back along the line
    s.U.peelX.value = lerp(SWu / 2 + 0.05, -SWu / 2 - 0.35, eio(pk));
    s.U.peel.value = 0.14 * Math.sin(Math.PI * pk);
    const L = clamp(spring(t - ps, 8, 5), 0, 1.2);
    const local = s.home.clone();
    local.z += sheetU.bow.value * local.y * local.y;                      // sits on the curled sheet
    local.z += L * (0.26 + s.i * 0.1) + 0.2 * bump(pk); local.y -= clamp(L, 0, 1) * s.i * 0.1;
    const f = s.flagged ? eout(seg(t, ps + 0.5, ps + 0.8)) : 0;          // blue at the top of its arc
    let bow = 0.05 * wobble(t - (ps + PEEL_LEN), 12, 4.5);               // flutter as it settles
    let pos, q = invoice.quaternion.clone(), sc = 1, m = 1, grow = 0, g2 = 0;
    if (s.flagged) {
      const o = s.order, a = 5.5 + o * 0.22, k = seg(t, a, a + 1.0);
      const IN = cut === "mob" ? 9.65 + o * 0.1 : 10.2 + o * 0.12; // phone: tucked away before the portal's window arrives behind them
      const out = backOut(k * k * (3 - 2 * k), 1.3), into = eio(seg(t, IN, IN + 0.8));
      grow = eio(seg(t, a + 0.3, a + 1.1)); g2 = eout(seg(t, a + 0.85, a + 1.3));
      bow += -0.13 * Math.sin(Math.PI * k) + 0.07 * wobble(t - (a + 1.0), 13, 5) - 0.06 * Math.sin(Math.PI * seg(t, IN, IN + 0.8));
      const target = cut === "mob" ? portal.localToWorld(pDisp.userData.home.clone().add(new T.Vector3(-0.55 + o * 0.52, 0.05, 0.06)))
        : dash.localToWorld(dDisp.userData.home.clone().add(new T.Vector3(-0.85 + o * 0.82, 0.25, 0.05)));
      pos = invoice.localToWorld(local.clone()).lerp(stackPos(o), out).lerp(target, into);
      q.slerp(STACK_Q, clamp(out)).slerp(slotQ, into);
      q.multiply(tmpQ.setFromAxisAngle(new T.Vector3(0, 0, 1), 0.22 * Math.sin(Math.PI * k) * (o % 2 ? 1 : -1)));
      sc = lerp(1, 0.32, into); m = 1 - seg(t, IN + 0.35, IN + 0.6); // gone before they would cover the counts
    } else {
      local.z = lerp(local.z, s.home.z + sheetU.bow.value * s.home.y * s.home.y, eio(seg(t, 5.6, 6.6)));
      pos = invoice.localToWorld(local.clone()); m = 1 - eio(seg(t, 6.4, 7.5));
    }
    s.U.bow.value = bow;
    s.g.position.copy(pos); s.g.quaternion.copy(q); s.g.scale.setScalar(sc);
    setHeight(s, lerp(SH, CH, grow));
    fade(s.body, m); fade(s.lab, m); fade(s.amt, m);
    s.fill.material.opacity = f * m; s.fill.visible = f * m > 0.003;
    if (!s.flagged) return;
    fade(s.shortR, f * (1 - grow) * m); fade(s.fullR, grow * m); fade(s.filed, g2 * m); fade(s.over, g2 * m);
    /* the chip: dips, snaps off, flips like a coin along its arc, punches into the counter */
    const [st, en] = TOK[s.order], fk = seg(t, st, en);
    s.g.updateMatrixWorld(true);
    const dip = bump(seg(t, st - 0.2, st + 0.02));
    const onCard = s.g.localToWorld(s.chipLocal.clone().add(new T.Vector3(0, 0, -0.035 * dip)));
    const u = Math.pow(fk, 1.6); // leaves gently, arrives fast: it hits the amount
    // a low arc between the cards and the counter (a high one made the held frame pull back), always in front of the counter
    const P1 = onCard.clone().addScaledVector(tmpV.set(0, 0, 1).applyQuaternion(s.g.quaternion), 0.35).add(new T.Vector3(0, 0.12, 0));
    // comes down onto the digits from above and a little in front: straight in along the line of sight it braked to a halt on screen in its last three frames
    // (and that last handle sits about a third of the flight back, so the curve keeps its speed into the hit instead of slowing at the end)
    // …and it points back the way the chip comes from (straight above made it hook sharply in its last frames)
    const from = onCard.clone().sub(valueAt).normalize();
    const P2 = valueAt.clone().addScaledVector(from, 0.55).addScaledVector(recN, 0.25).add(new T.Vector3(0, 0.3, 0));
    const v = 1 - u;
    s.chip.position.set(0, 0, 0).addScaledVector(onCard, v * v * v).addScaledVector(P1, 3 * v * v * u).addScaledVector(P2, 3 * v * u * u).addScaledVector(valueAt, u * u * u);
    s.chip.quaternion.copy(s.g.quaternion).slerp(recNearQ, eio(fk));
    s.chip.rotateX(-0.55 * Math.sin(Math.PI * fk));                      // leans into the flight, flat on arrival (a full flip showed it edge-on, as a grey sliver)
    /* on contact it carries on into the card as it shrinks — absorbed, not
       halted (it used to stop dead in one frame: the jolt at each landing) */
    const sink = eout(seg(t, en, en + 0.16)), merge = 1 - sink;
    if (sink > 0) s.chip.position.addScaledVector(valueAt.clone().sub(P2).normalize(), 0.45 * sink); // 0.45 over 0.16s eased out starts at its arrival speed (~8.6 units/s), so the speed carries through
    s.chip.scale.setScalar(sc * lerp(0.7, 1, g2) * (1 - 0.1 * dip) * (1 - 0.3 * u) * merge);
    fade(s.chip, g2 * m * (merge > 0.01 ? 1 : 0));
  });
}

/* camera accents on top of the subject track: a push-in on each flag, a small
   roll that rights itself; all gone before the final frame. Nothing during the
   money (HOLD): the camera is still while the amounts land. */
function camAccents(t, p, l) {
  const push = FLAG_T.reduce((a, ft) => a + bump(seg(t, ft - 0.15, ft + 0.6)), 0) * 0.07;
  p.lerp(l, push);
  const calm = 1 - eio(seg(t, 11.8, 12.4));
  return (0.04 * Math.sin(Math.PI * seg(t, 5.4, 7.6)) - 0.03 * Math.sin(Math.PI * seg(t, 9.7, 11.7))) * calm;
}


  function setSize(w, h) {
    cw = w; ch = h; hr.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); aimRec(); trackDirty = true;
  }
  /* rect (canvas CSS px): where the story may play — below the buttons, inside the first screen */
  function setStory(rect) { story = rect; trackDirty = true; }
  /* rect: the live dashboard window's box in canvas CSS px. Puts the camera so
     the 3D dashboard (the z = 0 plane, centred on the origin) covers exactly it. */
  function setFinalRect(rect, cw, ch) {
    // solved for the depth the printed faces settle at (window face 0.0315, cards ≈0.0367), not z = 0
    const Z0 = 0.034, wpp = DW / rect.w, d = (ch * wpp) / vfov();
    // the camera moves opposite to where the dashboard must appear (screen y runs down, world y up)
    const ox = -(rect.x + rect.w / 2 - cw / 2) * wpp, oy = (rect.y + rect.h / 2 - ch / 2) * wpp;
    finalDesk = [[ox, oy, Z0 + d], [ox, oy, Z0]]; trackDirty = true;
  }
  /* On the page the film starts under the buttons, so during the story the
     image is lifted (a view offset, no change to the 3D) to keep the action in
     the first screen; it eases back to zero before the final, exact frame. */
  function setLift() {} // superseded by setStory; kept so older callers still work
  /* The phone lingers on the three dispute cards: between 6.9s and 8.1s its
     story time eases down to near-still and back up (smootherstep, so speed
     never jumps), 0.6s behind from then on — taken from its 1.8s closing hold.
     Its camera only reaches the cards as they settle (~7.0s), and the money
     starts at 7.65s; without this they were never framed close enough to read. */
  const storyTime = tt => (cut === "mob" ? tt - 0.6 * ((k => k * k * k * (k * (6 * k - 15) + 10))(seg(tt, 6.9, 8.1))) : tt);
  function pose(time) {
    t = storyTime(clamp(time, 0, DUR));
    if (!track || trackDirty) buildTrack();
    heroPose(t); const k = cameraAt(t); const roll = camAccents(t, k.p, k.l);
    cam.position.copy(k.p); cam.lookAt(k.l); cam.rotateZ(roll);
    // the story box's centre sits on the camera axis; eases back to the plain frame for the exact ending
    const r = storyRect(), ease = 1 - (cut === "desk" ? eio(seg(t, 10.6, 13)) : 0);
    const ox = (cw / 2 - (r.x + r.w / 2)) * ease, oy = (ch / 2 - (r.y + r.h / 2)) * ease;
    if (Math.abs(ox) + Math.abs(oy) > 0.25) cam.setViewOffset(cw, ch, ox, oy, cw, ch); else cam.clearViewOffset();
    cam.updateMatrixWorld(true);
  }
  function render(time) { pose(time); hr.render(hs, cam); }
  /* Development check (?filmMotion): steps the film at 60fps and follows every
     element on screen — its centre and its size. Smooth motion changes speed
     gently; a stutter, snap or jolt shows as a spike in the frame-to-frame
     change of speed (px/frame²) or of size (%/frame). Returns the worst
     moments per element, worst first. */
  function motion(step = 1 / 60) {
    const els = [["invoice", invoice], ...strips.map(s => ["line " + s.i, s.g]), ...flagged.map(s => ["chip " + s.order, s.chip]), ["counter", recCard], ["dashboard", cut === "mob" && typeof portal !== "undefined" ? portal : dash]];
    const seen = n => { let o = 0; n.traverse(m => { if (m.isMesh && m.visible && m.material) o = Math.max(o, m.material.opacity ?? 1); }); return n.visible && o > 0.25; };
    const px = v => { v.project(cam); return [(v.x + 1) / 2 * cw, (1 - v.y) / 2 * ch]; };
    const st = {}, report = {};
    for (let i = 0; i * step <= DUR; i++) {
      const tt = i * step; pose(tt);
      for (const [name, o] of els) {
        if (!seen(o)) { delete st[name]; continue; }
        o.updateMatrixWorld(true);
        const c = px(new T.Vector3().setFromMatrixPosition(o.matrixWorld)), e = px(new T.Vector3(0.5, 0, 0).applyMatrix4(o.matrixWorld)), size = Math.hypot(e[0] - c[0], e[1] - c[1]);
        const s0 = st[name];
        if (s0) {
          const v = [c[0] - s0.c[0], c[1] - s0.c[1]], ds = size / s0.size - 1;
          if (s0.v) {
            const a = Math.hypot(v[0] - s0.v[0], v[1] - s0.v[1]), dds = Math.abs(ds - s0.ds) * 100;
            (report[name] ||= []).push([+tt.toFixed(3), +a.toFixed(2), +dds.toFixed(2), +Math.hypot(...v).toFixed(1)]);
          }
          st[name] = { c, v, size, ds };
        } else st[name] = { c, size };
      }
    }
    // worst 6 per element by speed jolt, and worst 4 by size jolt
    const out = {};
    for (const [name, rows] of Object.entries(report)) {
      out[name] = { jolt: rows.slice().sort((a, b) => b[1] - a[1]).slice(0, 6).map(r => [r[0], r[1], r[3]]), zoom: rows.slice().sort((a, b) => b[2] - a[2]).slice(0, 4).map(r => [r[0], r[2]]) };
    }
    return out;
  }
  /* Renders the whole film and reports every moment where anything touches a
     band `inset` px inside the canvas edges. Development check (?filmAudit). */
  function audit(step = 0.05, inset = 6) {
    const gl = hr.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, k = Math.round(inset * hr.getPixelRatio());
    const row = new Uint8Array(W * 4), col = new Uint8Array(H * 4), hit = a => { for (let i = 3; i < a.length; i += 4) if (a[i] > 12) return true; return false; };
    const bad = [];
    for (let tt = 0; tt <= DUR + 1e-6; tt += step) {
      render(tt);
      const e = [];
      gl.readPixels(0, H - 1 - k, W, 1, gl.RGBA, gl.UNSIGNED_BYTE, row); if (hit(row)) e.push("top");
      gl.readPixels(0, k, W, 1, gl.RGBA, gl.UNSIGNED_BYTE, row); if (hit(row)) e.push("bottom");
      gl.readPixels(k, 0, 1, H, gl.RGBA, gl.UNSIGNED_BYTE, col); if (hit(col)) e.push("left");
      gl.readPixels(W - 1 - k, 0, 1, H, gl.RGBA, gl.UNSIGNED_BYTE, col); if (hit(col)) e.push("right");
      if (e.length) bad.push([+tt.toFixed(2), e.join(" ")]);
    }
    return bad;
  }
  function dispose() {
    hs.traverse(n => { n.geometry?.dispose?.(); const m = n.material; if (m) { m.map?.dispose?.(); m.dispose?.(); } });
    hr.dispose(); hr.forceContextLoss?.();
  }
  /* development: the camera track's numbers at a moment (story time) */
  function trackAt(tt) { if (!track) buildTrack(); const i = Math.round(storyTime(tt) / TRACK_DT), d = track.dbg; return { story: +storyTime(tt).toFixed(3), raw: +d.raw[i].toFixed(3), need: +d.need[i].toFixed(3), env: +d.env[i].toFixed(3), final: +d.final[i].toFixed(3), lookShift: +d.lookShift[i].toFixed(3) }; }
  return { duration: DUR, setSize, setFinalRect, setStory, setLift, render, audit, motion, trackAt, dispose };
}
