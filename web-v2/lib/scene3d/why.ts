// @ts-nocheck
/* Ported from 3d/sketches/hero-motion-v2.html (the approved sketch, tag
   hero-v1-finishing for v1). Kept close to the sketch on purpose, so the two
   can be compared line by line; the typed surface the components use is in
   ./types.ts. three is pinned to 0.149.0, the version the sketch runs. */
import { T, clamp, seg, lerp, eio, eout, bump, PX, C, slabGeo, mat, mesh, txt, rr, face, fade, makeRenderer, studio,
  dotField, updateDots, blob, sign, FB, FD, FM } from "./kit";
import { ORIGIN, ROUTES, onLand } from "./usmap";

/* the comparison's map: lon/lat to the card's ground plane (north is away from the camera) */
const LON0 = -96, LAT0 = 38, DEG = 0.12, COSLAT = Math.cos((38 * Math.PI) / 180);
const geo = ([lon, lat], y = 0) => new T.Vector3((lon - LON0) * COSLAT * DEG, y, -(lat - LAT0) * DEG);
/* The US in dots: a square grid, kept where there is land. Static — the routes move, the land does not. */
function mapDots() {
  const pos = [], STEP = 0.1;
  for (let x = -3.0; x <= 3.0; x += STEP) for (let z = -1.8; z <= 1.8; z += STEP) {
    const lon = LON0 + x / (COSLAT * DEG), lat = LAT0 - z / DEG;
    if (onLand(lon, lat)) pos.push(x, -0.02, z);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  const p = new T.Points(g, new T.PointsMaterial({ size: 0.05, sizeAttenuation: true, color: 0xa9a39c, transparent: true, opacity: 0.9 }));
  p.userData = { kind: "map", base: [] }; return p;
}

const SURF = {
  light: { bg: 0xf4f2f0, dot: 0xa9a39c, obj: 0xdedad5, obj2: 0xc9c4be, dark: 0x6b7480, key: 0.95, fill: 0.6, rim: 0, ink: C.ink, vanInk: C.ink, pill: "#ffffff" },
  dark: { bg: 0x19212b, dot: 0x4a596b, obj: 0xa9afb6, obj2: 0x7c8692, dark: 0x3c4652, key: 0.85, fill: 0.35, rim: 0.7, ink: "#c9d0d8", vanInk: "#1f2731", pill: "#0f151b" },
};
const surface = "dark"; // the onyx cards (chosen 2026-10-02)

function buildCard(el, canvas, kind) {
  const r = makeRenderer(canvas, { maxDpr: 2 });
  const scene = new T.Scene();
  const lights = studio(scene, { size: 4.5, shadowRes: 1024 });
  const rim = new T.DirectionalLight(0x9db4ff, 0); rim.position.set(3, 2, -4); scene.add(rim);
  const camera = new T.PerspectiveCamera(32, 1.25, 0.1, 60);
  const ground = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.08 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.03; ground.receiveShadow = true; scene.add(ground);
  const mats = { obj: mat(0xdedad5), obj2: mat(0xc9c4be), dark: mat(0x6b7480), sig: mat(0x1b4dff, { emissive: 0x1b4dff, emissiveIntensity: 0.15 }) };
  const root = new T.Group(); scene.add(root);
  const dots = kind === "compare" ? mapDots() : dotField({ carriers: "road", shops: "spiral", nominimum: "lanes" }[kind]);
  (kind === "nominimum" ? root : scene).add(dots); // the lanes turn with the gate's lane
  const anim = { inks: [] };

  if (kind === "carriers") {
    /* three identical vans; the name is plain text on the side */
    anim.vans = ["FEDEX", "DHL", "UPS"].map((name, i) => {
      const g = new T.Group(); g.position.set(-1.78 + i * 1.78, 0, -0.35 + i * 0.35); g.rotation.y = -0.08; g.scale.setScalar(0.9);
      const add = (geo, m, x, y, z, shadow = true) => { const o = mesh(geo, m, shadow); o.position.set(x, y, z); g.add(o); return o; };
      const glass = mats.dark, trim = mats.obj2;
      add(slabGeo(1.0, 0.66, 0.6, 0.06), mats.obj, -0.14, 0.49, 0);                 // cargo box
      add(slabGeo(0.42, 0.46, 0.58, 0.09), mats.obj, 0.56, 0.4, 0);                  // cab
      add(slabGeo(0.2, 0.22, 0.56, 0.05), mats.obj, 0.8, 0.27, 0);                   // hood
      add(new T.BoxGeometry(0.02, 0.19, 0.46), glass, 0.775, 0.5, 0, false);         // windscreen
      [0.292, -0.292].forEach(z => {
        add(new T.BoxGeometry(0.2, 0.15, 0.006), glass, 0.6, 0.52, z, false);         // side window
        add(new T.BoxGeometry(0.006, 0.34, 0.006), trim, 0.47, 0.36, z, false);       // door seam
        add(new T.BoxGeometry(0.04, 0.05, 0.05), trim, 0.66, 0.5, z * 1.12);         // mirror
        add(new T.BoxGeometry(0.3, 0.012, 0.004), trim, -0.14, 0.19, z * 1.004, false); // rocker line
      });
      add(new T.BoxGeometry(0.004, 0.56, 0.5), trim, -0.643, 0.49, 0, false);        // rear doors…
      add(new T.BoxGeometry(0.006, 0.56, 0.006), glass, -0.645, 0.49, 0, false);     // …and their split
      add(new T.BoxGeometry(0.06, 0.07, 0.6), trim, 0.91, 0.13, 0);                  // front bumper
      add(new T.BoxGeometry(0.05, 0.06, 0.6), trim, -0.665, 0.13, 0);                // rear bumper
      [0.2, -0.2].forEach(z => {
        add(new T.BoxGeometry(0.02, 0.05, 0.1), new T.MeshBasicMaterial({ color: 0xfff4dc, toneMapped: false }), 0.905, 0.3, z, false); // headlights
        add(new T.BoxGeometry(0.02, 0.09, 0.05), new T.MeshBasicMaterial({ color: 0xc8574e, toneMapped: false }), -0.652, 0.3, z * 1.25, false); // tail lights
      });
      g.userData.wheels = [[-0.42, 0.29], [0.5, 0.29], [-0.42, -0.29], [0.5, -0.29]].map(([x, z]) => {
        add(new T.BoxGeometry(0.34, 0.12, 0.004), glass, x, 0.2, Math.sign(z) * 0.3015, false); // wheel arch
        const hub = new T.Group(); hub.position.set(x, 0.13, z); g.add(hub);
        const w = mesh(new T.CylinderGeometry(0.13, 0.13, 0.08, 28), mats.dark); w.rotation.x = Math.PI / 2; hub.add(w);
        const cap = mesh(new T.CylinderGeometry(0.06, 0.06, 0.085, 20), trim, false); cap.rotation.x = Math.PI / 2; hub.add(cap);
        return hub;
      });
      const sh = blob(1.9, 0.95, 0.5); sh.position.set(g.position.x, 0.004, g.position.z); sh.rotation.z = 0.08; root.add(sh); g.userData.blob = sh; // stays on the road when the van lifts
      const label = sign(name, 44); label.material.color.set(C.ink); label.position.set(-0.14, 0.52, 0.302);
      g.add(label); g.userData.label = label;
      root.add(g); return g;
    });
    anim.subject = () => { // every vertex of the vans, so the framing is exact, not a box around them
      const out = []; anim.vans.forEach(g => { g.updateMatrixWorld(true); g.traverse(n => { if (!n.isMesh || n === g.userData.label) return; const a = n.geometry.attributes.position; for (let i = 0; i < a.count; i++) out.push(new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(n.matrixWorld)); }); });
      return out;
    };
    camera.position.set(0, 2.1, 5.3); anim.look = new T.Vector3(0, 0.3, 0);
  }

  if (kind === "compare") {
    /* Liam, 2026-10-03: a flat dot map of the US (the company works in the
       US, UK and Ireland), no text at all. One destination at a time from a
       New Jersey warehouse: three carrier lines draw out to it, side by side —
       each carrier keeps its lane on every route (A bows north, B runs
       straight, C bows south) — the cheapest turns blue, a pulse runs it and
       lights the destination, the lines go, the next destination. The blue
       lands in a different lane each time: cheaper, per destination. */
    const O = geo(ORIGIN, 0.03), pin = (p, r, m) => { const x = mesh(new T.CylinderGeometry(r, r, 0.1, 28), m); x.position.copy(p).setY(0.05); root.add(x); return x; };
    pin(O, 0.085, mats.obj);
    anim.routes = ROUTES.map(rt => {
      const B = geo(rt.to, 0.03), len = O.distanceTo(B), mid = O.clone().lerp(B, 0.5);
      const fwd = B.clone().sub(O).setY(0).normalize(), north = new T.Vector3(fwd.z, 0, -fwd.x); // the side of the route towards the top of the map
      if (north.z > 0) north.negate();
      const lines = [0, 1, 2].map(k => {
        // lanes spread sideways (0.2 of the route's length at the middle), with a little height so they never cross on screen
        const c = mid.clone().addScaledVector(north, [0.4, 0, -0.4][k] * len); c.y += [0.1, 0.15, 0.2][k] * len;
        const curve = new T.QuadraticBezierCurve3(O, c, B);
        const m = new T.MeshBasicMaterial({ color: 0x5d6978, toneMapped: false, transparent: true });
        const tube = mesh(new T.TubeGeometry(curve, 80, 0.016, 8), m, false); root.add(tube);
        return { curve, m, tube, count: tube.geometry.index.count };
      });
      const dm = mat(0x3c4652, { emissive: 0x1b4dff, emissiveIntensity: 0 });
      pin(B, 0.068, dm);
      const pulses = [0, 1, 2, 3].map(j => { const p = new T.Mesh(new T.SphereGeometry(0.055 * (1 - j * 0.18), 16, 12), new T.MeshBasicMaterial({ color: 0x7c9bff, transparent: true, toneMapped: false })); root.add(p); return p; });
      return { lines, cheapest: rt.cheapest, pulses, dm };
    });
    // framed on the whole country, every route's lanes inside it
    anim.subject = () => [[-124.5, 25], [-67, 25], [-124.5, 49], [-67, 49]].map(a => geo(a)).concat(anim.routes.flatMap(r => r.lines.flatMap(l => l.curve.getPoints(16))));
    // ~50° up: the lanes bow apart on the ground, so a lower camera would squash the very spread that separates them
    camera.position.set(0.1, 3.3, 2.7); anim.look = new T.Vector3(0, 0, 0); anim.fill = 1.0; // the country runs the full width of the card
  }

  if (kind === "shops") {
    const shop = (x, z, s) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
      const add = (geo, m, x, y, z, shadow = true) => { const o = mesh(geo, m, shadow); o.position.set(x, y, z); g.add(o); return o; };
      add(new T.BoxGeometry(0.85, 0.7, 0.6), mats.obj, 0, 0.35, 0);                    // walls
      add(new T.BoxGeometry(0.9, 0.05, 0.65), mats.obj2, 0, 0.025, 0);                 // plinth
      add(new T.BoxGeometry(0.9, 0.04, 0.65), mats.obj2, 0, 0.69, 0);                  // cornice
      add(new T.BoxGeometry(0.97, 0.09, 0.72), mats.obj2, 0, 0.756, 0);                // roof
      add(new T.BoxGeometry(0.6, 0.09, 0.012), mats.obj2, 0, 0.61, 0.306, false);      // blank sign band
      for (let k = 0; k < 5; k++) {                                                   // striped awning
        const st = add(new T.BoxGeometry(0.16, 0.025, 0.2), k % 2 ? mats.obj : mats.sig, -0.32 + k * 0.16, 0.5, 0.39);
        st.rotation.x = 0.32; st.material = st.material.clone(); if (!(k % 2)) { st.material.emissiveIntensity = 0.05; st.material.color.set(0x8fa6f5); }
      }
      [-0.27, 0.27].forEach(x => {
        add(new T.BoxGeometry(0.21, 0.21, 0.01), mats.obj2, x, 0.26, 0.302, false);    // window frame
        add(new T.BoxGeometry(0.17, 0.17, 0.012), mats.dark, x, 0.26, 0.304, false);   // glass
        add(new T.BoxGeometry(0.21, 0.02, 0.05), mats.obj2, x, 0.15, 0.32, false);     // sill
      });
      add(new T.BoxGeometry(0.27, 0.41, 0.01), mats.obj2, 0, 0.205, 0.302, false);     // door frame
      const doorM = mat(0x6b7480, { emissive: 0x1b4dff, emissiveIntensity: 0 }); const door = add(new T.BoxGeometry(0.21, 0.36, 0.02), doorM, 0, 0.18, 0.31);
      add(new T.BoxGeometry(0.3, 0.03, 0.08), mats.obj2, 0, 0.015, 0.34);              // step
      g.add(blob(1.4, 1.1, 0.45));
      g.userData.door = doorM; root.add(g); return g;
    };
    const main = shop(0, -1.25, 1.55);
    const MAIN_DOOR = new T.Vector3(0, 0.06, -0.72);
    anim.subs = [[-1.75, 1.0], [0, 1.45], [1.75, 1.0]].map(([x, z], i) => {
      const g = shop(x, z, 0.8);
      const end = new T.Vector3(x, 0.06, z - 0.3);
      const len = end.distanceTo(MAIN_DOOR);
      const holder = new T.Group(); holder.position.copy(MAIN_DOOR); holder.lookAt(end); root.add(holder);
      const line = mesh(new T.BoxGeometry(0.035, 0.012, 1), mats.obj2, false); line.position.z = 0.5; holder.add(line);
      const size = [0.22, 0.15, 0.28][i];
      const box = mesh(new T.BoxGeometry(size, size, size), mats.sig); root.add(box);
      box.quaternion.copy(holder.quaternion);
      return { g, end, len, holder, line, box, size, stop: MAIN_DOOR.clone().lerp(end, 0.62 / len), sendAt: 0.95 + i * 0.55 };
    });
    anim.main = main; anim.MAIN_DOOR = MAIN_DOOR;
    /* framed like the trucks and the map: every vertex of the shops (their soft
       shadows left out), centred under the caption — on a phone the main shop
       sat on the caption's second line */
    anim.subject = () => {
      const out = [];
      [main, ...anim.subs.map(x => x.g)].forEach(g => { g.updateMatrixWorld(true); g.traverse(n => {
        if (!n.isMesh || n.geometry.type === "PlaneGeometry") return;
        const a = n.geometry.attributes.position; for (let i = 0; i < a.count; i++) out.push(new T.Vector3().fromBufferAttribute(a, i).applyMatrix4(n.matrixWorld));
      }); });
      return out;
    };
    camera.position.set(0, 3.3, 5.6); anim.look = new T.Vector3(0, 0.2, 0.1);
  }

  if (kind === "nominimum") {
    /* the gate stands across the lane; parcels pass between its posts */
    [-0.62, 0.62].forEach(z => { const p = mesh(new T.BoxGeometry(0.12, 1.6, 0.12), mats.obj2); p.position.set(0, 0.8, z); root.add(p); const b = blob(0.5, 0.5, 0.5); b.position.set(0, 0.025, z); root.add(b); });
    const top = mesh(new T.BoxGeometry(0.14, 0.1, 1.38), mats.sig); top.position.set(0, 1.63, 0); root.add(top); anim.top = top;
    const lane = mesh(new T.BoxGeometry(7, 0.02, 0.9), mats.obj2); lane.position.set(0, 0.01, 0); root.add(lane);
    const tapeM = mat(0xb9b2a8);
    anim.items = [[0.62, 0.5, 0.55], [0.48, 0.4, 0.44], [0.36, 0.3, 0.34], [0.26, 0.21, 0.25], [0.34, 0.025, 0.24]].map(([w, h, d], i) => {
      const g = new T.Group();
      const envelope = h < 0.05;
      g.add(mesh(new T.BoxGeometry(w, h, d), envelope ? mat(0xf4f1ec) : mats.obj));
      if (!envelope) {
        const tape = mesh(new T.BoxGeometry(w + 0.004, 0.012, 0.07), tapeM, false); tape.position.y = h / 2 + 0.002; g.add(tape);
        const tape2 = mesh(new T.BoxGeometry(0.004, h * 0.45, 0.07), tapeM, false); tape2.position.set(w / 2 + 0.002, h * 0.27, 0); g.add(tape2);
        const lbl = mesh(new T.BoxGeometry(w * 0.34, h * 0.26, 0.004), mat(0xf4f1ec), false); lbl.position.set(-w * 0.12, 0, d / 2 + 0.003); g.add(lbl);
      } else {
        const flap = mesh(new T.BoxGeometry(w * 0.98, 0.004, d * 0.5), mat(0xe6e1d9), false); flap.position.set(0, h / 2 + 0.003, d * 0.2); g.add(flap);
      }
      g.userData.h = h; root.add(g); return g;
    });
    root.rotation.y = -0.85;
    camera.position.set(1.6, 2.4, 5.6); anim.look = new T.Vector3(0, 0.55, 0);
  }

  /* Shared materials made one fade leak into everything else that used it
     (the shop lines' fade was fading the roofs). Each mesh gets its own copy,
     tagged with its role so the surface switch can still recolour it. */
  const roleOf = new Map(Object.entries(mats).map(([k, m]) => [m, k]));
  scene.traverse(n => { if (n.material && roleOf.has(n.material)) { const role = roleOf.get(n.material); n.material = n.material.clone(); n.material.userData.role = role; } });
  // the caption sits over the top third: frame wider and aim high so the object lands low
  camera.position.sub(anim.look).multiplyScalar(1.35).add(anim.look); anim.look.y += 0.45;
  const state = { el, r, scene, camera, root, dots, lights, rim, mats, anim, kind, hover: 0, want: 0, clock: 0, phase: { carriers: 0.9, compare: 3.0, shops: 4.6, nominimum: 1.2 }[kind], visible: false, dirty: true, basePos: camera.position.clone() };
  el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") state.want = 1; });
  el.addEventListener("pointerleave", () => { state.want = 0; });
  el.addEventListener("focus", () => { state.want = 1; }); el.addEventListener("blur", () => { state.want = 0; });
  return state;
}

