// ------------------------------------------------------------ props (all take the parent group and a position)
let leafAlpha = null;
function leafCards(g, x, y, z, r, color) {
  g.updateMatrix(); const o = new THREE.Object3D();
  for (let i = 0; i < 6; i++) { o.position.set(x, y, z); o.rotation.set((rnd() - 0.5) * 1.3, i * 0.55 + rnd() * 0.3, (rnd() - 0.5) * 0.8); o.scale.setScalar(r * 2.1); o.updateMatrix(); leafItems.push([new THREE.Matrix4().multiplyMatrices(g.matrix, o.matrix), color]); }
}
function fence(p, x, z, len, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c2 = cv.getContext('2d'); c2.fillStyle = '#000'; c2.fillRect(0, 0, 128, 128); c2.strokeStyle = '#fff'; c2.lineWidth = 7; c2.beginPath(); c2.moveTo(0, 0); c2.lineTo(128, 128); c2.moveTo(0, 128); c2.lineTo(128, 0); c2.moveTo(-64, 64); c2.lineTo(64, 192); c2.moveTo(64, -64); c2.lineTo(192, 64); c2.moveTo(64, 192); c2.lineTo(192, 64); c2.moveTo(-64, 64); c2.lineTo(64, -64); c2.stroke();
  const at = new THREE.CanvasTexture(cv); at.wrapS = at.wrapT = THREE.RepeatWrapping; at.repeat.set(len / 0.45, 1.7 / 0.45);
  const wire = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.7), new THREE.MeshStandardMaterial({ color: 0x9aa4b4, metalness: 0.7, roughness: 0.35, alphaMap: at, alphaTest: 0.4, side: THREE.DoubleSide })); wire.position.set(len / 2, 0.95, 0); wire.castShadow = true; wire.userData.noAO = true; g.add(wire);
  for (let i = 0; i <= Math.ceil(len / 2); i++) put(g, rb(0.08, 1.9, 0.08, 0.02, mat(0x4a4f5c, { metalness: 0.5 })), Math.min(i * 2, len), 0.95, 0);
  put(g, rb(len, 0.06, 0.06, 0.02, mat(0x4a4f5c, { metalness: 0.5 })), len / 2, 1.9, 0); return g;
}
function tree(p, x, z, era, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  put(g, cyl(0.12, 0.17, 2.2, 8, mat(0x6b4a34)), 0, 1.1, 0);
  const lc = era === 'future' ? [0x4fae96, 0x62c7a8, 0x7ad6b8] : era === 'sparta' ? [0x7f8f5a, 0x95a46c, 0x6a7a4a] : [0x6aa85a, 0x80bb68, 0x5c9a4e];
  [[0, 2.9, 0, 1.15], [0.55, 2.5, 0.25, 0.8], [-0.5, 2.55, -0.2, 0.85]].forEach(([a, b, c, r], i) => { put(g, ball(r * 0.8, mat(lc[i % 3], { roughness: 0.9 })), a, b, c); leafCards(g, a, b, c, r * 1.15, lc[(i + 1) % 3]); });
  return g;
}
function lamp(p, x, z, era, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  put(g, cyl(0.06, 0.08, 4.2, 8, mat(0x2a2f3c, { metalness: 0.3 })), 0, 2.1, 0);
  const m = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: era === 'future' ? 0xb8f6ff : 0xffd79a, emissiveIntensity: 0.2 });
  glowMats.lamps.push(m); put(g, rb(0.5, 0.18, 0.5, 0.08, m), 0, 4.25, 0);
  if (o.light) { const L = new THREE.PointLight(era === 'future' ? 0xb8f6ff : 0xffd79a, 0, 22, 1.6); L.userData.base = o.light; L.position.set(0, 4.0, 0); g.add(L); pointLights.push(L); }
  return g;
}
function car(p, x, z, ry, color) {
  const g = new THREE.Group(); g.position.set(x, -0.22, z); g.rotation.y = ry; p.add(g);
  put(g, rb(1.9, 0.75, 4.2, 0.32, mat(color, { roughness: 0.4, metalness: 0.2 })), 0, 0.72, 0);
  put(g, rb(1.7, 0.6, 2.2, 0.28, mat(0x2b3550, { roughness: 0.25 })), 0, 1.3, -0.1);
  for (const sx of [-1, 1]) for (const sz of [-1.3, 1.35]) { const w = cyl(0.38, 0.38, 0.28, 14, mat(0x15171c)); w.rotation.z = Math.PI / 2; put(g, w, sx * 0.95, 0.38, sz); }
  return g;
}
function pod(p, x, z, color = 0x232a44) {                // a future hover vehicle
  const g = new THREE.Group(); g.position.set(x, 0.9, z); p.add(g);
  put(g, rb(1.9, 0.7, 4.0, 0.34, mat(color, { roughness: 0.25, metalness: 0.5 })), 0, 0, 0);
  put(g, rb(1.5, 0.45, 1.8, 0.22, mat(0x0c1224, { roughness: 0.1, metalness: 0.6 })), 0, 0.5, -0.2);
  const n = glow(0x59ffe0); glowMats.neon.push(n); const s = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 3.6), n); s.position.y = -0.38; g.add(s);
  const n2 = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xff5ec8, emissiveIntensity: 2 }); put(g, rb(1.2, 0.08, 0.06, 0.02, n2), 0, 0.05, 2.02);
  return g;
}
function drone(p, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  put(g, ball(0.28, mat(0xe9eef6, { roughness: 0.3 })), 0, 0, 0);
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 20), mat(0x39425c)); t.rotation.x = Math.PI / 2; g.add(t);
  put(g, ball(0.07, glow(0x59ffe0)), 0, -0.2, 0.22); g.userData.drone = true; g.userData.y0 = y;
  return g;
}
function table(p, x, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  put(g, cyl(0.7, 0.7, 0.07, 24, mat(o.color || 0x6a4632)), 0, 0.98, 0); put(g, cyl(0.07, 0.07, 0.95, 10, mat(0x2c2c33)), 0, 0.5, 0); put(g, cyl(0.36, 0.42, 0.06, 18, mat(0x2c2c33)), 0, 0.04, 0);
  for (const [cx, cz] of [[-0.25, 0.1], [0.28, -0.15]]) { put(g, cyl(0.1, 0.08, 0.16, 12, mat(0xf6f1e8)), cx, 1.1, cz); }
  put(g, cyl(0.06, 0.06, 0.2, 10, mat(0xe9a24a)), 0.0, 1.12, 0.3);
  for (const a of [0.7, 3.8]) chair(g, Math.cos(a) * 1.05, Math.sin(a) * 1.05, a + Math.PI / 2);
  if (o.umbrella !== false) { put(g, cyl(0.03, 0.03, 2.5, 8, mat(0x3a3f4c)), 0, 1.25, 0); const um = put(g, new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.45, 16, 1, true), new THREE.MeshStandardMaterial({ color: o.ucol || pick([0xd9553f, 0x3f7fb8, 0xe0b040, 0x4aa07a]), roughness: 0.8, side: THREE.DoubleSide })), 0, 2.55, 0); um.castShadow = true; }
  return g;
}
function chair(p, x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  put(g, rb(0.5, 0.08, 0.5, 0.04, mat(0x8a5a3a)), 0, 0.55, 0); put(g, rb(0.5, 0.55, 0.07, 0.04, mat(0x8a5a3a)), 0, 0.85, -0.23);
  for (const a of [-1, 1]) for (const b of [-1, 1]) put(g, cyl(0.03, 0.03, 0.55, 6, mat(0x3a2a20)), a * 0.2, 0.27, b * 0.2);
}
function sign(p, x, y, z, ry, lines, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const w = o.w || 3.2, h = o.h || 1.0;
  put(g, rb(w, h, 0.14, 0.12, mat(0x10131f, { roughness: 0.5 })), 0, 0, 0);
  const t = textTex(lines.map(lineObj), { w: 512, h: Math.round(512 * h / w), size: o.size || 76, size2: 44, color: o.color || '#7ff7e0' });
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.86), m); pl.position.z = 0.08; g.add(pl);
  return g;
}
function poster(p, x, y, z, ry, lines, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const w = o.w || 2.2, h = o.h || 3.0;
  put(g, rb(w + 0.3, h + 0.3, 0.16, 0.1, mat(0x0b1018, { roughness: 0.4 })), 0, 0, 0);
  const t = textTex(lines.map(lineObj), { w: 512, h: Math.round(512 * h / w), size: o.size || 66, size2: 36, color: o.color || '#e9fff8', bg: o.bg || '#0c1a1a' });
  const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); pl.position.z = 0.09; g.add(pl);
  if (o.trim !== false) { const n = glow(o.trimColor || 0x59ffe0); glowMats.neon.push(n); const e = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.12, h + 0.12), n); e.position.z = 0.085; g.add(e); }
  return g;
}
function flowers(p, x, z, ry = 0, n = 1) {
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(); g.position.set(x + i * 0.55, 0.12, z + (i % 2) * 0.2); g.rotation.set(0, ry + i, -1.2); p.add(g);
    const c = cyl(0.04, 0.2, 0.55, 10, mat(0xe0a060)); c.position.y = 0.2; put(g, c);
    [[0xd7263d, 0.02, 0.5], [0xf4b942, -0.1, 0.52], [0xf6d6e4, 0.1, 0.48], [0xd7263d, 0, 0.6]].forEach(([col, dx, y], j) => put(g, ball(0.1, mat(col, { roughness: 0.6 })), dx, y, (j % 2) * 0.05));
    for (let j = 0; j < 3; j++) { const l = ball(0.1, mat(0x4f8f46)); l.scale.set(0.5, 1.6, 0.3); put(g, l, (j - 1) * 0.1, 0.4, 0.07); }
  }
}
function candles(p, x, z, n = 4) {
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(); g.position.set(x + (i % 3) * 0.3 - 0.3, 0, z + ((i * 7) % 3) * 0.2); p.add(g);
    put(g, cyl(0.07, 0.07, 0.3, 12, mat(0xf4efe4)), 0, 0.15, 0);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), glow(0xffb45a)); f.scale.y = 1.5; f.position.y = 0.36; f.userData.flame = i; g.add(f);
  }
  const L = new THREE.PointLight(0xffb45a, 0, 9, 1.8); L.userData.base = 0.4 * n; L.position.set(x, 0.6, z + 0.4); p.add(L); pointLights.push(L);
}
function bench(p, x, z, ry, len = 1.9) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  // seat top 0.29 m: these people have short legs, so their feet reach the ground
  const wood = mat(0x8a5a3a), iron = mat(0x2a2f3c, { roughness: 0.5, metalness: 0.5 }); for (const z of [-0.24, -0.05, 0.14]) put(g, rb(len, 0.05, 0.18, 0.015, wood), 0, 0.265, z); for (const y of [0.5, 0.7, 0.9]) put(g, rb(len, 0.14, 0.05, 0.015, wood), 0, y, -0.36);
  for (const s of [-len / 2 + 0.15, len / 2 - 0.15]) { put(g, rb(0.07, 0.24, 0.5, 0.02, iron), s, 0.12, -0.09); put(g, rb(0.07, 0.98, 0.05, 0.02, iron), s, 0.49, -0.41); }
}
function bed(p, x, z, ry, o = {}) {
  const g = new THREE.Group(); g.userData.name = 'bed'; g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  // low bed: mattress top 0.36 m, so someone can sit on its foot edge; the head end has a deep pillow under the raised head and shoulders
  const wood = mat(0x5a4636); put(g, rb(2.0, 0.16, 2.3, 0.04, wood), 0, 0.12, 0); for (const sx of [-0.9, 0.9]) for (const sz of [-1.05, 1.05]) put(g, rb(0.1, 0.06, 0.1, 0.02, wood), sx, 0.03, sz);
  put(g, rb(1.9, 0.14, 2.14, 0.06, mat(0xe9e3da)), 0, 0.27, 0.04); put(g, rb(1.94, 0.05, 1.45, 0.024, mat(o.blanket || 0x5b6fb0)), 0, 0.345, 0.4); put(g, rb(1.94, 0.055, 0.2, 0.025, mat(0xf4f0ea)), 0, 0.35, -0.36); put(g, rb(2.0, 0.95, 0.1, 0.04, wood), 0, 0.5, -1.17);
  for (const sx of [-0.48, 0.48]) put(g, rb(0.8, 0.1, 0.42, 0.05, mat(0xf4f0ea)), sx, 0.385, -0.86);
}
function nightstand(p, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  put(g, rb(0.7, 0.65, 0.6, 0.08, mat(0x6a4a36)), 0, 0.33, 0);
  put(g, cyl(0.05, 0.1, 0.3, 10, mat(0xf2e8d4)), 0, 0.8, 0); const sh = cyl(0.2, 0.3, 0.3, 14, glow(0xffd9a0)); glowMats.neon.push(sh.material); put(g, sh, 0, 1.05, 0);
  const L = new THREE.PointLight(0xffd9a0, 0, 12, 1.6); L.userData.base = 2.2; L.position.set(0, 1.1, 0); g.add(L); pointLights.push(L);
}
function plant(p, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); put(g, cyl(0.28, 0.2, 0.5, 12, mat(0xb86f4e)), 0, 0.25, 0); put(g, ball(0.5, mat(0x5aa05a, { roughness: 0.9 })), 0, 0.85, 0); put(g, ball(0.34, mat(0x72b66a, { roughness: 0.9 })), 0.25, 1.15, 0.1); }

