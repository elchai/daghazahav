// הסצנה שמאחורי דף הטמעת AI: ערימת משימות, סוכן שאוסף אותן, ומחלקות שמקבלות עבודה מוכנה.
// קנבס אחד קבוע מאחורי הדף. הגלילה מזיזה את המצלמה לפי מיקומי הסקשנים ב-DOM.
import { THREE, facets, glow, neon, solid, hdr, drawn, rr, stream, floorGrid, clamp, lerp, smooth, outBack, outExpo, rng, soft } from './kit.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const GOLD = '#f9b01c'; const PALE = '#ffe08a'; const BLUE = '#3f8cff'; const CY = '#58c7ff'; const GREEN = '#3ddc97'; const VIO = '#b79bff'; const CORAL = '#ff9a6b';
const STORY = -64; const HALL = -112; const GATES = 9; const STEP = 18; const END = HALL - GATES * STEP - 34;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const pts = (s) => s.split(' ').map((p) => p.split(',').map(Number));
const FISH = [
  { pts: pts('85,48 162,48 162,232 192,194 268,194 162,343 85,343'), color: PALE, glow: .12 }, { pts: pts('162,48 268,194 192,194 162,150'), color: GOLD, z: -.1, glow: .3 },
  { pts: pts('324,8 402,8 268,194 229,142'), color: PALE, glow: .12 }, { pts: pts('402,8 535,194 458,194 363,62'), color: GOLD, z: .1, glow: .3 },
  { pts: pts('458,194 535,194 402,381 363,327'), color: PALE, glow: .12 }, { pts: pts('268,194 402,381 324,381 229,248'), color: GOLD, z: .1, glow: .3 },
];

// ───────── כרטיס משימה: גוף כהה, חזית מצוירת וסימון וי שנדלק כשהמשימה מוכנה ─────────
const W = 2.3; const H = .74;
const ICONS = {
  mail: (x) => { x.strokeRect(34, 46, 52, 38); x.beginPath(); x.moveTo(34, 48); x.lineTo(60, 70); x.lineTo(86, 48); x.stroke(); },
  doc: (x) => { x.strokeRect(41, 38, 38, 52); [52, 64, 76].forEach((y) => { x.beginPath(); x.moveTo(50, y); x.lineTo(70, y); x.stroke(); }); },
  bars: (x) => { [[42, 22], [56, 36], [70, 48]].forEach(([a, h]) => x.fillRect(a, 88 - h, 9, h)); },
  clock: (x) => { x.beginPath(); x.arc(60, 64, 25, 0, 7); x.stroke(); x.beginPath(); x.moveTo(60, 48); x.lineTo(60, 65); x.lineTo(71, 71); x.stroke(); },
  user: (x) => { x.beginPath(); x.arc(60, 53, 11, 0, 7); x.stroke(); x.beginPath(); x.arc(60, 92, 22, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); },
};
const KINDS = [['מייל מלקוח', 'mail', CY], ['הצעת מחיר', 'doc', GOLD], ['סיכום ישיבה', 'clock', VIO], ['דוח שבועי', 'bars', GREEN], ['פנייה חדשה', 'user', CORAL], ['תזכורת לפגישה', 'clock', CY], ['ניתוח אקסל', 'bars', GREEN], ['חוזה לבדיקה', 'doc', VIO]];
function cardKit() {
  const body = new RoundedBoxGeometry(W, H, .1, 3, .05); const face = new THREE.PlaneGeometry(W, H); const tick = new THREE.PlaneGeometry(.46, .46);
  const bodyM = solid('#1b3a72', { emissive: '#0f2a5c', emissiveIntensity: .7, roughness: .35, metalness: .3 });
  const faces = KINDS.map(([title, icon, c]) => new THREE.MeshBasicMaterial({ transparent: true, map: drawn(400, 128, (x, w, h) => {
    rr(x, 2, 2, w - 4, h - 4, 26, '#17336a'); x.strokeStyle = c; x.globalAlpha = .75; x.lineWidth = 3; x.stroke(); x.globalAlpha = 1;
    x.save(); x.translate(w - 120, 0); rr(x, 22, 26, 76, 76, 20, c); x.strokeStyle = '#0a1830'; x.fillStyle = '#0a1830'; x.lineWidth = 6; x.lineJoin = 'round'; x.lineCap = 'round'; ICONS[icon](x); x.restore();
    x.fillStyle = '#fff'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = '800 34px Heebo, sans-serif'; x.fillText(title, w - 112, 50, 250);
    rr(x, w - 232, 82, 120, 10, 5, 'rgba(255,255,255,.28)'); rr(x, w - 300, 82, 56, 10, 5, 'rgba(255,255,255,.16)');
  }) }));
  const tickMap = drawn(96, 96, (x) => { x.fillStyle = '#ffc933'; x.beginPath(); x.arc(48, 48, 44, 0, 7); x.fill(); x.strokeStyle = '#0a1830'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(28, 50); x.lineTo(43, 65); x.lineTo(69, 34); x.stroke(); });
  const tickM = new THREE.MeshBasicMaterial({ map: tickMap, transparent: true });
  return (i) => {
    const g = new THREE.Group(); const f = new THREE.Mesh(face, faces[i % faces.length]); f.position.z = .056;
    const d = new THREE.Mesh(tick, tickM); d.position.set(-W / 2 + .06, H / 2 - .04, .09); d.visible = false; g.add(new THREE.Mesh(body, bodyM), f, d);
    g.userData.done = (k) => { d.visible = k > .01; d.scale.setScalar(Math.max(.001, k)); }; return g;
  };
}

