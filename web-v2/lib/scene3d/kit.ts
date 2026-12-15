// @ts-nocheck
/* Ported from 3d/sketches/hero-motion-v2.html (the approved sketch, tag
   hero-v1-finishing for v1). Kept close to the sketch on purpose, so the two
   can be compared line by line; the typed surface the components use is in
   ./types.ts. three is pinned to 0.149.0, the version the sketch runs. */
import * as T from "three";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const eio = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const eout = k => 1 - Math.pow(1 - k, 3);
const bump = k => Math.sin(Math.PI * clamp(k));
const PX = 1 / 200; // 200 drawing px per world unit, everywhere
/* The site's own faces, read from next/font's CSS variables at runtime (see setFonts). */
let FB = '"Instrument Sans", Arial, sans-serif', FD = '"Schibsted Grotesk", Arial, sans-serif', FM = '"IBM Plex Mono", Menlo, monospace';
function setFonts(f) { FB = f.body || FB; FD = f.display || FD; FM = f.mono || FM; }
const C = { ink: "#0c1116", slate: "#5a6672", steel: "#7c8b9c", signal: "#1b4dff", haze: "#dfe7ff", line: "#e4e1dd" };
const usd = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // US since 2026-10-04 (Liam)

/* r: one radius, or [top-left, top-right, bottom-right, bottom-left] like CSS.
   Corners are true circular arcs, so they sit exactly under a face drawn with
   canvas roundRect (a quadratic corner bulges ~1px past it). */
function slabGeo(w, h, d, r) {
  const m = Math.min(w, h) / 2 - 0.0005;
  const [tl, tr, br, bl] = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.max(0, Math.min(v, m)));
  const s = new T.Shape(), x = -w / 2, y = -h / 2, H = Math.PI / 2;
  s.moveTo(x + bl, y); s.lineTo(x + w - br, y);
  if (br) s.absarc(x + w - br, y + br, br, -H, 0, false);
  s.lineTo(x + w, y + h - tr);
  if (tr) s.absarc(x + w - tr, y + h - tr, tr, 0, H, false);
  s.lineTo(x + tl, y + h);
  if (tl) s.absarc(x + tl, y + h - tl, tl, H, 2 * H, false);
  s.lineTo(x, y + bl);
  if (bl) s.absarc(x + bl, y + bl, bl, 2 * H, 3 * H, false);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 });
  g.translate(0, 0, -d / 2);
  g.userData.slab = { w, h, d, r };
  return g;
}
const mat = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92, metalness: 0 }, o));
function mesh(geo, m, shadow = true) { const x = new T.Mesh(geo, m); x.castShadow = shadow; x.receiveShadow = true; return x; }
function txt(c, s, x, y, { size = 13, weight = 400, color = C.ink, font = FB, align = "left", ls = 0, upper = false } = {}) {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = "alphabetic";
  if ("letterSpacing" in c) c.letterSpacing = `${ls * size}px`;
  c.fillText(upper ? s.toUpperCase() : s, x, y);
  if ("letterSpacing" in c) c.letterSpacing = "0px";
}
function rr(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fillStyle = fill; c.fill(); }
/* ── PAPER ─────────────────────────────────────────────────────────────────
   Lines, dispute cards, the counter and the invoice bend like paper. Each one
   owns a small set of uniforms (bow, peel, peelX, axis); every mesh in it is
   subdivided along the bending axis and its material bends the vertices:
     z += bow·c² + peel·max(0, c − peelX)²      (c = x, or y for the invoice)
   bow is the whole sheet flexing; peel is one end curling up, its fold line at
   peelX — a strip of tape coming off. Normals tilt with the slope so the light
   follows the bend. */
const paperU = (axis = 0) => ({ bow: { value: 0 }, peel: { value: 0 }, peelX: { value: 9 }, axis: { value: axis } });
function paperize(obj, U) {
  obj.traverse(n => {
    if (!n.material || n.material.userData.paper) return;
    n.material.userData.paper = true;
    n.material.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uBow: U.bow, uPeel: U.peel, uPeelX: U.peelX, uAxis: U.axis });
      sh.vertexShader = "uniform float uBow; uniform float uPeel; uniform float uPeelX; uniform float uAxis;\n" + sh.vertexShader
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
          { float c_ = mix(position.x, position.y, uAxis); float s_ = 2.0 * uBow * c_ + 2.0 * uPeel * max(0.0, c_ - uPeelX);
            vec3 n_ = objectNormal; objectNormal = normalize(vec3(n_.x - s_ * n_.z * (1.0 - uAxis), n_.y - s_ * n_.z * uAxis, n_.z + s_ * mix(n_.x, n_.y, uAxis))); }`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          { float c_ = mix(transformed.x, transformed.y, uAxis); float d_ = max(0.0, c_ - uPeelX); transformed.z += uBow * c_ * c_ + uPeel * d_ * d_; }`);
    };
    n.material.customProgramCacheKey = () => "paper";
  });
}
/* A rounded-corner panel (thickness d, corner radius r) cut into columns along
   the bending axis, so it bends smoothly and keeps its round corners. d = 0
   gives just the front face (the light blue fills). Rendered double-sided, so
   the winding never matters for the light. */
