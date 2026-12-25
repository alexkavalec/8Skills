// ------------------------------------------------------------ procedural architecture + street dressing
const barsTex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) g.fillRect(i * 8 + 2, 6, 3, 58); g.fillRect(0, 2, 128, 5); const t = new THREE.CanvasTexture(cv); return t; })();
const tint = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
function newCtx(F) { return { F, sill: new Batch(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 })), shut: new Batch(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })),
  rail: new Batch(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x20242c, alphaMap: barsTex, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.5 })), box: new Batch(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0.2 })),
  neon: new Batch(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })), panel: new Batch(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.7 })),
  bush: new Batch(bushGeo, bushMat), rock: new Batch(rockGeo, rockMat), post: new Batch(new THREE.CylinderGeometry(1, 1, 1, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.4 })) }; }
function flushCtx(g, c) { c.sill.build(g, true); c.shut.build(g, true); c.rail.build(g, false, true); c.box.build(g, true); c.neon.build(g, false, true); c.panel.build(g, true); c.bush.build(g, true); c.rock.build(g, true); c.post.build(g, true); }
// one building's worth of architecture: plinth, cornice, string course, pilasters, window sills and shutters, balconies, setback tier, rooftop equipment
function archDetail(g, c, s, wall, w, hgt, dep, zc, cols, rows, fpRot, era) {
  const F = c.F, stone = F ? 0x6a7391 : tint(wall, 0.82), sg = s > 0 ? 1 : -1;
  put(g, rb(dep + 0.25, 1.1, w + 0.3, 0.04, surf('paving', 1.5, 1, { color: stone, rough: 1 })), s * (9 + dep / 2 - 0.125), 0.55, zc);
  put(g, rb(dep + 0.6, 0.45, w + 0.4, 0.08, mat(stone, { roughness: 0.8 })), s * (9 + dep / 2 - 0.3), hgt + 0.02, zc);
  put(g, rb(0.3, 0.28, w + 0.05, 0.05, mat(stone, { roughness: 0.8 })), s * 8.86, 3.9, zc);
  if (!F) for (const e of [-1, 1]) put(g, rb(0.45, hgt - 1.2, 0.4, 0.05, mat(stone, { roughness: 0.8 })), s * 8.86, hgt / 2 + 0.2, zc + e * (w / 2 - 0.15));
  const pw = w - 0.5, cw = pw / cols, ch = (hgt - 1.2) / rows, y0 = 0.95, sh = rnd() < 0.5, bal = !F && rnd() < 0.65, shc = pick([0x4f7a5c, 0x3f5f8a, 0x8a4a3a, 0x2f3a4a, 0xd9c9a0]), balStep = rnd() < 0.5 ? 1 : 2;
  for (let k = 1; k < rows; k++) for (let i = 0; i < cols; i++) {
    const zw = zc + sg * (-pw / 2 + (i + 0.5) * cw), wy = y0 + k * ch;
    c.sill.add(s * 8.9, wy + 0.2 * ch - 0.05, zw, 0.3, 0.1, cw * 0.72, 0, stone);
    if (!F && sh) { for (const e of [-1, 1]) c.shut.add(s * 8.93, wy + 0.51 * ch, zw + e * (cw * 0.34 + 0.06), 0.05, ch * 0.58, cw * 0.17, 0, shc); }
    if (bal && k % 2 === 1 && (i + k) % balStep === 0 && cw > 1.6) { const bw = cw * 0.82, by = wy + 0.2 * ch - 0.08;
      c.box.add(s * 8.55, by, zw, 0.8, 0.12, bw, 0, tint(wall, 0.78)); c.rail.add(s * 8.15, by + 0.5, zw, 1, 0.92, bw, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0xffffff);
      for (const e of [-1, 1]) c.rail.add(s * 8.55, by + 0.5, zw + e * bw / 2, 1, 0.92, 0.8, 0, 0xffffff); }
    if (F && (k + i) % 3 === 0) c.neon.add(s * 8.95, wy + 0.17 * ch, zw, 0.06, 0.05, cw * 0.7, 0, pick([0xff5ec8, 0x59ffe0, 0xb48cff])); }
  // setback tier
  let roofY = hgt;
  if (F || (hgt > 11 && rnd() < 0.4)) { const th = F ? 5 + rnd() * 11 : 3.2, ts = 2.2, tw = w - 1.4; roofY = hgt + th;
    put(g, rb(dep - 3, th, tw, 0.15, surf('plaster', 2, 1, { color: wall, rough: 1, ns: 0.25 })), s * (9 + ts + (dep - 3) / 2), hgt + th / 2, zc);
    const tf = new THREE.Mesh(new THREE.PlaneGeometry(tw - 0.4, th - 0.7), facadeMat(era, Math.max(2, cols - 1), Math.max(1, Math.round(th / 2.6)), wall, ((zc * 5) | 0) & 7)); tf.rotation.y = fpRot; tf.position.set(s * (9 + ts - 0.02), hgt + th / 2 + 0.1, zc); g.add(tf);
    put(g, rb(0.5, 0.45, tw + 0.3, 0.06, mat(stone)), s * (9 + ts - 0.15), roofY + 0.05, zc); }
  // rooftop
  const rx = s * (11.5 + rnd() * 4), rz = () => zc + (rnd() - 0.5) * (w - 3);
  if (!F) { if (rnd() < 0.5) { const tk = new THREE.Group(); tk.position.set(rx, roofY, rz()); g.add(tk); for (const [lx, lz] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) put(tk, cyl(0.05, 0.05, 1.4, 6, mat(0x3a3f4c)), lx, 0.7, lz); put(tk, cyl(0.85, 0.85, 1.6, 18, mat(0x8a6a4a, { roughness: 0.8 })), 0, 2.2, 0); put(tk, cyl(0.02, 0.9, 0.5, 18, mat(0x5a4a3a)), 0, 3.25, 0); }
    for (let i = 0; i < 2; i++) { const x = s * (13 + rnd() * 3), z = rz(); put(g, rb(0.7, 1.9, 0.7, 0.05, mat(0xa86a55, { roughness: 0.95 })), x, roofY + 0.95, z); put(g, rb(0.9, 0.18, 0.9, 0.03, mat(stone)), x, roofY + 1.95, z); } }
  else { const x = rx, z = rz(); put(g, cyl(0.04, 0.04, 3 + rnd() * 5, 6, glow(0xff5ec8)), x, roofY + 2.5, z); put(g, cyl(0.9, 0.9, 0.12, 20, mat(0x2a3350, { metalness: 0.5 })), s * 13, roofY + 0.07, rz());
    for (let i = 0; i < 3; i++) c.panel.add(s * (12 + i * 1.3), roofY + 0.45, zc + (rnd() - 0.5) * w * 0.4, 0.06, 0.9, 1.6, 0, 0x1a2a4a, 0, 0.5); }
  for (let i = 0; i < 3 + ((rnd() * 3) | 0); i++) { const bw = 0.7 + rnd() * 0.8; c.box.add(s * (11.5 + rnd() * 5), roofY + 0.35, zc + (rnd() - 0.5) * (w - 2), bw, 0.7, bw * 1.2, rnd() * 3, pick([0xbfc4cc, 0x9aa0aa, 0xd0d3d8])); }
  put(g, rb(0.25, 0.55, w, 0.03, mat(stone)), s * 9.12, hgt + 0.27, zc);
}
// street furniture and world dressing, mostly instanced
function dressStreet(g, c, F, era) {
  const potMat = mat(0x7a5a44, { roughness: 0.9 });
  for (const s of [-1, 1]) {
    for (let z = 22; z > -84; z -= 9) { c.post.add(s * 3.98, 0.36, z, 0.07, 0.72, 0.07, 0, 0x3a3f4c); }
    for (const zh of [9.5, -21]) { const h = new THREE.Group(); h.position.set(s * 4.1, 0, zh); g.add(h); put(h, cyl(0.15, 0.17, 0.62, 10, mat(0xc43a32, { roughness: 0.5 })), 0, 0.31, 0); put(h, ball(0.15, mat(0xc43a32, { roughness: 0.5 })), 0, 0.62, 0); put(h, cyl(0.05, 0.05, 0.34, 8, mat(0xa82a24)), 0.17, 0.38, 0).rotation.z = Math.PI / 2; }
    for (let z = 16; z > -80; z -= 17) { const b = new THREE.Group(); b.position.set(s * 8.2, 0, z + s * 3); g.add(b); put(b, rb(0.62, 0.95, 0.62, 0.1, mat(F ? 0x2f4a55 : 0x3d5a46, { roughness: 0.6 })), 0, 0.48, 0); put(b, rb(0.68, 0.1, 0.68, 0.04, mat(0x22262e)), 0, 1.0, 0);
      if (!F && rnd() < 0.6) put(b, ball(0.2, mat(0x1a1a1f)), 0.55, 0.2, 0.2); }
    for (let z = 12; z > -84; z -= 8.5 + rnd() * 3) { if (rnd() < 0.35) continue; const x = s * 8.25, zz = z + rnd() * 2, len = 1.5 + rnd() * 1.4;
      put(g, rb(0.7, 0.55, len, 0.08, mat(0x6a5646, { roughness: 0.9 })), x, 0.28, zz);
      for (let i = 0; i < Math.round(len * 2.6); i++) c.bush.add(x + (rnd() - 0.5) * 0.25, 0.7 + rnd() * 0.18, zz - len / 2 + (i + 0.5) / (len * 2.6) * len, 0.36 + rnd() * 0.1, 0.3 + rnd() * 0.1, 0.34, rnd() * 3, pick(F ? [0x3f9a88, 0x4fae96, 0x2f8a78] : [0x4f8a3c, 0x62a04a, 0x3e7a34])); }
    for (let z = 6; z > -70; z -= 23) { const bk = new THREE.Group(); bk.position.set(s * 7.9, 0, z - 2 * s); bk.rotation.y = Math.PI / 2 * s; g.add(bk); put(bk, rb(1.2, 0.05, 0.05, 0.01, mat(0x2a2f3c, { metalness: 0.6 })), 0, 0.5, 0.15);
      for (const bx of [-0.35, 0.35]) { const w1 = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 6, 20), mat(0x1c1f27, { metalness: 0.5 })); w1.position.set(bx, 0.38, -0.1); bk.add(w1); w1.castShadow = true; put(bk, rb(0.04, 0.5, 0.04, 0.01, mat(pick([0xc43a32, 0x2a6ac4, 0x2aa86a]))), bx * 0.5, 0.62, -0.1).rotation.z = bx * 0.8; }
      put(bk, rb(0.5, 0.04, 0.2, 0.01, mat(0x1c1f27)), 0, 0.82, -0.12); }
    if (s > 0) { const pb = new THREE.Group(); pb.position.set(4.1, 0, 3.6); g.add(pb); put(pb, rb(0.5, 1.05, 0.5, 0.12, mat(0xc4322a, { roughness: 0.5 })), 0, 0.53, 0); put(pb, cyl(0.25, 0.25, 0.5, 12, mat(0xc4322a)), 0, 1.07, 0).rotation.x = Math.PI / 2; }
    for (const z of [-3, -30, -58]) { const mh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 20), mat(0x2f333c, { roughness: 0.5, metalness: 0.6 })); mh.position.set(s * 1.6, -0.205, z); g.add(mh); }
  }
  // crosswalk + parking line markings
  for (const zc of [-14, 28]) for (let x = -3.4; x <= 3.4; x += 0.85) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 3.0), mat(0xe8e2cc, { roughness: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.set(x, -0.2, zc); m.receiveShadow = true; g.add(m); }
  // cables and strings of lights between the rows of buildings
  const bulbM = new THREE.MeshBasicMaterial({ color: F ? 0xb8f6ff : 0xffe0a0, toneMapped: false }); const bulbs = new Batch(new THREE.SphereGeometry(0.1, 8, 6), bulbM);
  for (const zc of [4, -9, -24, -38]) { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = -8.6 + u * 17.2; pts.push(new THREE.Vector3(x, 7.2 - Math.sin(u * Math.PI) * 0.9 + (F ? 2 : 0), zc)); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.015, 4), mat(0x15171c)); tube.castShadow = false; g.add(tube);
    if (!F) pts.forEach((p, i) => { if (i % 1 === 0 && i > 0 && i < 14) bulbs.add(p.x, p.y - 0.08, p.z, 1, 1, 1); }); }
  bulbs.build(g, false, true); glowMats.lamps.push(bulbM);
  // cafe umbrellas over the tables
  // (added in table())
}

