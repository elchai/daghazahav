// העזרים של מנוע התלת ממד שלנו (DEV/cinematic-demos/shared/engine.js), בלי הלולאה של ההדגמות
import * as THREE from 'three';

export { THREE };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (v, a = 0, b = 1) => { const t = clamp((v - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const outExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * clamp(t)));
export const outBack = (t) => { t = clamp(t) - 1; return 1 + 2.4 * t ** 3 + 1.4 * t ** 2; };
export function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
export const hdr = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);

let softTex;
export function soft() {
  if (softTex) return softTex;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(.55, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return (softTex = new THREE.CanvasTexture(c));
}
export function glow(color, size, opacity = .5) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); if (size > 12) s.position.z = -3.5; return s;
}
export const neon = (color, k = 2, o = {}) => new THREE.MeshBasicMaterial({ color: hdr(color, k), ...o });
export const solid = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .1, ...o });

// טקסטורה מציור קנבס
export function drawn(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.direction = 'rtl'; fn(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function rr(x, a, b, w, h, r, fill) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = fill; x.fill(); }

// לוגו מקופל: פאות דו ממדיות שהופכות לגופים ונבנות מרסיסים
export function facets(list, scale, cx, cy, depth = .34) {
  const g = new THREE.Group(); const r = rng(77);
  list.forEach(({ pts, color, z = 0, glow: gl = 0 }, i) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - cx) * scale, (cy - y) * scale)));
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 2 });
    geo.translate(0, 0, -depth / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .58, metalness: .2, emissive: color, emissiveIntensity: gl }));
    m.userData = { z, i, from: new THREE.Vector3((r() - .5) * 26, (r() - .5) * 18, 4 + r() * 12), rot: new THREE.Euler(r() * 9 - 4, r() * 9 - 4, r() * 6 - 3) };
    g.add(m);
  });
  g.userData.assemble = (age) => g.children.forEach((m) => {
    const u = m.userData; const t = outExpo((age - .25 - u.i * .13) / 2.1);
    m.position.set(u.from.x * (1 - t), u.from.y * (1 - t), lerp(u.from.z, u.z, t));
    m.rotation.set(u.rot.x * (1 - t), u.rot.y * (1 - t), u.rot.z * (1 - t));
  });
  return g;
}

// קו אור עם פולסים שרצים לאורכו
export function stream(points, color, { r = .035, k = 1.6, pulses = 3, pr = .11, speed = .22 } = {}) {
  const curve = points.getPointAt ? points : new THREE.CatmullRomCurve3(points);
  const g = new THREE.Group(); const geo = new THREE.TubeGeometry(curve, 180, r, 8);
  const tube = new THREE.Mesh(geo, neon(color, k)); g.add(tube);
  const total = geo.index.count; const balls = [];
  for (let i = 0; i < pulses; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 12), neon(color, 5)); g.add(b); balls.push(b); }
  const ph = Math.random();
  g.userData.run = (t, grow = 1) => {
    geo.setDrawRange(0, Math.floor(total * grow / 48) * 48);
    balls.forEach((b, i) => { const u = (t * speed + ph + i / pulses) % 1; b.visible = u < grow && grow > .02; curve.getPointAt(u, b.position); });
  };
  g.userData.curve = curve; return g;
}
export function floorGrid(color, y, size = 70, n = 50, op = .35) {
  const g = new THREE.GridHelper(size, n, color, color); g.material.transparent = true; g.material.opacity = op; g.material.depthWrite = false; g.position.y = y; return g;
}