const PROPS = { tree: (p, d) => tree(p, d.at[0], d.at[1], d.era || 'past', d.scale || 1), lamp: (p, d) => lamp(p, d.at[0], d.at[1], d.era || 'past', { light: d.light }),
  car: (p, d) => car(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180, d.color || 0xc35a4a), pod: (p, d) => pod(p, d.at[0], d.at[1], d.color), drone: (p, d) => drone(p, d.at[0], d.at[2] ?? 3, d.at[1]),
  town: townProp, fortress: fortressProp, camp: campProp, debris: debrisProp, stonewall: stonewallProp, door: (p, d) => door(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180, d), board: (p, d) => board(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180, d.lines || [d.text || ''], d), desk: (p, d) => desk(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180), shield: (p, d) => lambdaShield(p, d.at[0], d.at[2] ?? 1.2, d.at[1], (d.rot || 0) * Math.PI / 180, d.scale || 1), brazier: (p, d) => brazier(p, d.at[0], d.at[1], d), banner: (p, d) => banner(p, d.at[0], d.at[1], d.h || 4.2), dummy: (p, d) => dummy(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180), table: (p, d) => table(p, d.at[0], d.at[1], d), chair: (p, d) => chair(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180), bench: (p, d) => bench(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180),
  sign: (p, d) => sign(p, d.at[0], d.at[2] ?? 3, d.at[1], (d.rot || 0) * Math.PI / 180, d.lines || [d.text || ''], d), poster: (p, d) => poster(p, d.at[0], d.at[2] ?? 1.8, d.at[1], (d.rot || 0) * Math.PI / 180, d.lines || [d.text || ''], d),
  flowers: (p, d) => flowers(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180, d.n || 1), candles: (p, d) => candles(p, d.at[0], d.at[1], d.n || 4), bed: (p, d) => bed(p, d.at[0], d.at[1], (d.rot || 0) * Math.PI / 180, d),
  nightstand: (p, d) => nightstand(p, d.at[0], d.at[1]), fence: (p, d) => fence(p, d.at[0], d.at[1], d.len || 6, (d.rot || 0) * Math.PI / 180), water: (p, d) => waterBody(p, d.at[0], d.at[1], d.w || 8, d.d || 5), plant: (p, d) => plant(p, d.at[0], d.at[1], d.scale || 1) };