function buildStreet(g, era, v) {
  const F = era === 'future'; const bc = newCtx(F);
  ground(g, 120, 220, F ? 0x3a4052 : 0x6a6e7a, -0.22, 1, 'asphalt', 40, 70);
  reflPlane(g, 7.7, 220, 0, -0.208, -40, { amt: F ? 0.42 : 0.3, dist: 0.012 });
  for (let z = 22; z > -90; z -= 6) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.6), mat(0xe8e2cc)); d.rotation.x = -Math.PI / 2; d.position.set(0, -0.2, z); g.add(d); }
  for (const s of [-1, 1]) {
    put(g, rb(5.4, 0.22, 220, 0.04, surf('paving', 2.2, 55, { color: F ? 0x7a8196 : 0xcfc9bb, rough: 1 })), s * 6.4, -0.11, -40);
    if (F) { const n = glow(0xff5ec8); glowMats.neon.push(n); const l = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 220), n); l.rotation.x = -Math.PI / 2; l.position.set(s * 3.7, -0.19, -40); g.add(l); }
    let z = 20; const sd = s > 0 ? 0 : 1;
    while (z > -85) {
      const w = 6 + rnd() * 4, hgt = F ? 20 + rnd() * 26 : 9 + rnd() * 6, dep = 9;
      const wall = F ? pick([0x46527e, 0x4d4478, 0x39527a, 0x56598a]) : pick([0xd9a98a, 0xe8c79a, 0xc98f77, 0xe3d2b3, 0xb7c3a6, 0xd6b3a0]);
      put(g, rb(dep, hgt, w, F ? 0.25 : 0.2, surf('plaster', 2, Math.max(1, hgt / 6), { color: wall, rough: 1, ns: 0.3 })), s * (9 + dep / 2), hgt / 2, z - w / 2);
      const cols = Math.max(2, Math.round(w / 2.2)), rows = Math.max(3, Math.round(hgt / 2.6));
      const fm = facadeMat(era, cols, rows, wall, ((z * 3) | 0) & 7);
      const zcB = z - w / 2;
      const fp = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.5, hgt - 1.2), fm); fp.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; fp.position.set(s * 9 - s * 0.02, hgt / 2 + 0.35, z - w / 2); g.add(fp);
      archDetail(g, bc, s, wall, w, hgt, dep, zcB, cols, rows, s > 0 ? -Math.PI / 2 : Math.PI / 2, era);
      if (F) { const nn = glow(pick([0xff5ec8, 0x59ffe0, 0xb48cff])); glowMats.neon.push(nn); const e = new THREE.Mesh(new THREE.PlaneGeometry(0.22, hgt), nn); e.rotation.y = fp.rotation.y; e.position.set(s * 8.96, hgt / 2, z - w + 0.1); g.add(e);
        if (rnd() < 0.45) { const t = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.6, 0.2), nn); t.rotation.y = fp.rotation.y; t.position.set(s * 8.95, 4.1, z - w / 2); g.add(t); } }
      else if (rnd() < 0.7) { const aw = rb(w - 1, 0.18, 1.6, 0.08, mat(pick([0xb8433a, 0x3f6e8c, 0xd9a441]))); put(g, aw, s * 8.1, 3.6, z - w / 2).rotation.z = s * 0.18; }
      const sf = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.4, 2.8), new THREE.MeshStandardMaterial({ color: 0x151a26, emissive: F ? 0x59ffe0 : 0xffc680, emissiveIntensity: 0.1 })); glowMats.windows.push(sf.material);
      sf.rotation.y = fp.rotation.y; sf.position.set(s * 8.97, 1.6, z - w / 2); g.add(sf);
      z -= w + 0.2;
    }
    for (let zz = 14; zz > -80; zz -= 11) { tree(g, s * 5.6 + s * 0.8, zz, era); lamp(g, s * 4.3, zz - 5, era, { light: zz > -30 && zz < 12 && s > 0 ? (F ? 60 : 70) : 0 }); }
  }
  if (F) { for (let i = 0; i < 5; i++) { const d = drone(g, rnd() * 8 - 4, 3 + rnd() * 5, 8 - i * 14); d.userData.ph = rnd() * 6; }
    g.userData.pods = [pod(g, 1.6, -20), pod(g, -1.7, -48, 0x40264a), pod(g, 1.7, 10, 0x1f3a4a)].map((p, i) => { p.rotation.y = i % 2 ? Math.PI : 0; return p; });
    sign(g, 8.2, 3.7, -6, -Math.PI / 2, ['DRONE HUB', { text: 'OPEN 24 / 7', color: '#ff9ee6' }], { w: 3.6, h: 1.2 }); }
  else { car(g, 2.6, -16, 0, 0xe0c25a); g.userData.cars = [[1.1, -1, 0xc35a4a, 5, 6.5], [1.1, -1, 0x4a7ac3, -45, 7.5], [-1.1, 1, 0x6a8a5a, -20, 7], [-1.1, 1, 0xd8d2c4, 30, 6]].map(([x, dir, col, z0, sp]) => ({ obj: car(g, x, z0, dir > 0 ? 0 : Math.PI, col), x, dir, z0, sp }));
    table(g, -7.0, 0, {}); table(g, -7.1, -4, {}); }
  dressStreet(g, bc, F, era); flushCtx(g, bc);
  grassField(g, -9, -85, 9, 25, 0, {});
}
function buildRoom(g, era, v) {
  const F = era === 'future', empty = v === 'empty';
  ground(g, 7, 8, empty ? 0x20253a : 0xb08a62, 0, 0.85, empty ? 'paving' : 'wood', 3, 4).position.set(0, 0, 0);
  reflPlane(g, 7, 8, 0, 0.006, 0, { amt: empty ? 0.5 : 0.3, dist: 0.004, patch: 0, q: 0.4 });
  const wallC = empty ? 0x1a2036 : 0xe8d7c0;
  for (const [x, y, z, w, h, d] of [[0, 1.6, -4, 7, 3.2, 0.2], [-3.5, 1.6, 0, 0.2, 3.2, 8], [3.5, 1.6, 0, 0.2, 3.2, 8]]) put(g, rb(w, h, d, 0.05, surf('plaster', 2, 1, { color: wallC, rough: 1, ns: 0.22 })), x, y, z);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ color: 0x9ab, toneMapped: false })); win.position.set(0, 1.7, -3.88); g.add(win); skyFaces.push(win);
  const city = ctex(256, 128, (c) => { c.clearRect(0, 0, 256, 128); for (let i = 0; i < 18; i++) { const w = 8 + rnd() * 18, h = 20 + rnd() * (F ? 90 : 50); c.fillStyle = F ? '#141a32' : '#3a3f55'; c.fillRect(i * 14, 128 - h, w, h); if (F && rnd() < .8) { c.fillStyle = pick(['#59ffe0', '#ff5ec8', '#b48cff']); c.fillRect(i * 14, 128 - h, 2, h); } } });
  const sil = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: city, transparent: true, toneMapped: false })); sil.position.set(0, 1.7, -3.86); g.add(sil);
  for (const [x, y, w, h] of [[0, 2.62, 2.7, 0.12], [0, 0.78, 2.7, 0.12], [-1.28, 1.7, 0.12, 1.9], [1.28, 1.7, 0.12, 1.9], [0, 1.7, 0.06, 1.8]]) put(g, rb(w, h, 0.16, 0.04, mat(empty ? 0x2a3350 : 0xf4efe6)), x, y, -3.84);
  if (!empty) { bed(g, -1.5, -2.6, 0); nightstand(g, 0.1, -3.55); plant(g, 2.7, -3.2, 1.1); put(g, rb(2.6, 0.04, 1.8, 0.02, mat(0x9aa7c4)), 1.2, 0.03, 0.6); }
  if (empty) { for (const [x, y, z, w, h, d] of [[0, 1.6, -3.9, 6.9, 0.04, 0.04], [-3.38, 1.6, 0, 0.04, 0.04, 7.9], [3.38, 1.6, 0, 0.04, 0.04, 7.9], [0, 0.4, -3.9, 6.9, 0.04, 0.04], [-3.38, 2.6, 0, 0.04, 0.04, 7.9], [3.38, 0.4, 0, 0.04, 0.04, 7.9]]) { const n = glow(0x59ffe0); glowMats.neon.push(n); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), n); m.position.set(x, y, z); g.add(m); }
    for (let i = -3; i <= 3; i++) { const n = glow(0x59ffe0); glowMats.neon.push(n); const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 3.1, 0.04), n); m.position.set(i, 1.6, -3.9); g.add(m); } }
  const L = new THREE.PointLight(F ? 0x7ff7e0 : 0xffe0b0, 0, 16, 1.4); L.userData.base = empty ? 14 : 8; L.position.set(0, 2.9, -0.5); g.add(L); pointLights.push(L);
}
function buildVault(g, era, v) {          // a bank vault: steel walls, deposit boxes, a gold pile, laser beams and a red alarm lamp. Same footprint as the room (walls z=-4, x=+-3.5).
  const steel = surf('paving', 3, 4, { color: 0x4a515c, rough: 0.55 });
  ground(g, 7, 8, 0x2a2f38, 0, 0.5, 'paving', 3, 4);
  reflPlane(g, 7, 8, 0, 0.006, 0, { amt: 0.5, dist: 0.004, patch: 0, q: 0.4 });
  const wallM = mat(0x59616e, { roughness: 0.45, metalness: 0.6 });
  for (const [x, y, z, w, h, d] of [[0, 1.6, -4, 7, 3.2, 0.2], [-3.5, 1.6, 0, 0.2, 3.2, 8], [3.5, 1.6, 0, 0.2, 3.2, 8], [0, 3.25, 0, 7, 0.2, 8]]) put(g, rb(w, h, d, 0.04, wallM), x, y, z);
  for (let i = -3; i <= 3; i++) put(g, rb(0.08, 3.1, 0.06, 0.02, mat(0x3a414c, { metalness: 0.7, roughness: 0.4 })), i * 0.95, 1.6, -3.88);            // wall ribs
  // safe-deposit boxes on the west wall
  const boxM = mat(0x8a929c, { metalness: 0.75, roughness: 0.35 }), holeM = mat(0x15171d);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) { const z = -3.2 + c * 0.82 * 0.9, y = 0.35 + r * 0.38; put(g, rb(0.06, 0.34, 0.7, 0.015, boxM), -3.36, y, z + 0.3); put(g, rb(0.02, 0.05, 0.05, 0.01, holeM), -3.32, y, z + 0.3); }
  // big round vault door, open, on the back wall
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.16, 12, 36), mat(0xaab2bd, { metalness: 0.85, roughness: 0.3 })); ring.position.set(-1.8, 1.5, -3.8); g.add(ring);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.35, 32), mat(0x8e96a2, { metalness: 0.8, roughness: 0.35 })); disc.rotation.x = Math.PI / 2; disc.position.set(-0.55, 1.5, -3.55); disc.rotation.z = 0.6; g.add(disc);
  for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), mat(0xd9dde4, { metalness: 0.9, roughness: 0.25 })); sp.position.set(-0.55 + Math.sin(i) * 0.0, 1.5, -3.34); sp.rotation.z = i * Math.PI / 3; g.add(sp); }
  // gold: stacked bars in a pyramid, a few coins
  const gold = mat(0xe8b33a, { metalness: 0.9, roughness: 0.22 });
  for (let l = 0; l < 5; l++) for (let i = 0; i < 6 - l; i++) for (let j = 0; j < 2; j++) put(g, rb(0.46, 0.17, 0.22, 0.03, gold), -0.2 + (i - (5 - l) / 2) * 0.5 + 1.2, 0.09 + l * 0.18, -2.8 + j * 0.25 - l * 0.0).rotation.y = (i % 2 ? 0.05 : -0.04);
  // laser beams across the room: thin emissive boxes
  const red = glow(0xff2a40); glowMats.neon.push(red);
  for (const [y, z] of [[0.45, 1.0], [0.9, 1.0], [1.35, 1.0], [0.3, 2.4], [1.2, 2.4]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.012, 0.012), red); b.position.set(0, y, z); g.add(b); }
  const alarm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), red); alarm.position.set(2.8, 2.9, -3.7); g.add(alarm);
  const L = new THREE.PointLight(0xfff0d0, 0, 16, 1.4); L.userData.base = 9; L.position.set(0, 2.8, -0.5); g.add(L); pointLights.push(L);
  const R = new THREE.PointLight(0xff3040, 0, 9, 1.6); R.userData.base = 4; R.position.set(2.8, 2.6, -3.0); g.add(R); pointLights.push(R);
  const G = new THREE.PointLight(0xffc450, 0, 7, 1.7); G.userData.base = 5; G.position.set(1.2, 1.0, -2.2); g.add(G); pointLights.push(G);
}