function applySurface(c) {
  const s = SURF[surface];
  c.scene.background = null; // transparent: the card's own surface shows through
  c.dots.material.color.set(c.kind === "compare" ? 0x7b8ca1 : s.dot); // the map is the picture, not a ground: a step lighter
  c.scene.traverse(n => { const r = n.material?.userData?.role; if (r === "obj" || r === "obj2" || r === "dark") n.material.color.set(s[r]); });
  c.lights.dir.intensity = s.key; c.lights.hemi.intensity = s.fill; c.rim.intensity = s.rim;
  c.lights.hemi.groundColor.set(0x1a222c);
  c.anim.inks.forEach(m => m.material.color.set(s.ink));
  c.dirty = true;
}

const ROAD_SPEED = 1.6;
function poseCard(c) {
  const { anim, kind, camera } = c, ph = c.phase;
  if (kind === "carriers") {
    const cyc = (ph * 0.55) % 3;
    anim.vans.forEach((g, i) => {
      const e = eio(clamp(1 - Math.abs(cyc - i - 0.5) * 2.2));
      g.position.y = Math.abs(Math.sin(ph * 7 + i * 1.7)) * 0.012; // road bob only; the vans never leave the road
      g.userData.wheels.forEach(h => { h.rotation.z = -(ph * ROAD_SPEED) / 0.13; });
      g.userData.label.material.color.set(e > 0.35 ? C.signal : SURF[surface].vanInk); // painted on the van, so dark on its light body
    });
  }
  if (kind === "compare") {
    /* per destination, 3.4s: lines draw out 0–0.9, the cheapest turns blue
       0.9–1.2, its pulse runs 1.2–2.3 and lights the destination, all fade 2.7–3.2 */
    const CYC = 3.4, N = anim.routes.length, n = Math.floor(ph / CYC), t = ph - n * CYC, on = n % N;
    const GREY = new T.Color(0x6b7787), BLUE = new T.Color(0x3d6bff);
    anim.routes.forEach((rt, i) => {
      const live = i === on, gone = 1 - seg(t, 2.7, 3.2);
      rt.lines.forEach((l, k) => {
        const draw = live ? eio(seg(t, 0.05 + k * 0.08, 0.85 + k * 0.08)) : 0;
        l.tube.geometry.setDrawRange(0, Math.floor((draw * l.count) / 6) * 6); l.tube.visible = draw > 0.002;
        const win = k === rt.cheapest ? eout(seg(t, 0.9, 1.2)) : 0;
        l.m.color.copy(GREY).lerp(BLUE, win); l.m.opacity = live ? gone * (k === rt.cheapest ? 1 : 1 - 0.65 * eout(seg(t, 0.9, 1.2))) : 0; // the other two step back
      });
      const curve = rt.lines[rt.cheapest].curve, u = eio(seg(t, 1.2, 2.3));
      rt.pulses.forEach((p, j) => { p.position.copy(curve.getPoint(clamp(u - j * 0.035))); fade(p, live ? (1 - j * 0.25) * seg(t, 1.2, 1.3) * (1 - seg(t, 2.3, 2.5)) : 0); });
      rt.dm.emissiveIntensity = live ? 0.9 * eout(seg(t, 2.15, 2.35)) * gone : 0; // the destination lights as the pulse arrives
    });
  }
  if (kind === "shops") {
    const CYC = 5.4, cp = ph % CYC, end = 1 - seg(cp, 4.9, 5.4);
    anim.subs.forEach((s, i) => {
      const draw = eio(seg(cp, 0.05 + i * 0.12, 0.75 + i * 0.12));
      s.line.scale.z = Math.max(0.001, draw * s.len); s.line.position.z = (draw * s.len) / 2; fade(s.line, end);
      // appears at its own shop's end of the line, glides the whole way, stops on the line by the main shop
      const back = eio(seg(cp, s.sendAt, s.sendAt + 1.4));
      s.box.position.copy(s.end).lerp(s.stop, back).setY(s.size / 2 + 0.02);
      fade(s.box, seg(cp, s.sendAt - 0.25, s.sendAt) * end);
    });
    anim.main.userData.door.emissiveIntensity = anim.subs.reduce((a, s) => a + bump(seg(cp, s.sendAt + 1.25, s.sendAt + 1.65)) * 0.6, 0);
  }
  if (kind === "nominimum") {
    const n = anim.items.length;
    anim.items.forEach((g, i) => { const x = ((ph * 0.6 + (i / n) * 7) % 7) - 3.5; g.position.set(x, g.userData.h / 2 + 0.02, 0); });
  }
}