// ───────── דגי זהב לסיום, הזנב מתנופף בשיידר ─────────
function school(g, n, r0, r1) {
  const body = new THREE.SphereGeometry(.5, 12, 8); body.scale(.34, .56, 1);
  const tri = (a) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); b.computeVertexNormals(); return b; };
  const parts = [body.toNonIndexed(), tri([0, 0, -.4, 0, .46, -1.02, 0, .04, -.8, 0, 0, -.4, 0, .04, -.8, 0, -.46, -1.02]), tri([0, .24, .2, 0, .5, -.22, 0, .2, -.3])]; parts.forEach((x) => x.deleteAttribute('uv'));
  const time = { value: 0 }; const mat = new THREE.MeshStandardMaterial({ color: '#fff', metalness: .45, roughness: .32, side: THREE.DoubleSide, emissive: '#b85f00', emissiveIntensity: .55 });
  mat.onBeforeCompile = (s) => { s.uniforms.uT = time; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3][0]*1.7+instanceMatrix[3][1]*2.3;\ntransformed.x+=sin(uT*9.+ph*.2+position.z*3.2)*.2*smoothstep(.45,-1.,position.z);'); };
  const m = new THREE.InstancedMesh(mergeGeometries(parts), mat, n); m.frustumCulled = false; g.add(m); const r = rng(31); const C = new THREE.Color();
  const d = Array.from({ length: n }, (_, i) => { m.setColorAt(i, C.set([GOLD, '#ff9a2e', PALE, '#ff7a1a'][i % 4])); const q = r(); return { r: r0 + q * r1, a: r() * 6.283, y: (r() - .5) * (2 + q * 6), v: .75 + r() * .5, q: r() * 6, s: .3 + r() * .42 }; });
  const at = (o, a, v) => v.set(Math.cos(a) * o.r, o.y + Math.sin(a * 2 + o.q) * .8 + Math.sin(a) * o.r * .22, Math.sin(a) * o.r * .8);
  const P = V(0, 0, 0); const P2 = V(0, 0, 0); const UP = V(0, 1, 0); const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const S = V(1, 1, 1);
  return (t) => { time.value = t; d.forEach((o, i) => { const a = o.a - t * .95 * o.v / Math.sqrt(o.r); at(o, a, P); at(o, a - .04, P2); M.lookAt(P2, P, UP); Q.setFromRotationMatrix(M); m.setMatrixAt(i, M.compose(P, Q, S.setScalar(o.s))); }); m.instanceMatrix.needsUpdate = true; };
}

const ease = (v) => smooth(v, 0, 1);