function roundedPanel(w, h, d, r, axis = 0, inner = 40) {
  const L = axis ? h : w, S = axis ? w : h, K = 8;
  r = Math.min(r, L / 2 - 1e-4, S / 2 - 1e-4);
  const cs = [];
  for (let i = 0; i <= K; i++) cs.push(-L / 2 + r * (1 - Math.cos((i / K) * Math.PI / 2)));
  for (let i = 1; i < inner; i++) cs.push(-L / 2 + r + ((L - 2 * r) * i) / inner);
  for (let i = K; i >= 0; i--) cs.push(L / 2 - r * (1 - Math.cos((i / K) * Math.PI / 2)));
  const half = c => { const dx = Math.max(0, Math.abs(c) - (L / 2 - r)); return S / 2 - r + Math.sqrt(Math.max(0, r * r - dx * dx)); };
  const pos = [], V = (c, sv, z) => (axis ? pos.push(sv, c, z) : pos.push(c, sv, z));
  const quad = (a, b, c2, e) => { V(...a); V(...b); V(...c2); V(...a); V(...c2); V(...e); };
  const zs = d > 0 ? [d / 2, -d / 2] : [0];
  zs.forEach(z => { for (let i = 0; i < cs.length - 1; i++) quad([cs[i], -half(cs[i]), z], [cs[i + 1], -half(cs[i + 1]), z], [cs[i + 1], half(cs[i + 1]), z], [cs[i], half(cs[i]), z]); });
  if (d > 0) {
    const ring = cs.map(c => [c, half(c)]).concat([[cs.at(-1), -half(cs.at(-1))]], cs.slice().reverse().map(c => [c, -half(c)]), [[cs[0], half(cs[0])]]);
    for (let i = 0; i < ring.length - 1; i++) { const [c0, s0] = ring[i], [c1, s1] = ring[i + 1]; quad([c0, s0, d / 2], [c1, s1, d / 2], [c1, s1, -d / 2], [c0, s0, -d / 2]); }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}
const doubleSided = m => { m.material.side = T.DoubleSide; return m; };
function segPlane(mesh, seg = 48, axis = 0) {
  const p = mesh.geometry.parameters; mesh.geometry.dispose();
  mesh.geometry = axis ? new T.PlaneGeometry(p.width, p.height, 1, seg) : new T.PlaneGeometry(p.width, p.height, seg, 1); return mesh;
}
/* springs, in seconds since the event */
const spring = (u, w = 9, z = 5.5) => (u <= 0 ? 0 : 1 - Math.exp(-z * u) * Math.cos(w * u));   // overshoots, settles at 1
const wobble = (u, w = 13, z = 5) => (u <= 0 ? 0 : Math.exp(-z * u) * Math.sin(w * u));        // a decaying flutter around 0
const backOut = (k, o = 1.5) => 1 + (o + 1) * Math.pow(k - 1, 3) + o * Math.pow(k - 1, 2);

/* A drawn face: a plane sized in drawing px, its canvas redrawn on demand. */
function face(wpx, hpx, draw, scale = 2.4) {
  const cv = document.createElement("canvas"); cv.width = Math.round(wpx * scale); cv.height = Math.round(hpx * scale);
  const ctx = cv.getContext("2d"), tex = new T.CanvasTexture(cv);
  tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
  const m = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const p = new T.Mesh(new T.PlaneGeometry(wpx * PX, hpx * PX), m);
  p.renderOrder = 2; // words always draw over their paper
  p.userData.redraw = (fn = draw) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(scale, 0, 0, scale, 0, 0); fn(ctx, wpx, hpx); tex.needsUpdate = true; };
  p.userData.redraw();
  return p;
}
function fade(obj, o) { obj.traverse(n => { if (n.material) { n.material.transparent = true; n.material.opacity = o; n.visible = o > 0.003; } }); }
function makeRenderer(canvas, { alpha = true, maxDpr = 2 } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr)); r.setClearColor(0x000000, 0);
  r.outputEncoding = T.sRGBEncoding;
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap; // soft, wide penumbras
  return r;
}
function studio(scene, { key = 1.0, fill = 0.7, size = 7, shadowRes = 2048, radius = 9 } = {}) {
  const hemi = new T.HemisphereLight(0xffffff, 0xd9d4ce, fill); scene.add(hemi);
  const dir = new T.DirectionalLight(0xffffff, key);
  dir.position.set(-4, 7, 6); dir.castShadow = true;
  dir.shadow.mapSize.set(shadowRes, shadowRes); dir.shadow.radius = radius; dir.shadow.blurSamples = 20; dir.shadow.bias = -0.0006; dir.shadow.normalBias = 0.02;
  Object.assign(dir.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 30 });
  scene.add(dir); scene.add(dir.target);
  return { hemi, dir };
}