/* One card: el is the card (pointer events), canvas the 3D layer inside it.
   step(dt) advances and draws; hover only tilts ~3°. */
export function createWhyCard(el, canvas, kind, { reduce = false } = {}) {
  const c = buildCard(el, canvas, kind);
  applySurface(c);
  c.camera.lookAt(c.anim.look); poseCard(c);
  /* the scenes were composed for a 5:4 card; on a narrower card the camera
     pulls back so the same width stays in frame */
  let reach = 1, W = 1, H = 1, safe = null, fitted = false;
  const dir0 = c.basePos.clone().sub(c.anim.look).normalize();
  function setSize(w, h) { W = w; H = h; c.r.setSize(w, h, false); c.camera.aspect = w / h; c.camera.updateProjectionMatrix(); reach = Math.max(1, 1.25 / (w / h)); fitted = false; c.dirty = true; }
  /* FRAMING (2026-10-03): the trucks and the map sat off-centre and the right
     truck was clipped. Where a card names its subject, the camera keeps its
     art-directed angle and is placed so the subject sits centred in the figure
     slot under the caption (rect, canvas CSS px), at 88% of it, at any size. */
  function setSafe(rect) { safe = rect; fitted = false; c.dirty = true; }
  function fit() {
    fitted = true;
    if (!c.anim.subject || !safe || safe.w < 20 || safe.h < 20) { c.camera.clearViewOffset(); return; }
    const cam = c.camera, pts = c.anim.subject(), look = pts.reduce((a, q) => a.add(q), new T.Vector3()).multiplyScalar(1 / pts.length);
    cam.clearViewOffset();
    let d = c.basePos.distanceTo(c.anim.look);
    const v = new T.Vector3(), half = Math.tan(T.MathUtils.degToRad(cam.fov / 2));
    for (let k = 0; k < 6; k++) {
      cam.position.copy(look).addScaledVector(dir0, d); cam.lookAt(look); cam.updateMatrixWorld(true);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const q of pts) { v.copy(q).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      look.addScaledVector(right, ((x0 + x1) / 2) * half * d * cam.aspect).addScaledVector(up, ((y0 + y1) / 2) * half * d);
      const F = c.anim.fill ?? 0.88;
      d *= Math.max(((x1 - x0) / 2) * W / (F * safe.w), ((y1 - y0) / 2) * H / (F * safe.h)); // NDC half-size in px vs the slot
    }
    c.anim.look = look; c.basePos = look.clone().addScaledVector(dir0, d); reach = 1;
    // the slot's centre on the camera axis
    cam.setViewOffset(W, H, W / 2 - (safe.x + safe.w / 2), H / 2 - (safe.y + safe.h / 2), W, H);
  }
  function step(dt) {
    c.hover += (c.want - c.hover) * Math.min(1, 4 * dt);
    if (!reduce) { c.clock += dt * 0.4; c.phase += dt; }
    if (reduce && !c.dirty && c.hover < 0.002) return;
    if (!fitted) fit();
    updateDots(c.dots, c.clock, c.phase * (c.kind === "nominimum" ? 0.6 : ROAD_SPEED));
    const L = c.anim.look, b = c.basePos.clone().sub(L).multiplyScalar(reach).add(L);
    const rad = Math.hypot(b.x - L.x, b.z - L.z), a0 = Math.atan2(b.x - L.x, b.z - L.z);
    const yaw = c.hover * 0.052; // about 3°, the only thing hover does
    c.camera.position.set(L.x + Math.sin(a0 + yaw) * rad, b.y, L.z + Math.cos(a0 + yaw) * rad);
    c.camera.lookAt(c.anim.look);
    poseCard(c);
    c.r.render(c.scene, c.camera); c.dirty = false;
  }
  function dispose() {
    c.scene.traverse(n => { n.geometry?.dispose?.(); const m = n.material; if (m) { m.map?.dispose?.(); m.dispose?.(); } });
    c.r.dispose(); c.r.forceContextLoss?.();
  }
  return { setSize, setSafe, step, dispose };
}