// ───────── תחנה 1: טבעת משימות סביב מסך המערכת שבפתיח ─────────
function hero(g, card, small) {
  const n = small ? 12 : 22; const ring = new THREE.Group(); ring.rotation.set(.5, 0, -.24); g.add(glow(BLUE, 34, .34), glow(GOLD, 15, .22), ring);
  const R = small ? 5.4 : 6.3;
  [[1, BLUE, 1.5, .022], [1.16, GOLD, 1.1, .014], [.84, CY, .9, .012]].forEach(([s, c, k, w]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R * s, w, 8, 200), neon(c, k)); m.rotation.x = Math.PI / 2; ring.add(m); });
  const beads = [0, 1, 2, 3, 4].map((i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 12), neon(i % 2 ? CY : PALE, 4)); ring.add(b); return b; });
  const list = Array.from({ length: n }, (_, i) => { const c = card(i); ring.add(c); return c; });
  const inv = ring.quaternion.clone().invert(); const Q = new THREE.Quaternion(); const E = new THREE.Euler();
  return ({ t, intro }) => {
    list.forEach((c, i) => {
      const q = ease(intro * 1.7 - i / n * .7); const a = i / n * 6.283 + t * .1 + (1 - q) * 2.4; const r = R * (i % 2 ? 1.08 : .95) * lerp(2.3, 1, q);
      c.position.set(Math.cos(a) * r, Math.sin(t * .8 + i * 1.9) * .28 + (i % 3 - 1) * .5, Math.sin(a) * r);
      E.set(Math.sin(t * .5 + i) * .14, -Math.cos(a) * .55, Math.sin(t * .4 + i * 2) * .1); c.quaternion.copy(inv).multiply(Q.setFromEuler(E));
      c.scale.setScalar(Math.max(.001, q * .95));
    });
    beads.forEach((b, i) => { const a = -t * (.5 + i * .06) + i * 1.3; b.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); });
  };
}