function dotField(kind) {
  const pos = [], base = [];
  if (kind === "rings") {
    for (let r = 1.9; r < 7; r += 0.32) { const n = Math.round(r * 18); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; base.push([a, r]); pos.push(Math.cos(a) * r, -0.02, Math.sin(a) * r); } }
  } else if (kind === "road") {
    for (let z = -1.1; z <= 1.11; z += 0.22) { const edge = Math.abs(z) > 1.05, step = edge ? 0.1 : 0.22; for (let x = -7; x < 7; x += step) { base.push([x, z]); pos.push(x, -0.02, z); } }
  } else if (kind === "terrain") {
    for (let x = -5.5; x <= 5.5; x += 0.22) for (let z = -5.5; z <= 5.5; z += 0.22) { base.push([x, z]); pos.push(x, 0, z); }
  } else if (kind === "spiral") {
    for (let ray = 0; ray < 14; ray++) for (let j = 0; j < 95; j++) { const r = 1.4 + j * 0.06, a = ray * (Math.PI * 2 / 14) + j * 0.03; base.push([a, r]); pos.push(Math.cos(a) * r, -0.02, Math.sin(a) * r); }
  } else {
    for (let lane = -7; lane <= 7; lane++) for (let i = 0; i < 70; i++) { const x = -7 + i * 0.2; base.push([x, lane * 0.28]); pos.push(x, -0.02, lane * 0.28); }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  const p = new T.Points(g, new T.PointsMaterial({ size: 0.06, sizeAttenuation: true, color: 0xa9a39c, transparent: true, opacity: 0.9 }));
  p.userData = { kind, base }; return p;
}
function updateDots(p, clock, road = 0) {
  const a = p.geometry.attributes.position, { kind, base } = p.userData;
  for (let i = 0; i < base.length; i++) {
    const [u, v] = base[i];
    if (kind === "road") a.setX(i, ((((u + 7 - road) % 14) + 14) % 14) - 7);
    else if (kind === "rings") { const ang = u + clock * 0.08 * (v % 0.64 > 0.32 ? 1 : -1); a.setXYZ(i, Math.cos(ang) * v, -0.02, Math.sin(ang) * v); }
    else if (kind === "terrain") a.setY(i, Math.sin(u * 0.7 + clock * 0.6) * 0.16 + Math.cos(v * 0.9 + clock * 0.4) * 0.12 - 0.12);
    else if (kind === "spiral") { const ang = u + clock * 0.05 + v * 0.06; a.setXYZ(i, Math.cos(ang) * v, -0.02, Math.sin(ang) * v); }
    else a.setX(i, ((((u + 7 + road) % 14) + 14) % 14) - 7); // lanes run with the parcels
  }
  a.needsUpdate = true;
}
let BLOB_TEX = null;
function blob(w, d, strength = 0.35) {
  if (!BLOB_TEX) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d");
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.55, "rgba(0,0,0,0.45)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128); BLOB_TEX = new T.CanvasTexture(cv);
  }
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: BLOB_TEX, transparent: true, opacity: strength, depthWrite: false, toneMapped: false, color: 0x000000 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.renderOrder = 1; return m;
}
/* text that always faces the camera; colour comes from the material, so one canvas serves both themes */
function sign(text, hpx = 34, { weight = 500, font = FD, size = 0.62, pill = false, bg = "#ffffff", fg = "#ffffff" } = {}) {
  const c0 = document.createElement("canvas").getContext("2d"); c0.font = `${weight} ${hpx * size}px ${font}`;
  const wpx = Math.ceil(c0.measureText(text).width + hpx * (pill ? 1.1 : 0.3));
  return face(wpx, hpx, c => { if (pill) rr(c, 0, 0, wpx, hpx, hpx / 2, bg); txt(c, text, wpx / 2, hpx * 0.69, { size: hpx * size, weight, font, align: "center", color: fg }); }, 3);
}


export { T, clamp, seg, lerp, eio, eout, bump, PX, C, usd, setFonts, slabGeo, mat, mesh, txt, rr, paperU, paperize, roundedPanel, doubleSided, segPlane,
  spring, wobble, backOut, face, fade, makeRenderer, studio, dotField, updateDots, blob, sign, FB, FD, FM };
