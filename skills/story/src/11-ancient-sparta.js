// ------------------------------------------------------------ ancient Sparta: square, training yard, barracks hall, the narrow pass
const lambdaTex = () => ctex(256, 256, (c) => { c.fillStyle = '#9a1c1c'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#e8c860'; c.lineWidth = 22; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(128, 50); c.lineTo(70, 206); c.moveTo(128, 50); c.lineTo(186, 206); c.stroke(); c.lineWidth = 10; c.strokeStyle = '#7a1414'; c.strokeRect(10, 10, 236, 236); });
function lambdaShield(p, x, y, z, rot, s = 1, tilt = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(tilt, rot, 0); g.scale.setScalar(s); p.add(g);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), new THREE.MeshStandardMaterial({ map: lambdaTex(), roughness: 0.5, metalness: 0.2 })); face.position.z = 0.04; g.add(face);
  put(g, cyl(0.47, 0.47, 0.06, 32, mat(0xb98a3a, { metalness: 0.9, roughness: 0.3 })), 0, 0, 0).rotation.x = Math.PI / 2; const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 8, 40), mat(0xd0a040, { metalness: 0.9, roughness: 0.25 })); rim.position.z = 0.05; g.add(rim);
  return g;
}
function banner(p, x, z, h = 4.2) { const pole = cyl(0.04, 0.05, h, 8, mat(0x5a4028)); put(p, pole, x, h / 2, z); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), new THREE.MeshStandardMaterial({ map: lambdaTex(), side: THREE.DoubleSide, roughness: 0.8 })); f.position.set(x + 0.48, h - 0.9, z); p.add(f); }
function doricStoa(p, x, z, w, rot, o = {}) {         // a colonnade with steps and a terracotta roof
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; p.add(g); const H = o.h || 3.4, d = o.d || 4.2, st = surf('plaster', 3, 2, { color: 0xe8dcc0, rough: 0.95 });
  for (let i = 0; i < 3; i++) put(g, rb(w + 1.0 - i * 0.4, 0.18, d + 1.0 - i * 0.4, 0.03, st), 0, 0.09 + i * 0.18, 0);
  const n = Math.round(w / 1.8) + 1; for (let i = 0; i < n; i++) { const cx = -w / 2 + i * (w / (n - 1)); const c = cyl(0.28, 0.34, H, 18, st); c.position.set(cx, 0.54 + H / 2, d / 2 - 0.3); c.castShadow = true; g.add(c); put(g, rb(0.8, 0.16, 0.8, 0.03, st), cx, 0.54 + H + 0.08, d / 2 - 0.3); put(g, rb(0.8, 0.14, 0.8, 0.03, st), cx, 0.61, d / 2 - 0.3); }
  put(g, rb(w + 0.6, 0.5, d, 0.04, st), 0, 0.54 + H + 0.4, 0); put(g, rb(w + 0.4, H, 0.3, 0.04, surf('plaster', 3, 2, { color: o.wall || 0xd9c49a, rough: 1 })), 0, 0.54 + H / 2, -d / 2 + 0.2);
  const tile = mat(0xb4552e, { roughness: 0.85 }); for (const sx of [-1, 1]) { const rf = rb(w + 1.0, 0.14, d * 0.62, 0.02, tile); rf.position.set(0, 0.54 + H + 1.0, sx * d * 0.26); rf.rotation.x = sx * 0.42; rf.castShadow = true; g.add(rf); }
  put(g, rb(w + 1.0, 0.12, 0.2, 0.02, mat(0x8a3a1e)), 0, 0.54 + H + 1.35, 0); return g;
}
function temple(p, x, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const st = surf('plaster', 3, 2, { color: 0xf0e6d0, rough: 0.9 }), H = 4.6;
  for (let i = 0; i < 4; i++) put(g, rb(11 - i * 0.7, 0.22, 7.6 - i * 0.7, 0.03, st), 0, 0.11 + i * 0.22, 0);
  for (let i = 0; i < 6; i++) { const cx = -4.0 + i * 1.6; for (const cz of [-3.0, 3.0]) { const c = cyl(0.36, 0.42, H, 18, st); c.position.set(cx, 0.88 + H / 2, cz); c.castShadow = true; g.add(c); put(g, rb(0.96, 0.18, 0.96, 0.03, st), cx, 0.88 + H + 0.09, cz); } }
  put(g, rb(10.4, 0.7, 7.2, 0.04, st), 0, 0.88 + H + 0.45, 0); put(g, rb(6.0, H, 5.0, 0.04, surf('plaster', 2, 2, { color: 0xe8d8b8, rough: 1 })), 0, 0.88 + H / 2, 0);
  const pm = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 7.2, 3, 1), st); pm.rotation.set(0, 0, Math.PI / 2); pm.rotation.order = 'ZYX'; pm.scale.set(1, 1, 0.34); pm.position.set(0, 0.88 + H + 1.2, 0); pm.rotation.y = 0; pm.castShadow = true; g.add(pm);
  return g;
}
function dummy(p, x, z, rot = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; p.add(g); put(g, cyl(0.06, 0.07, 1.8, 8, mat(0x6a4a2a)), 0, 0.9, 0); put(g, rb(0.7, 0.14, 0.14, 0.03, mat(0x6a4a2a)), 0, 1.4, 0); put(g, rb(0.36, 0.5, 0.26, 0.08, mat(0xcaa860, { roughness: 1 })), 0, 1.2, 0); put(g, ball(0.17, mat(0xcaa860, { roughness: 1 })), 0, 1.68, 0); lambdaShield(g, 0.3, 1.2, 0.18, 0, 0.55); return g; }
function brazier(p, x, z, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); put(g, cyl(0.1, 0.14, 1.0, 8, mat(0x4a3a2a, { metalness: 0.6, roughness: 0.5 })), 0, 0.5, 0); put(g, cyl(0.42, 0.22, 0.28, 14, mat(0x3a3028, { metalness: 0.6, roughness: 0.5 })), 0, 1.06, 0);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 8), glow(0xff9a3a)); fl.position.y = 1.5; g.add(fl); glowMats.lamps.push(fl.material); const L = new THREE.PointLight(0xff9a50, 0, o.r || 9, 1.6); L.userData.base = o.light ?? 3.2; L.position.y = 1.9; g.add(L); pointLights.push(L); return g; }
function rockMass(g, x, y, z, r, sx = 1, sy = 1, sz = 1, c = 0x8a7f70) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), surf('plaster', 3, 3, { color: c, rough: 1 })); const pa = m.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const n = 1 + 0.18 * Math.sin(pa.getX(i) * 1.7 + pa.getY(i) * 2.3) * Math.cos(pa.getZ(i) * 1.9); pa.setXYZ(i, pa.getX(i) * n, pa.getY(i) * n, pa.getZ(i) * n); } m.geometry.computeVertexNormals(); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
function buildSparta(g, era, v) {
  const sand = surf('plaster', 60, 60, { color: 0xc4a574, rough: 1 }), dirt = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), sand); dirt.rotation.x = -Math.PI / 2; dirt.receiveShadow = true; g.add(dirt);
  for (let i = 0; i < 6; i++) { const mt = new THREE.Mesh(new THREE.ConeGeometry(34 + i * 6, 38 + (i % 3) * 14, 7), mat(i % 2 ? 0x7c6f60 : 0x8a7a68, { roughness: 1 })); mt.position.set(-110 + i * 44, 16, -150 - (i % 2) * 20); g.add(mt); const cap = new THREE.Mesh(new THREE.ConeGeometry(11 + i, 12, 7), mat(0xf0f0f4, { roughness: 0.9 })); cap.position.set(mt.position.x, 38 + (i % 3) * 14 - 4, mt.position.z); g.add(cap); }
  const oliveTree = (x, z, sc = 1) => tree(g, x, z, 'sparta', sc);
  if (v === 'hall') {
    const st = surf('paving', 4, 5, { color: 0x9a9080, rough: 0.9 }); ground(g, 9, 12, 0x8a8070, 0.001, 0.8, 'paving', 4, 5).position.set(0, 0.001, -1.5);
    const wl = surf('plaster', 3, 1.4, { color: 0xc9b38a, rough: 1 });
    for (const [x, y, z, w, h, d] of [[-4.5, 2.2, -1.5, 0.3, 4.4, 12], [4.5, 2.2, -1.5, 0.3, 4.4, 12], [0, 4.5, -1.5, 9.2, 0.3, 12]]) put(g, rb(w, h, d, 0.04, wl), x, y, z);
    for (const sx of [-1, 1]) put(g, rb(3.1, 4.4, 0.3, 0.04, wl), sx * 3.0, 2.2, -7.6);
    put(g, rb(3.0, 1.5, 0.3, 0.04, wl), 0, 3.7, -7.6);
    const brightd = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), new THREE.MeshBasicMaterial({ color: 0xfff1d0, toneMapped: false })); brightd.position.set(0, 1.5, -7.9); g.add(brightd);
    for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) { const c = cyl(0.26, 0.3, 4.3, 16, surf('plaster', 2, 2, { color: 0xd8c8a4, rough: 0.9 })); c.position.set(sx * 2.2, 2.15, 2.0 - i * 2.6); c.castShadow = true; g.add(c); }
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) { const bx = sx * 3.55, bz = 3 - i * 2.2; put(g, rb(1.7, 0.18, 0.8, 0.03, mat(0x6a4a2a)), bx, 0.32, bz).rotation.y = Math.PI / 2; put(g, rb(1.6, 0.14, 0.7, 0.05, mat(0xd8b860, { roughness: 1 })), bx, 0.45, bz).rotation.y = Math.PI / 2; }
    for (let i = 0; i < 5; i++) lambdaShield(g, -4.32, 2.3, 3 - i * 2.2, Math.PI / 2, 1.0); for (let i = 0; i < 5; i++) lambdaShield(g, 4.32, 2.3, 3 - i * 2.2, -Math.PI / 2, 1.0);
    for (const [x, z] of [[-1.3, 3.2], [1.3, 3.2], [-1.3, -4.6], [1.3, -4.6]]) brazier(g, x, z, { light: 2.6, r: 8 });
    put(g, rb(1.1, 0.08, 3.6, 0.02, mat(0x6a4a2a)), 0, 0.74, 0.2); for (const [dx, dz] of [[-0.45, -1.6], [0.45, -1.6], [-0.45, 1.6], [0.45, 1.6]]) put(g, rb(0.08, 0.72, 0.08, 0.01, mat(0x5a3a1a)), dx, 0.36, 0.2 + dz);
    for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) { const bw = cyl(0.13, 0.09, 0.07, 14, mat(0x4a3a2a, { roughness: 0.6 })); bw.position.set(sx * 0.3, 0.8, -1.2 + i * 0.7); g.add(bw); }
    const L = new THREE.PointLight(0xffd8a0, 0, 16, 1.4); L.userData.base = 7; L.position.set(0, 3.8, 0); g.add(L); pointLights.push(L);
    return;
  }
  if (v === 'pass') {
    ground(g, 14, 120, 0xb8a37a, 0.001, 1, 'paving', 6, 60).position.set(0, 0.001, -20);
    for (let i = 0; i < 7; i++) rockMass(g, -19 - (i % 3) * 3, 4 + i * 1.5, 14 - i * 11, 9 + (i % 3) * 2, 1.0, 1.4 + (i % 2) * 0.5, 1.4);
    for (let i = 0; i < 5; i++) rockMass(g, 15 + (i % 2) * 2, 3 + i * 0.6, 12 - i * 14, 6, 1.0, 0.9, 1.3, 0x7a7266);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x2a6a8a, roughness: 0.15, metalness: 0.2 })); sea.rotation.x = -Math.PI / 2; sea.position.set(120, -0.5, -40); g.add(sea);
    for (let i = 0; i < 70; i++) rockMass(g, -5.2 + (i % 14) * 0.8 + ((i / 14 | 0) % 2) * 0.4, 0.25 + ((i / 14) | 0) * 0.42, -12 - ((i / 14) | 0) * 0.1, 0.5, 1.3, 0.8, 1.0, 0x9a8f7e);
    for (let i = 0; i < 70; i++) { const px = -50 + (i % 14) * 10 + ((i * 37) % 7), pz = -70 - ((i / 14) | 0) * 14 - (i % 5) * 4; const tn = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.4, 6), mat(i % 3 ? 0x5a2a2a : 0x6a5a3a, { roughness: 1 })); tn.position.set(px, 1.2, pz); g.add(tn); const fd = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), glow(0xff9040)); fd.position.set(px + 2.2, 0.5, pz + 1.5); g.add(fd); glowMats.lamps.push(fd.material); }
    for (const [x, z] of [[-3.8, -5], [3.8, -5], [-3.8, 0], [3.8, 0]]) brazier(g, x, z, { light: 2.2, r: 8 });
    banner(g, -2, -8.5, 4.6); banner(g, 2, -8.5, 4.6);
    return;
  }
  // square (default) and yard share the town: stoas, a temple, olive trees, banners, dummies, braziers
  const pav = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 0.12, 40), surf('paving', 9, 9, { color: 0xd8ccb0, rough: 0.9 })); pav.position.y = 0.06; pav.receiveShadow = true; g.add(pav);
  doricStoa(g, -17, -2, 14, Math.PI / 2, { h: 3.4 }); doricStoa(g, 17, -2, 14, -Math.PI / 2, { h: 3.4 }); temple(g, 0, -27);
  for (const [x, z] of [[-9, 14], [9, 15], [-22, 12], [23, 10], [-28, -14], [28, -16], [-11, -16], [12, -17]]) oliveTree(x, z, 1.1);
  for (const [x, z] of [[-6, -6], [6, -6]]) banner(g, x, z, 4.4); banner(g, -3, 10, 4.2); banner(g, 3, 10, 4.2);
  for (const [x, z] of [[-4, 4], [4, 4]]) brazier(g, x, z, { light: 2.4 });
  if (v === 'yard') { for (let i = 0; i < 5; i++) dummy(g, -6 + i * 3, -5, 0); for (let i = 0; i < 3; i++) put(g, rb(0.2, 1.6, 0.2, 0.03, mat(0x6a4a2a)), 7 + i * 0.5, 0.8, 4).rotation.z = 0.1 * (i - 1); }
  else { for (let i = 0; i < 4; i++) put(g, cyl(0.5, 0.5, 0.7, 12, mat(0xd8b860, { roughness: 1 })), -8 + i * 1.1, 0.4, 7); }
  for (let i = 0; i < 4; i++) { const jar = cyl(0.36, 0.28, 0.8, 12, mat(0xb4552e, { roughness: 0.8 })); jar.position.set(12 + i * 0.8, 0.5, 6); g.add(jar); }
}
function buildWall(g, era, v) {
  const F = era === 'future';
  buildStreet(g, era, v);                                 // a street that ends at a wall: a memorial plaza
  put(g, rb(18.2, 7.7, 1.2, 0.2, mat(F ? 0x3a4570 : 0xc9a98a, { roughness: 0.6 })), 0, 3.65, -4.6);
  put(g, rb(12, 0.22, 7.2, 0.04, surf('paving', 4, 3, { color: F ? 0x7a8196 : 0xcfc9bb, rough: 1 })), 0, -0.105, -0.9);
  put(g, rb(40, 40, 2, 0.2, mat(F ? 0x2a3350 : 0x8a8f9a)), 0, 20, -7);
  const wf = new THREE.Mesh(new THREE.PlaneGeometry(17, 6.4), facadeMat(era, 18, 7, F ? 0x3a4570 : 0xc9a98a, 5)); wf.position.set(0, 3.95, -3.99); g.add(wf);
  for (const sx of [-5.5, 5.5]) { const n = glow(sx < 0 ? 0xff5ec8 : 0x59ffe0); glowMats.neon.push(n); const e = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 6.5), n); e.position.set(sx, 3.6, -3.98); g.add(e); }
  const d = SPEC.memorial || {};
  poster(g, 0, 2.7, -3.9, 0, d.lines || ['MISSING', { text: 'ALEX REED', color: '#7ff7e0' }, { text: 'Last seen on this street.', font: '500 ' }, { text: 'We never stopped looking.', font: '500 ' }], { w: 2.6, h: 3.4, size: 76 });
  flowers(g, -1.4, -3.3, 0.3, 3); flowers(g, 0.7, -3.2, -0.2, 3); candles(g, -0.2, -2.8, 6);
}
function buildPark(g, era, v) {
  ground(g, 120, 120, 0x78a05a, 0, 1, 'grass', 50, 50); const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 120), surf('paving', 1, 40, { color: 0xd8c8a4 })); path.rotation.x = -Math.PI / 2; path.position.y = 0.02; g.add(path);
  for (let i = 0; i < 26; i++) tree(g, (rnd() < .5 ? -1 : 1) * (5 + rnd() * 22), -rnd() * 70 + 15, era, 0.9 + rnd() * 0.7);
  waterBody(g, -11, -8, 9, 5.5); fence(g, 7, -2, 10, -Math.PI / 2 + 0.2); bench(g, 2.4, -4, -Math.PI / 2); bench(g, -2.4, -9, Math.PI / 2); lamp(g, 2.6, -12, era, { light: 40 }); lamp(g, -2.6, 2, era, { light: 40 });
  // instanced foliage and world dressing: meadow grass with flowers, hedges, reeds and rocks at the pond, lily pads, path edging, a picnic
  const bc = newCtx(false), inPond = (x, z, m = 0) => x > -16 - m && x < -6 + m && z > -11 - m && z < -5 + m;
  grassField(g, -34, -64, 34, 14, 14000, { avoid: (x, z) => Math.abs(x) < 1.9 || inPond(x, z, 0.8) || (x > 2 && x < 12 && z > -3 && z < -1), flowers: 0.07 });
  grassField(g, -16.6, -11.6, -5.4, -4.4, 700, { h: 2.1, colors: [0x6a9a4a, 0x7aa655, 0x5d8c44], avoid: (x, z) => inPond(x, z, 0.1) || (x > -15.2 && x < -6.8 && z > -10.4 && z < -5.6) });
  grassField(g, -2.6, -40, 2.6, 8, 900, { h: 0.8, flowers: 0.35, avoid: (x) => Math.abs(x) < 1.7 || Math.abs(x) > 2.5 });
  for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, rr = 1; const x = (rnd() < 0.5 ? -1 : 1) * (4 + rnd() * 24), z = -rnd() * 60 + 10; if (inPond(x, z, 1)) continue; const sc = 0.5 + rnd() * 0.7; bc.bush.add(x, sc * 0.55, z, sc * 1.2, sc * 0.85, sc * 1.1, a, pick([0x4f8a3c, 0x62a04a, 0x3e7a34, 0x6aa85a])); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x = -11 + Math.cos(a) * 5.6 * (0.95 + rnd() * 0.15), z = -8 + Math.sin(a) * 3.6 * (0.95 + rnd() * 0.2), sc = 0.22 + rnd() * 0.4; bc.rock.add(x, sc * 0.35, z, sc * 1.3, sc * 0.8, sc, rnd() * 6, pick([0x8a8d92, 0x74777c, 0x9a9690, 0x6a6e74])); }
  for (let z = 12; z > -60; z -= 0.8) for (const sx of [-1, 1]) bc.rock.add(sx * 1.62, 0.04, z, 0.28, 0.1, 0.34, rnd() * 3, 0xb9b0a0);
  const pads = new Batch(new THREE.CylinderGeometry(0.3, 0.3, 0.015, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })); for (let i = 0; i < 16; i++) pads.add(-11 + (rnd() - 0.5) * 7.6, 0.358, -8 + (rnd() - 0.5) * 4.2, 0.6 + rnd() * 0.7, 1, 0.6 + rnd() * 0.7, rnd() * 6, pick([0x3f8a3c, 0x4f9a44, 0x357a38])); pads.build(g, false, true);
  put(g, rb(1.8, 0.04, 1.4, 0.01, mat(0xc4473a, { roughness: 0.95 })), 5.5, 0.03, -7); put(g, rb(0.5, 0.3, 0.35, 0.05, mat(0x9a6a3a, { roughness: 0.9 })), 5.7, 0.2, -7.1);
  flushCtx(g, bc);
}
function buildVoid(g, era, v) { ground(g, 200, 200, era === 'future' ? 0x1b2236 : 0xc9c2b8, 0, 0.6); }