// ───────── תחנה 2: שלושת הפרקים. k רץ מ-0 עד 3 ─────────
function story(g, card, small) {
  const DEPTS = (small ? [['מכירות', GOLD], ['שירות', CY], ['כספים', GREEN]] : [['מכירות', GOLD], ['שירות', CY], ['הנהלה', VIO], ['כספים', GREEN], ['תפעול', CORAL]]);
  const nd = DEPTS.length; const keep = nd * 4; const n = keep + (small ? 8 : 16); const r = rng(9);
  const core = new THREE.Group(); const logo = facets(FISH, .0092, 310, 194, .42); const halo = glow(GOLD, 11, .4); const lamp = new THREE.PointLight('#ffc04a', 0, 24); lamp.position.z = 3.5;
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(3.1, .018, 8, 160), neon(GOLD, 1.6)); const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(3.5, .012, 8, 160), neon(BLUE, 1.8)); core.add(logo, halo, lamp, orbit, orbit2);
  g.add(core, floorGrid('#2a5bd0', -5.4, 110, 74, .34), glow(BLUE, 40, .26));
  const gap = 2.62; const boards = DEPTS.map(([name, c], i) => {
    const o = i - (nd - 1) / 2; const b = new THREE.Group(); b.position.set(o * gap, -1.35, Math.abs(o) * .55); b.rotation.y = -o * .13;
    const panel = new THREE.Mesh(new RoundedBoxGeometry(2.46, 4.5, .12, 3, .06), solid('#0f2650', { transparent: true, opacity: .82, emissive: '#0d2a5e', emissiveIntensity: .5 })); panel.position.z = -.14;
    const top = new THREE.Mesh(new RoundedBoxGeometry(2.46, .07, .2, 2, .03), neon(c, 2)); top.position.y = 2.28;
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .5), new THREE.MeshBasicMaterial({ transparent: true, map: drawn(380, 100, (x, w, h) => { x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 62px Heebo, sans-serif'; x.fillText(name, w / 2, h / 2 + 4); }) })); tag.position.set(0, 1.82, .02);
    b.add(panel, top, tag); g.add(b); const d = Math.abs(o) * .55; const s = stream([V(0, 2.6, 0), V(o * gap * .35, 2.15, .9), V(o * gap * .95, 1.9, d + .4), V(o * gap, .95, d)], c, { pulses: 3, r: .026, k: 1.7, speed: .4 }); g.add(s); return { b, s, i };
  });
  const cards = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / nd); const c = card(row * 3 + i % nd); g.add(c); const o = i % nd - (nd - 1) / 2; const a = r() * 6.283; const rad = Math.sqrt(r());
    const home = i < keep ? V(o * gap, -.34 - row * .88, Math.abs(o) * .55 + .02) : null;
    return { c, i, home, o, a: V(Math.cos(a) * rad * (small ? 4 : 6.2), (r() - .5) * 8.2, (r() - .5) * 8 - 1), ra: [(r() - .5) * 1.1, (r() - .5) * 1.3, (r() - .5) * 1.2], ph: r() * 6 };
  });
  const P = V(0, 0, 0);
  return ({ t, k }) => {
    logo.userData.assemble(clamp((k - .34) * 5.5, 0, 9)); const on = smooth(k, .4, .95); const up = smooth(k, 1.3, 1.85);
    logo.visible = k > .36; logo.rotation.y = Math.sin(t * .6) * .42; core.position.y = lerp(.1, 3.35, up); core.scale.setScalar(lerp(1, .52, up)); halo.material.opacity = on * lerp(1, .6, up) * (.42 + Math.sin(t * 2.4) * .05); lamp.intensity = on * lerp(30, 7, up);
    orbit.scale.setScalar(Math.max(.001, outExpo(on))); orbit.rotation.set(1.25 + Math.sin(t * .4) * .1, t * .2, 0); orbit2.scale.copy(orbit.scale); orbit2.rotation.set(1.9, -t * .16, .5);
    boards.forEach(({ b, s, i }) => { const q = smooth(k, 1.34 + i * .045, 1.68 + i * .045); b.visible = q > .002; b.scale.set(1, Math.max(.001, q), 1); s.visible = q > .002; s.userData.run(t, smooth(k, 1.6 + i * .04, 1.95 + i * .04)); });
    cards.forEach((o) => {
      const { c, i } = o; const f = i / n; const b = ease((k - .4 - f * .22) / .42); const h = o.home ? ease((k - 1.42 - f * .26) / .36) : 0;
      const ang = f * 6.283 * 3 + t * .42; const lane = i % 3; const rad = (small ? 3.4 : 4.3) + lane * .75;
      P.set(Math.cos(ang) * rad, (lane - 1) * 1.7 + Math.sin(ang) * .9, Math.sin(ang) * rad * .9);
      c.position.set(o.a.x + Math.sin(t * .35 + o.ph) * .5, o.a.y + Math.cos(t * .3 + o.ph) * .45, o.a.z).lerp(P, b);
      let sc = 1; const away = 1 - b;
      if (o.home) { c.position.lerp(o.home, h); c.position.z += Math.sin(h * Math.PI) * 1.6; } else { const z = ease((k - 1.02 - (f - keep / n) * .9) / .3); P.set(0, core.position.y, .2); c.position.lerp(P, z); sc = 1 - z; }
      c.rotation.set((o.ra[0] + Math.sin(t * .3 + o.ph) * .18) * away, (o.ra[1] + Math.cos(t * .26 + o.ph) * .2) * away - o.o * .13 * h - Math.cos(ang) * .35 * b * (1 - h), o.ra[2] * away);
      c.scale.setScalar(Math.max(.001, sc * lerp(.92, .98, h))); c.visible = sc > .01; c.userData.done(o.home ? outBack(clamp((k - 1.82 - f * .3) / .16)) : 0);
    });
  };
}

// ───────── תחנה 3: מסדרון. כל שער עובר את המצלמה בין סקשן לסקשן ─────────
function hall(g, card, small, aspect) {
  const hh = 6.4; const hw = hh * aspect; const len = GATES * STEP;
  const frame = (a, b, q, s) => s.moveTo(-a + q, -b).lineTo(a - q, -b).quadraticCurveTo(a, -b, a, -b + q).lineTo(a, b - q).quadraticCurveTo(a, b, a - q, b).lineTo(-a + q, b).quadraticCurveTo(-a, b, -a, b - q).lineTo(-a, -b + q).quadraticCurveTo(-a, -b, -a + q, -b);
  const s = new THREE.Shape(); frame(hw, hh, 1.5, s); const hole = new THREE.Path(); frame(hw - .07, hh - .07, 1.44, hole); s.holes.push(hole); const geo = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 10 });
  // שער רחוק חלש ומתחזק כשמתקרבים, כדי שהטקסט במרכז יישאר נקי
  const cols = [BLUE, GOLD, CY]; const gates = Array.from({ length: GATES }, (_, i) => { const m = new THREE.Mesh(geo, neon(cols[i % 3], 1.5, { transparent: true })); m.position.z = -i * STEP; g.add(m); return m; });
  const floor = floorGrid('#2a5bd0', -hh - .1, 230, 150, .3); floor.position.z = -len / 2; g.add(floor);
  const runs = [[-1, -1, BLUE], [1, -1, GOLD], [1, 1, CY], [-1, 1, VIO]].map(([x, y, c], i) => { const st = stream([0, .25, .5, .75, 1].map((u) => V(x * (hw - .9), y * (hh - .9) + Math.sin(u * 9 + i) * .4, 20 - u * (len + 40))), c, { pulses: small ? 5 : 9, r: .028, k: 1.4, pr: .1, speed: .05 }); g.add(st); return st; });
  const n = small ? 14 : 34; const list = Array.from({ length: n }, (_, i) => { const c = card(i * 5); const side = i % 2 ? 1 : -1; c.position.set(side * (hw - .2), ((i >> 1) % 3 - 1) * 2.9, -6 - (i >> 1) * (len / (n / 2))); c.rotation.y = -side * .95; c.scale.setScalar(1.35); c.userData.done(1); g.add(c); return { c, side }; });
  return ({ t, z }) => { runs.forEach((r) => r.userData.run(t, 1)); gates.forEach((m) => { m.material.opacity = lerp(.9, .1, smooth(z - HALL - m.position.z, 12, 34)); }); list.forEach(({ c, side }, i) => { const d = z - HALL - c.position.z; c.scale.setScalar(Math.max(.001, 1.35 * (1 - smooth(d, 11, 16)))); c.visible = d < 16 && d > 0; c.position.x = side * (hw - .2 + Math.sin(t * .6 + i) * .2); }); };
}

// ───────── תחנה 4: הסיום, להקת דגי זהב סביב הכיתוב שבתחתית הדף ─────────
function finale(g, small) {
  const l = new THREE.PointLight('#ffc04a', 24, 28); l.position.set(2, 2, 10); g.add(glow(GOLD, 26, .22), glow(BLUE, 46, .26), l); const swim = school(g, small ? 90 : 260, 4.4, 10);
  return ({ t }) => swim(t);
}

const backdrop = () => drawn(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#143a6c'); g.addColorStop(.45, '#0d2040'); g.addColorStop(1, '#081226'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const shape = (a) => clamp(a, .62, 2.1);

// els: { canvas, side, flat, top, story, contact }
export async function start(els, { onFail } = {}) {
  const root = document.documentElement; const small = innerWidth < 1024; const { canvas } = els;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: small, powerPreference: 'high-performance' });
  try { await Promise.race([Promise.all([document.fonts.load('900 60px Heebo', 'אב'), document.fonts.load('800 34px Heebo', 'אב')]), new Promise((r) => setTimeout(r, 2500))]); } catch { /* גופן המערכת */ }
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.4 : 1.5);
  const scene = new THREE.Scene(); scene.background = backdrop(); scene.fog = new THREE.FogExp2('#0a1934', .0175); renderer.toneMapping = THREE.NeutralToneMapping;
  scene.add(new THREE.HemisphereLight('#cfe0ff', '#0a1430', 1.6)); const sun = new THREE.DirectionalLight('#fff3d6', 2); sun.position.set(4, 8, 10); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(42, 1, .1, 150); let composer; let bloom;
  if (!small) { composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 4 })); composer.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .5, .7, 1); composer.addPass(bloom); composer.addPass(new OutputPass()); }
  const chapters = [...els.story.querySelectorAll('.sticky')];
  const card = cardKit(); const aspect0 = shape(innerWidth / innerHeight);
  const place = (z) => { const g = new THREE.Group(); g.position.z = z; scene.add(g); return g; };
  const gH = place(0); const gS = place(STORY); const gC = place(HALL); const gE = place(END);
  const uH = hero(gH, card, small); const uS = story(gS, card, small); const uC = hall(gC, card, small, aspect0); const uE = finale(gE, small);
  // אבק זוהר לאורך המסלול
  const N = small ? 900 : 2400; const p = new Float32Array(N * 3); const col = new Float32Array(N * 3); const r = rng(5); const dc = [PALE, BLUE, GOLD, CY];
  for (let i = 0; i < N; i++) { p.set([(r() - .5) * 60, (r() - .5) * 36, 22 + r() * (END - 44)], i * 3); hdr(dc[i % 4], .5 + r() * 1.4).toArray(col, i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(p, 3)); dg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .2, map: soft(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); dust.frustumCulled = false; scene.add(dust);

  // ציוני דרך: מיקום גלילה => מצלמה [x, y, מרחק], מבט, הזזה לצד, כהות (צד, מלאה). lin = מהירות אחידה
  let keys = []; let vw = 0; let vh = 0; let far = 1; let sT = 0; let sB = 1; let eT = 0; let hB = 0;
  function measure() {
    const box = (e) => { const b = e.getBoundingClientRect(); return [b.top + scrollY, b.height]; };
    const [, hH] = box(els.top); const [st, sh] = box(els.story); const [ct] = box(els.contact); sT = st; sB = sh / 3; hB = hH; eT = ct - vh * .7; const sE = st + sh - vh;
    const K = (y, z, c, l, o, a, b, lin) => ({ y, c: [c[0], c[1], z + c[2] * (c[2] > 9 ? far : 1)], l: [l[0], l[1], z + l[2]], o, a, b, lin });
    const sd = small ? 0 : 1; const dim = small ? .66 : .5;
    keys = [
      K(0, 0, [0, 1.4, 18.5], [0, .1, 0], .235 * sd, 1, small ? .42 : 0),
      K(Math.max(hH - vh * .9, hH * .3), 0, [1.5, small ? -1 : -3, 16], [0, small ? -1 : -3, 0], .22 * sd, 1, small ? .42 : 0),
      K(st - vh * .05, STORY, [-3, 1.6, 17.5], [0, 0, 0], .185, 1, 0),
      K(st + sB * .5, STORY, [1.5, .6, 15.5], [0, 0, 0], .185, 1, 0),
      K(st + sB * 1.1, STORY, [2.6, .5, 14.5], [0, .1, 0], .185, 1, 0),
      K(st + sB * 1.95, STORY, [-1.2, 1.5, small ? 18.5 : 20.5], [0, .15, 0], small ? .185 : .205, 1, 0),
      K(sE, STORY, [.6, 1.1, small ? 17.7 : 19.8], [0, .15, 0], small ? .185 : .205, 1, 0),
      K(sE + vh * .55, STORY, [0, 8.5, 5], [0, 1, -20], .05, .4, .3),
      K(sE + vh * 1.1, HALL, [0, .6, 15], [0, 0, -10], 0, 0, dim, true),
      K(eT - vh * .5, HALL, [0, 0, -(GATES - 1) * STEP - 4], [0, 0, -(GATES - 1) * STEP - 40], 0, 0, dim),
      K(ct + vh * .1, END, [-2, 1, 20], [0, 0, 0], 0, 0, .2),
      K(root.scrollHeight - vh, END, [1, -1, 16.5], [0, 0, 0], 0, 0, .1),
    ];
    for (let i = 1; i < keys.length; i++) keys[i].y = Math.max(keys[i].y, keys[i - 1].y + 1);
  }

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }; let paused = false; let y = scrollY; let t = 0; let pace = 1; let last = 0; let born = 0; let raf = 0; let cost = 0; let count = 0; let dead = false; let n = 0;
  const look = V(0, 0, 0); const mix = (a, b, e, i) => lerp(a[i], b[i], e);
  const lively = () => y < sT + sB * 3 || y > eT;
  const wake = () => { if (!raf && !dead && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function size() {
    vw = innerWidth; vh = canvas.clientHeight || innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); composer?.setPixelRatio(dpr); composer?.setSize(vw, vh); bloom?.resolution.set(vw / 2, vh / 2);
    cam.aspect = vw / vh; far = small ? (vw < 600 ? 1.28 : 1.1) : Math.max(1, 1.66 / cam.aspect); gC.scale.x = shape(cam.aspect) / aspect0; measure(); wake();
  }
  function frame(now) {
    raf = 0; if (dead || document.hidden) return; const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 0, .05);
    // התאמת חדות למחשב חלש
    if (raw > 0 && raw < .5) { cost += raw; if (++count === 50) { if (cost / 50 > .03 && dpr > .75) { dpr = Math.max(.75, dpr * .82); size(); } count = 0; cost = 0; } }
    const target = scrollY; y += (target - y) * (1 - Math.exp(-dt * 5)); if (Math.abs(target - y) < .4) y = target;
    // בפתיח, בסיפור ובסיום הסצנה חיה. בסקשנים של התוכן היא נרגעת ונעצרת כשמפסיקים לגלול
    const live = !paused && lively(); pace += ((!paused && (live || y !== target) ? 1 : 0) - pace) * (1 - Math.exp(-dt * 3)); if (pace < .01) pace = 0; t += dt * pace; born += dt;
    let i = 0; while (i < keys.length - 2 && y >= keys[i + 1].y) i++; const a = keys[i]; const b = keys[i + 1]; const f = clamp((y - a.y) / (b.y - a.y)); const e = a.lin ? f : f * f * (3 - 2 * f);
    mouse.sx = lerp(mouse.sx, mouse.x, .05); mouse.sy = lerp(mouse.sy, mouse.y, .05);
    cam.position.set(mix(a.c, b.c, e, 0) + Math.sin(t * .22) * .35 + mouse.sx * 1.5, mix(a.c, b.c, e, 1) + Math.cos(t * .19) * .2 - mouse.sy, mix(a.c, b.c, e, 2)); look.set(mix(a.l, b.l, e, 0), mix(a.l, b.l, e, 1), mix(a.l, b.l, e, 2));
    const o = lerp(a.o, b.o, e); cam.setViewOffset(vw, vh, small ? 0 : vw * o, small ? vh * o * .86 : 0, vw, vh); cam.lookAt(look); cam.updateProjectionMatrix();
    els.side.style.opacity = lerp(a.a, b.a, e).toFixed(3); els.flat.style.opacity = lerp(a.b, b.b, e).toFixed(3);
    const z = cam.position.z; const st = { t, z, intro: clamp(born / 2.6), k: clamp((y - sT) / sB, 0, 3) };
    gH.visible = z > -10; gS.visible = z < 22 && z > STORY - 6 && y > hB * .2; gC.visible = z < STORY + 14 && z > END + 22; gE.visible = z < END + 75;
    if (gH.visible) uH(st); if (gS.visible) uS(st); if (gC.visible) uC(st); if (gE.visible) uE(st); dust.position.y = Math.sin(t * .1) * .8;
    // הטקסט של פרק שהסתיים נמוג לפני שהוא עולה על הסצנה
    if (gS.visible) chapters.forEach((c, n2) => { c.style.opacity = (1 - clamp((target - (sT + (n2 + 1) * sB - vh)) / (vh * .3))).toFixed(3); });
    if (composer) composer.render(dt); else renderer.render(scene, cam);
    if (!n++) root.classList.add('cine-ready');
    const moving = Math.abs(mouse.sx - mouse.x) + Math.abs(mouse.sy - mouse.y) > .004; if (live || pace > 0 || y !== target || born < 3 || moving) raf = requestAnimationFrame(frame);
  }
  const onMove = (ev) => { if (ev.pointerType === 'mouse' && !paused) { mouse.x = ev.clientX / vw - .5; mouse.y = ev.clientY / vh - .5; if (lively()) wake(); } };
  const onLost = () => { stop(); onFail?.(); };
  const ro = new ResizeObserver(() => { measure(); wake(); });
  function stop() {
    if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('scroll', wake); removeEventListener('resize', size); removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', wake); canvas.removeEventListener('webglcontextlost', onLost); root.classList.remove('cine-ready'); chapters.forEach((c) => { c.style.opacity = ''; }); renderer.dispose();
  }
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', size); addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', wake); canvas.addEventListener('webglcontextlost', onLost);
  size(); ro.observe(els.story.parentElement);
  return { stop, setPaused(v) { paused = v; if (v) { mouse.x = 0; mouse.y = 0; } wake(); }, stats: () => ({ frames: n, dpr, y, target: scrollY, small }) };
}
