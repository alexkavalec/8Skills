// ------------------------------------------------------------ landscapes: terrain, rivers, sea, vegetation, landmarks; massed armies
const vn2 = (x, z, sd) => { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(h2(ix, iz, sd), h2(ix + 1, iz, sd), u), lerp(h2(ix, iz + 1, sd), h2(ix + 1, iz + 1, sd), u), v); };
const fb2 = (x, z, sd, oct = 5) => { let a = 0, s = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { a += s * vn2(x * f, z * f, sd + i * 7.3); n += s; f *= 2.03; s *= 0.5; } return a / n; };
let curLand = null;                       // the land set on screen: { H(x,z), B }
const landH = (x, z) => (curLand ? curLand.H(x, z) : 0);
// every biome: valley width, mountain rise and height per side, hills, river or sea, colours, trees. Add one line to add a new setting.
const BIOMES = {
  laconia: { valley: 110, rise: 520, ampW: 470, ampE: 300, hills: 8, snow: 330, river: { x: 150, w: 9 }, tex: 'grass', fields: true, haze: 1,
    colors: { low: [0x86a04a, 0xa9a455], mid: 0x7a7c4c, rock: 0x8d8272, snow: 0xf2f4f8, bank: 0x59703c }, fieldCols: [0xc9b24c, 0x8aa84a, 0xb8964e, 0x6f9440], veg: { olive: 1500, cypress: 320, pine: 900, bush: 900 }, sea: null },
  coast: { valley: 16, rise: 110, widen: 14, ampW: 520, ampE: 0, hills: 2, snow: 9999, river: null, tex: 'plaster', fields: false, haze: 1.1, clearX: 14,
    colors: { low: [0xb9a47c, 0xc7b48a], mid: 0x8a7f58, rock: 0x8c8070, snow: 0xf2f4f8, bank: 0xd8c9a0 }, veg: { pine: 500, bush: 700, olive: 0, cypress: 40 }, sea: { x: 26 } },
  steppe: { valley: 900, rise: 900, ampW: 70, ampE: 70, hills: 16, snow: 9999, river: null, tex: 'grass', fields: false, haze: 1,
    colors: { low: [0x9a9a56, 0xb5a65e], mid: 0x8b8450, rock: 0x8a7e6a, snow: 0xf2f4f8, bank: 0x6a7a44 }, veg: { bush: 900, olive: 0, cypress: 0, pine: 40 }, sea: null },
  desert: { valley: 900, rise: 800, ampW: 90, ampE: 90, hills: 4, dune: 16, snow: 9999, river: null, tex: 'plaster', fields: false, haze: 1.2,
    colors: { low: [0xd6b47a, 0xc89c60], mid: 0xb98a52, rock: 0x9a7650, snow: 0xf2f4f8, bank: 0xb98a52 }, veg: { bush: 160, olive: 0, cypress: 0, pine: 0 }, sea: null },
  alpine: { valley: 70, rise: 260, ampW: 760, ampE: 640, hills: 6, snow: 150, river: { x: 90, w: 7 }, tex: 'grass', fields: false, haze: 1,
    colors: { low: [0x4a6a38, 0x5a7a42], mid: 0x5c6648, rock: 0x7a7a7e, snow: 0xf4f6fa, bank: 0x4a6a38 }, veg: { pine: 3200, bush: 700, olive: 0, cypress: 0 }, sea: null },
  forest: { valley: 80, rise: 320, ampW: 280, ampE: 260, hills: 12, snow: 9999, river: { x: -120, w: 7 }, tex: 'grass', fields: false, haze: 1, clearX: 50,
    colors: { low: [0x34562e, 0x456a36], mid: 0x3c5a30, rock: 0x6d6a60, snow: 0xf2f4f8, bank: 0x3a5a2e }, veg: { pine: 3000, olive: 600, bush: 1400, cypress: 0 }, sea: null },
  wasteland: { valley: 420, rise: 700, ampW: 100, ampE: 100, hills: 10, craters: 60, snow: 9999, river: null, tex: 'plaster', fields: false, haze: 1.1, dead: true,
    colors: { low: [0x3a2c24, 0x4a3a2e], mid: 0x4d3b2d, rock: 0x5a5048, snow: 0xf2f4f8, bank: 0x3a2c24 }, veg: { bush: 60, olive: 0, cypress: 0, pine: 0 }, sea: null },
};
function makeH(B) {
  const sd = B.seed || 3, cr = []; for (let i = 0; i < (B.craters || 0); i++) cr.push([(h2(i, 1, 9) - 0.5) * 900, (h2(i, 2, 9) - 0.5) * 900 - 80, 5 + h2(i, 3, 9) * 16]);
  const rx = (z) => B.river.x + 45 * Math.sin(z * 0.011) + 18 * Math.sin(z * 0.037 + 1);
  const H = (x, z) => {
    const core = smooth(B.core ?? 70, (B.core ?? 70) + 200, Math.hypot(x, z)), wd = B.widen ? 1 + B.widen * smooth(-120, -420, z) : 1, vw = B.valley * wd * (0.85 + 0.4 * vn2(z * 0.003, 1.3, sd)), side = x < 0 ? B.ampW : B.ampE, m = smooth(vw, vw + B.rise, Math.abs(x));
    let y = Math.pow(m, 1.3) * side * (0.55 + 0.9 * fb2(x * 0.0032, z * 0.0032, sd + 4, 5)); const rid = 1 - Math.abs(2 * fb2(x * 0.007, z * 0.007, sd + 9, 4) - 1); y += m * m * side * 0.28 * rid * rid;
    y += (fb2(x * 0.011, z * 0.011, sd + 2, 4) - 0.5) * B.hills * 2 * core; if (B.dune) y += Math.pow(Math.sin(x * 0.035 + 4 * fb2(x * 0.004, z * 0.004, sd + 5, 3)) * 0.5 + 0.5, 1.6) * B.dune * core;
    for (const [cx, cz, r] of cr) { const d2 = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r); if (d2 < 4) y += (-1.6 * Math.exp(-d2 * 1.6) + 0.5 * Math.exp(-((Math.sqrt(d2) - 1.1) ** 2) * 6)) * (r / 9); }
    y = Math.max(y, 0.04);
    if (B.river) { const d = Math.abs(x - rx(z)), ch = 1 - smooth(B.river.w, B.river.w + 26, d); y = lerp(y, -1.7, ch); }
    if (B.drop) { y -= B.drop * smooth(-10, -120, z + 0.12 * Math.abs(x)); if (B.lake) y = lerp(y, -B.drop - 5, 1 - smooth(B.lake.r * 0.8, B.lake.r * 1.1, Math.hypot((x - B.lake.x) * 0.7, z - B.lake.z) + 24 * Math.sin(Math.atan2(z - B.lake.z, x - B.lake.x) * 3))); }
    if (B.sea) y = lerp(y, -7, smooth(B.sea.x * wd, B.sea.x * wd + 45, x));
    return y; };
  H.riverX = B.river ? rx : null; return H;
}
const colGeo = (geo, hex) => { const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
const mergeC = (arr) => { const r = mergeGeometries(arr.map((g) => (g.index ? g.toNonIndexed() : g)), false); if (!r) throw new Error('mergeC: attribute mismatch'); return r; };
let treeG = null; const vegMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.92 });
function treeGeos() {
  if (treeG) return treeG; const cy = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s), ico = (r) => new THREE.IcosahedronGeometry(r, 1), cone = (r, h, s = 7) => new THREE.ConeGeometry(r, h, s);
  return (treeG = {
    olive: mergeC([colGeo(cy(0.2, 0.32, 2.6, 6).translate(0, 1.3, 0), 0x5a4632), colGeo(ico(1.9).scale(1.25, 0.8, 1.25).translate(0, 3.2, 0), 0x74875a), colGeo(ico(1.3).translate(1.1, 2.7, 0.5), 0x869a66), colGeo(ico(1.2).translate(-1.0, 2.9, -0.5), 0x6c8052)]),
    cypress: mergeC([colGeo(cy(0.15, 0.22, 1.2, 5).translate(0, 0.6, 0), 0x4a3a2a), colGeo(cone(1.0, 9, 7).translate(0, 5.6, 0), 0x2b4a2c), colGeo(cone(0.8, 5, 7).translate(0, 3.2, 0), 0x35572f)]),
    pine: mergeC([colGeo(cy(0.18, 0.3, 2.2, 6).translate(0, 1.1, 0), 0x5a4030), colGeo(cone(2.3, 3.6, 8).translate(0, 3.4, 0), 0x2f5232), colGeo(cone(1.8, 3.4, 8).translate(0, 5.4, 0), 0x356038), colGeo(cone(1.2, 3.0, 8).translate(0, 7.3, 0), 0x3c6a3e)]),
    dead: mergeC([colGeo(cy(0.12, 0.28, 5, 5).translate(0, 2.5, 0), 0x2a2420), colGeo(new THREE.BoxGeometry(0.1, 2.2, 0.1).rotateZ(0.9).translate(0.8, 4.0, 0), 0x2a2420), colGeo(new THREE.BoxGeometry(0.1, 1.8, 0.1).rotateZ(-0.8).translate(-0.7, 3.4, 0.1), 0x2a2420)]),
  });
}
function buildLand(g, era, v) {
  const B = BIOMES[v] || BIOMES.laconia, H = makeH(B), sd = B.seed || 3; curLand = { H, B }; g.userData.land = curLand;
  const N = 300, R = B.size || 2000, pos = new Float32Array((N + 1) * (N + 1) * 3), uv = new Float32Array((N + 1) * (N + 1) * 2), colr = new Float32Array((N + 1) * (N + 1) * 3), mp = (u) => Math.sign(u) * u * u * R, TILE = 12;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i, x = mp(i / N * 2 - 1), z = mp(j / N * 2 - 1); pos[k * 3] = x; pos[k * 3 + 1] = H(x, z); pos[k * 3 + 2] = z; uv[k * 2] = x / TILE; uv[k * 2 + 1] = z / TILE; }
  const idx = new Uint32Array(N * N * 6); let q = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  const C = (h) => new THREE.Color(h), cs = B.colors, c = new THREE.Color(), tmp = new THREE.Color(), nrm = geo.attributes.normal;
  for (let k = 0; k < (N + 1) * (N + 1); k++) {
    const x = pos[k * 3], h = pos[k * 3 + 1], z = pos[k * 3 + 2], sl = 1 - nrm.getY(k);
    c.copy(C(cs.low[0])).lerp(tmp.copy(C(cs.low[1])), smooth(0.35, 0.65, fb2(x * 0.012, z * 0.012, sd + 1, 3)));
    if (B.fields) { const f = vn2(x * 0.011 + 40, z * 0.011, sd + 6), fi = Math.floor(f * 4) % 4, st = 0.88 + 0.12 * Math.sin((x * 0.6 + z * 0.35) * (fi + 1) * 0.9); c.lerp(tmp.copy(C(B.fieldCols[fi])).multiplyScalar(st), 0.8 * (1 - smooth(14, 55, h)) * (1 - smooth(0.06, 0.16, sl))); }
    c.lerp(tmp.copy(C(cs.mid)), smooth(8, 110, h) * 0.8);
    if (H.riverX) { const d = Math.abs(x - H.riverX(z)); c.lerp(tmp.copy(C(cs.bank)), (1 - smooth(10, 38, d)) * 0.8); }
    if (B.sea) c.lerp(tmp.copy(C(cs.bank)), (1 - smooth(-1, 14, h)) * smooth(0, 70, x) * 0.7);
    c.lerp(tmp.copy(C(cs.rock)), clamp(smooth(0.16, 0.42, sl) + smooth(B.snow * 0.7, B.snow * 1.6, h) * 0.5, 0, 1));
    const sn = smooth(B.snow, B.snow + 70, h + (fb2(x * 0.02, z * 0.02, sd + 12, 3) - 0.5) * 90) * (1 - smooth(0.3, 0.6, sl) * 0.7); c.lerp(tmp.copy(C(cs.snow)), sn);
    c.multiplyScalar(0.86 + 0.28 * vn2(x * 0.15, z * 0.15, sd + 8)); colr[k * 3] = c.r; colr[k * 3 + 1] = c.g; colr[k * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(colr, 3));
  const tm = surf(B.tex || 'grass', 1, 1, { color: 0xffffff, rough: 1 }).clone(); tm.vertexColors = true; tm.normalScale.set(0.3, 0.3); tm.needsUpdate = true; const terr = new THREE.Mesh(geo, tm); terr.receiveShadow = true; terr.castShadow = false; terr.frustumCulled = false; terr.userData.noAO = true; terr.userData.soft = true; g.add(terr);
  if (B.river || B.sea) { const wp = reflPlane(g, 5200, 5200, B.sea ? 900 : 0, -0.8, 0, { amt: 0.85, water: 1, dist: 0.02, patch: 0, deep: B.sea ? 0x0b4a68 : 0x1d5a6a, q: 0.3, flow: B.sea ? 0.5 : 1.2 }); wp.material.polygonOffset = false; }
  if (B.lake) reflPlane(g, 1400, 1100, 0, -B.drop - 0.9, B.lake.z, { amt: 0.8, water: 1, dist: 0.02, patch: 0, deep: 0x1d5f7c, q: 0.3, flow: 0.5 }).material.polygonOffset = false;
  // vegetation
  const GE = treeGeos(), tb = {}; for (const k of Object.keys(GE)) tb[k] = new Batch(GE[k], vegMat);
  const clx = B.clearX ?? 60, clz0 = -150, clz1 = 80, slopeAt = (x, z) => Math.hypot(H(x + 2, z) - H(x - 2, z), H(x, z + 2) - H(x, z - 2)) / 4;
  const ok = (x, z, hmax = 400, smax = 0.35) => { if (Math.abs(x) < clx && z > clz0 && z < clz1) return false; if (H.riverX && Math.abs(x - H.riverX(z)) < B.river.w + 8) return false; const h = H(x, z); return h > 0.1 - (B.drop || 0) && h < hmax && slopeAt(x, z) < smax; };
  const spread = (n, kind, test, sc0 = 0.8, sc1 = 1.5) => { for (let i = 0, t = 0; i < n && t < n * 25; t++) { const s = rnd() < 0.5 ? -1 : 1, x = s * Math.pow(rnd(), 1.6) * 1250, z = -1400 + rnd() * 1900; if (!test(x, z)) continue; i++; const sc = sc0 + rnd() * (sc1 - sc0); tb[kind].add(x, H(x, z) - 0.1, z, sc, sc * (0.9 + rnd() * 0.3), sc, rnd() * 6.28, pick([0xffffff, 0xf0f4e8, 0xe4ecd8, 0xfff2e0])); } };
  const v0 = B.veg || {};
  if (B.dead) spread(260, 'dead', (x, z) => ok(x, z, 60, 0.3), 0.7, 1.3);
  spread(v0.olive || 0, 'olive', (x, z) => ok(x, z, 40, 0.18) && fb2(x * 0.008, z * 0.008, sd + 11, 3) > 0.52);
  spread(v0.cypress || 0, 'cypress', (x, z) => ok(x, z, 90, 0.25) && fb2(x * 0.006 + 9, z * 0.006, sd + 13, 3) > 0.56, 0.8, 1.4);
  spread(v0.pine || 0, 'pine', (x, z) => { const h = H(x, z); return ok(x, z, B.snow < 9000 ? B.snow - 30 : 300, 0.5) && h > (B.forest ? 0 : 6) && fb2(x * 0.01, z * 0.01, sd + 15, 3) > 0.45; }, 0.8, 1.7);
  for (const k of Object.keys(tb)) tb[k].build(g, true);
  const bb = new Batch(bushGeo, bushMat), rk = new Batch(rockGeo, rockMat); const bcol = [0x6f7f48, 0x7d8a52, 0x5f6f3e, 0x8a8250];
  for (let i = 0, t = 0; i < (v0.bush || 0) && t < 20000; t++) { const x = (rnd() * 2 - 1) * 900, z = -1200 + rnd() * 1500; if (!ok(x, z, 200, 0.5)) continue; i++; const s = 0.4 + rnd() * 0.6; bb.add(x, H(x, z) + s * 0.4, z, s * 1.3, s * 0.8, s, rnd() * 6, pick(bcol)); }
  for (let i = 0, t = 0; i < 700 && t < 20000; t++) { const x = (rnd() * 2 - 1) * 1100, z = -1300 + rnd() * 1700; if (Math.abs(x) < clx && z > clz0 && z < clz1) continue; const h = H(x, z); if (h < 0.1) continue; const sl = Math.abs(H(x + 2, z) - H(x - 2, z)) / 4; if (sl < 0.25 && rnd() < 0.85) continue; i++; const s = 0.6 + rnd() * 2.4; rk.add(x, h + s * 0.2, z, s * 1.3, s * 0.8, s, rnd() * 6, pick(B.rocks || [0x8a8070, 0x7a7266, 0x9a9080])); }
  bb.build(g, true); rk.build(g, true);
  // meadow grass and wild flowers on the flat ground around the action
  if (B.tex === 'grass') { const dens = (x, z) => H(x, z) < 0.3 && !(H.riverX && Math.abs(x - H.riverX(z)) < B.river.w + 4); grassAssets(); const GB = new Batch(grassGeo, grassMat); const gc = B.fields ? [0x9aa84a, 0x8aa040, 0xb4a85a, 0x7a9a3c] : [0x6a8a44, 0x7a9a4c, 0x5c7c3c];
    for (let i = 0, t = 0; i < 16000 && t < 40000; t++) { const x = (rnd() * 2 - 1) * 150, z = -170 + rnd() * 270; if (!dens(x, z)) continue; i++; const s = 0.7 + rnd() * 1.1; GB.add(x, H(x, z), z, s * 0.6, s * (B.fields ? 0.6 : 0.5), s * 0.6, rnd() * 6.28, pick(gc)); }
    GB.build(g, false, true); }
  g.userData.H = H; return g;
}
// landmarks: add as props of a land shot ({"type":"town","at":[x,z]}) and they sit on the terrain
const stoneM = (c = 0xd9c9a2) => surf('plaster', 3, 2, { color: c, rough: 0.95 });
function stoneBox(g, x, y, z, w, h, d, c) { const m = put(g, rb(w, h, d, 0.04, stoneM(c)), x, y + h / 2, z); return m; }
function townProp(p, d) {
  const [x, z] = d.at, g = new THREE.Group(), R = d.r || 55, n = d.n || 70; g.position.set(x, 0, z); p.add(g); const H = (a, b) => landH(x + a, z + b), hb = new Batch(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })), rf = new Batch(new THREE.ConeGeometry(0.78, 1, 4).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
  for (let i = 0, t = 0; i < n && t < n * 20; t++) { const a = rnd() * 6.283, r = 10 + Math.sqrt(rnd()) * R, hx = Math.cos(a) * r, hz = Math.sin(a) * r * 0.8; if (Math.abs(landH(x + hx, z + hz) - landH(x, z)) > 6) continue; i++; const w = 5 + rnd() * 4, dd = 5 + rnd() * 4, hh = 3 + rnd() * 2.6, y0 = H(hx, hz), rot = rnd() * 3.14;
    hb.add(hx, y0 + hh / 2 - 0.2, hz, w, hh, dd, rot, pick([0xe6d8b4, 0xd8c8a0, 0xeadfc6, 0xcdbd96])); rf.add(hx, y0 + hh + 0.4, hz, w * 1.38, 1.4 + rnd() * 0.5, dd * 1.38, rot, pick([0xb4552e, 0xa8502c, 0xc0623a])); }
  hb.build(g, true); rf.build(g, true);
  if (d.temple !== false) { const t = temple(g, 0, 0); t.scale.setScalar(1.5); t.position.y = H(0, 0) + 0.1; }
  for (let i = 0; i < (d.trees ?? 14); i++) { const a = rnd() * 6.28, r = 8 + rnd() * R; tree(g, Math.cos(a) * r, Math.sin(a) * r * 0.8, 'sparta', 1.6).position.y = H(Math.cos(a) * r, Math.sin(a) * r * 0.8); }
  return g;
}
function fortressProp(p, d) {
  const [x, z] = d.at, g = new THREE.Group(), s = d.s || 1, dome = d.style === 'dome', W = 70 * s, D = 46 * s, WH = 9 * s, stone = d.stone ?? (dome ? 0xcdbf9f : 0x9a948a); g.position.set(x, landH(x, z), z); g.rotation.y = (d.rot || 0) * Math.PI / 180; p.add(g);
  const bt = new Batch(new THREE.BoxGeometry(1, 1, 1), stoneM(0xffffff)); const wall = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az); const m = put(g, rb(1.8 * s, WH, L, 0.05, stoneM(stone)), (ax + bx) / 2, WH / 2, (az + bz) / 2); m.rotation.y = a;
    for (let k = 0; k < L / (2.6 * s); k++) { const u = (k + 0.5) * 2.6 * s - L / 2; bt.add((ax + bx) / 2 + Math.sin(a) * u, WH + 0.7 * s, (az + bz) / 2 + Math.cos(a) * u, 1.9 * s, 1.4 * s, 1.9 * s, a, stone); } };
  const cx = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]]; for (let i = 0; i < 4; i++) { const a = cx[i], b = cx[(i + 1) % 4]; if (i === 2) { wall(a[0], a[1], 7 * s, a[1]); wall(-7 * s, b[1], b[0], b[1]); } else wall(a[0], a[1], b[0], b[1]); }
  for (const [tx, tz] of cx) { const t = cyl(3.6 * s, 4.0 * s, WH * 1.5, 14, stoneM(stone)); put(g, t, tx, WH * 0.75, tz); put(g, cyl(4.4 * s, 4.4 * s, 1.0 * s, 14, stoneM(stone)), tx, WH * 1.5 + 0.4, tz); if (dome) { const dm = new THREE.Mesh(new THREE.SphereGeometry(3.6 * s, 16, 10, 0, 6.283, 0, 1.57), mat(0x6a7a86, { metalness: 0.5, roughness: 0.35 })); put(g, dm, tx, WH * 1.5 + 0.9, tz); } else put(g, cone2(3.8 * s, 4.5 * s, 14, mat(0x7a4a34)), tx, WH * 1.5 + 3, tz); }
  bt.build(g, true);
  put(g, rb(16 * s, WH * 1.25, 6 * s, 0.1, stoneM(stone)), 0, WH * 0.62, D / 2); const arch = new THREE.Mesh(new THREE.CircleGeometry(4.2 * s, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x1a1612 })); arch.position.set(0, 0.2, D / 2 + 3.05 * s); g.add(arch); put(g, rb(8.4 * s, 4.6 * s, 0.4, 0.02, new THREE.MeshBasicMaterial({ color: 0x1a1612 })), 0, 2.3 * s, D / 2 + 3.05 * s);
  if (dome) { const DM = new THREE.Mesh(new THREE.SphereGeometry(11 * s, 28, 16, 0, 6.283, 0, 1.57), mat(0x7b8a96, { metalness: 0.55, roughness: 0.32 })); put(g, rb(24 * s, 14 * s, 24 * s, 0.2, stoneM(stone)), 0, 7 * s, -4 * s); put(g, DM, 0, 14 * s, -4 * s); put(g, cyl(0.3 * s, 0.3 * s, 6 * s, 6, mat(0xd0b060, { metalness: 0.8, roughness: 0.3 })), 0, 14 * s + 11 * s + 2.5 * s, -4 * s);
    for (const mx of [-16, 16]) { put(g, cyl(1.5 * s, 1.9 * s, 30 * s, 14, stoneM(stone)), mx * s, 15 * s, -4 * s - 14 * s); put(g, cyl(2.3 * s, 2.3 * s, 0.8 * s, 14, stoneM(stone)), mx * s, 23 * s, -18 * s); put(g, cone2(1.8 * s, 6 * s, 14, mat(0x6a7a86, { metalness: 0.5, roughness: 0.4 })), mx * s, 33 * s, -18 * s);
    } }
  else { put(g, rb(20 * s, 24 * s, 18 * s, 0.2, stoneM(stone)), 0, 12 * s, -6 * s); put(g, cone2(14 * s, 10 * s, 4, mat(0x7a4a34)), 0, 29 * s, -6 * s).rotation.y = Math.PI / 4; }
  for (const bx of [-28, -10, 10, 28]) { const bm = new THREE.Mesh(new THREE.PlaneGeometry(3 * s, 7 * s), new THREE.MeshStandardMaterial({ map: flagTex(d.flag || 'crescent'), side: THREE.DoubleSide })); bm.position.set(bx * s, WH + 5 * s, -D / 2 + 1); g.add(bm); put(g, cyl(0.15, 0.15, 10 * s, 6, mat(0x4a3a2a)), bx * s - 1.5 * s, WH + 2 * s, -D / 2 + 1); }
  return g;
}
const cone2 = (r, h, s, m) => new THREE.Mesh(new THREE.ConeGeometry(r, h, s), m);
function campProp(p, d) {
  const [x, z] = d.at, g = new THREE.Group(), n = d.n || 60, R = d.r || 40; g.position.set(x, 0, z); p.add(g); const tb = new Batch(new THREE.ConeGeometry(2.2, 2.6, 4).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })), fb = new Batch(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false }));
  for (let i = 0; i < n; i++) { const a = rnd() * 6.28, r = 6 + Math.sqrt(rnd()) * R, tx = Math.cos(a) * r, tz = Math.sin(a) * r; tb.add(tx, landH(x + tx, z + tz) + 1.3, tz, 1 + rnd() * 0.4, 1, 1 + rnd() * 0.4, rnd() * 3, pick(d.colors || [0x6a2a2a, 0x7a6a3a, 0x3a4a6a, 0x8a7a5a])); if (rnd() < 0.5) fb.add(tx + 3, landH(x + tx + 3, z + tz) + 0.4, tz + 2, 1, 1.2, 1, 0); }
  tb.build(g, true); fb.build(g, false, true); return g;
}
function debrisProp(p, d) {
  const [x, z] = d.at, g = new THREE.Group(), n = d.n || 90, W = d.w || 60, D = d.d || 60; g.position.set(x, 0, z); p.add(g); const wd = new Batch(new THREE.BoxGeometry(0.08, 1, 0.08), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })), bl = new Batch(new THREE.BoxGeometry(0.12, 1, 0.03), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.8, roughness: 0.4 })), sh = new Batch(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.4 }));
  for (let i = 0; i < n; i++) { const dx = (rnd() - 0.5) * W, dz = (rnd() - 0.5) * D, y0 = landH(x + dx, z + dz), t = rnd(); if (t < 0.45) { const L = 1.6 + rnd() * 1.4; wd.add(dx, y0 + L * 0.4, dz, 1, L, 1, rnd() * 6, pick([0x5a4632, 0x4a3828]), (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9); } else if (t < 0.8) { const L = 0.9 + rnd() * 0.5; bl.add(dx, y0 + L * 0.45, dz, 1, L, 1, rnd() * 6, 0x9a9aa0, (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.1); wd.add(dx, y0 + L * 0.45 - 0.35, dz, 1.6, 0.35, 1.6, 0, 0x4a3828, (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.1); } else sh.add(dx, y0 + 0.1, dz, 1, 1, 1, 0, pick([0xb8893a, 0x8a2a2a, 0x6a6a72]), (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7); }
  wd.build(g, true); bl.build(g, true); sh.build(g, true); return g;
}
function stonewallProp(p, d) { const [x0, z0] = d.from, [x1, z1] = d.to, L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), g = new THREE.Group(), hh = d.h || 2.6; g.position.set(x0, 0, z0); g.rotation.y = a; p.add(g); const st = new Batch(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })), rr = (a2, b2) => a2 + rnd() * (b2 - a2);
  for (let r = 0; r < Math.ceil(hh / 0.45); r++) for (let u = 0; u < L; u += 0.9) { const w = rr(0.7, 1.1); st.add(0, landH(x0 + Math.sin(a) * u, z0 + Math.cos(a) * u) + 0.22 + r * 0.45, u + (r % 2) * 0.4, rr(1.1, 1.6), 0.44, w, rr(-0.08, 0.08), pick([0x8a8070, 0x9a9080, 0x7a7266, 0xa09684])); }
  st.build(g, true); return g; }
const flagTexC = {};
function flagTex(kind) {
  if (flagTexC[kind]) return flagTexC[kind];
  return (flagTexC[kind] = ctex(256, 170, (c) => {
    if (kind === 'lambda') { c.fillStyle = '#9a1c1c'; c.fillRect(0, 0, 256, 170); c.strokeStyle = '#e8c860'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 30); c.lineTo(86, 140); c.moveTo(128, 30); c.lineTo(170, 140); c.stroke(); }
    else if (kind === 'crescent') { c.fillStyle = '#b0191f'; c.fillRect(0, 0, 256, 170); c.fillStyle = '#f4f0e8'; c.beginPath(); c.arc(104, 85, 44, 0, 7); c.fill(); c.fillStyle = '#b0191f'; c.beginPath(); c.arc(118, 85, 36, 0, 7); c.fill(); c.fillStyle = '#f4f0e8'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.628 - 1.57, r = i % 2 ? 9 : 20; c.lineTo(168 + Math.cos(a) * r, 85 + Math.sin(a) * r); } c.fill(); }
    else if (kind === 'cross') { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, 256, 170); c.fillStyle = '#b0191f'; c.fillRect(104, 0, 48, 170); c.fillRect(0, 61, 256, 48); }
    else if (kind === 'sun') { c.fillStyle = '#244a9a'; c.fillRect(0, 0, 256, 170); c.fillStyle = '#e8c040'; c.beginPath(); c.arc(128, 85, 38, 0, 7); c.fill(); for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 85); c.rotate(i * 0.5236); c.fillRect(-4, -62, 8, 20); c.restore(); } }
    else if (kind === 'eagle') { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, 256, 170); c.fillStyle = '#d8b040'; c.beginPath(); c.moveTo(128, 30); c.lineTo(190, 120); c.lineTo(128, 100); c.lineTo(66, 120); c.fill(); }
    else { c.fillStyle = kind.startsWith('#') ? kind : '#8a2020'; c.fillRect(0, 0, 256, 170); } }));
}
// ---- armies: one instanced mesh per army (hundreds to thousands of soldiers, each a small blocky figure with spear, shield and crest)
const ARMY_KINDS = {
  hoplite: { skin: 0xc9926a, legs: 0xc9926a, kilt: 0x9a1c1c, torso: 0xb98a3a, cape: 0x9a1c1c, helm: 0xb98a3a, crest: 0xa01818, shield: 0x9a1c1c, rim: 0xd0a040, emblem: 0xe8c860, spear: 0x6a4a2a, tip: 0xc8c8d0, round: true, flag: 'lambda' },
  persian: { skin: 0xb98058, legs: 0x2a3a7a, kilt: 0x2a4a9a, torso: 0xd8b030, cape: 0x2a4a9a, helm: 0xe8e0d0, crest: null, shield: 0xa08040, rim: 0x6a4a2a, emblem: null, spear: 0x6a4a2a, tip: 0xc8c8d0, round: false, long: true, flag: 'sun' },
  knight: { skin: 0xd9a072, legs: 0x4a4a52, kilt: 0x3a4a6a, torso: 0x9a9aa4, cape: 0x3a4a6a, helm: 0x8a8a94, crest: null, shield: 0x3a4a6a, rim: 0xb0b0b8, emblem: 0xe0d0a0, spear: 0x6a4a2a, tip: 0xc8c8d0, round: false, flag: 'cross' },
  turkic: { skin: 0xb98058, legs: 0x5a4a3a, kilt: 0xb09060, torso: 0x9a9a9a, cape: 0xc8b078, helm: 0x8a8a94, crest: null, spike: true, shield: 0x9a3a2a, rim: 0x6a4a2a, emblem: null, spear: 0x5a4028, tip: 0xc8c8d0, round: true, long: true, flag: 'crescent' },
  militia: { skin: 0xc9926a, legs: 0x5a4a3a, kilt: 0x6a5a3a, torso: 0x7a6a4a, cape: null, helm: 0x6a6a6a, crest: null, shield: 0x7a5a3a, rim: 0x4a3a2a, emblem: null, spear: 0x6a4a2a, tip: 0xa8a8b0, round: true, flag: '#8a2020' },
};
const armyGeoCache = {};
function soldierGeo(cfg, mounted) {
  const key = JSON.stringify([cfg, !!mounted]); if (armyGeoCache[key]) return armyGeoCache[key]; const P = [], bx = (w, h, d, x, y, z, c, rx = 0, rz = 0) => { const q = new THREE.BoxGeometry(w, h, d); if (rx) q.rotateX(rx); if (rz) q.rotateZ(rz); q.translate(x, y, z); P.push(colGeo(q, c)); };
  const dy = mounted ? 0.52 : 0, ly = cfg.long ? 0.1 : 0;
  if (mounted) { bx(0.14, 0.5, 0.18, -0.3, 1.18, 0.1, cfg.legs, 0, 0.35); bx(0.14, 0.5, 0.18, 0.3, 1.18, 0.1, cfg.legs, 0, -0.35); } else { bx(0.15, 0.8, 0.18, -0.11, 0.4, 0, cfg.legs); bx(0.15, 0.8, 0.18, 0.11, 0.4, 0, cfg.legs); }
  bx(0.5, cfg.long ? 0.75 : 0.34, 0.32, 0, (cfg.long ? 0.55 : 0.84) + dy, 0, cfg.kilt); bx(0.44, 0.5, 0.26, 0, 1.2 + dy, 0, cfg.torso); if (cfg.cape) bx(0.46, 0.72, 0.04, 0, 1.12 + dy, -0.17, cfg.cape);
  bx(0.12, 0.5, 0.12, -0.3, 1.18 + dy, 0.04, cfg.skin, -0.4); bx(0.12, 0.5, 0.12, 0.3, 1.18 + dy, 0.04, cfg.skin, -0.5); bx(0.2, 0.22, 0.2, 0, 1.58 + dy, 0, cfg.skin);
  bx(0.25, 0.2, 0.27, 0, 1.7 + dy, 0, cfg.helm); if (cfg.crest) bx(0.06, 0.2, 0.36, 0, 1.9 + dy, -0.02, cfg.crest); if (cfg.spike) bx(0.04, 0.2, 0.04, 0, 1.92 + dy, 0, cfg.helm);
  const sh = cfg.round ? new THREE.CylinderGeometry(0.45, 0.45, 0.07, 18).rotateX(Math.PI / 2) : new THREE.BoxGeometry(0.62, 0.9, 0.07); sh.translate(-0.4, 1.12 + dy, 0.2); P.push(colGeo(sh, cfg.shield));
  const rim = cfg.round ? new THREE.TorusGeometry(0.45, 0.035, 6, 20) : new THREE.BoxGeometry(0.66, 0.94, 0.05); rim.translate(-0.4, 1.12 + dy, 0.24); P.push(colGeo(rim, cfg.rim)); if (cfg.emblem) { bx(0.07, 0.5, 0.03, -0.46, 1.12 + dy, 0.26, cfg.emblem, 0, -0.35); bx(0.07, 0.5, 0.03, -0.34, 1.12 + dy, 0.26, cfg.emblem, 0, 0.35); }
  const sp = new THREE.CylinderGeometry(0.022, 0.022, 2.7, 5); sp.rotateX(0.18); sp.translate(0.36, 1.45 + dy, 0.1); P.push(colGeo(sp, cfg.spear)); const tp = new THREE.ConeGeometry(0.05, 0.3, 5); tp.rotateX(0.18); tp.translate(0.36, 1.45 + dy + 1.35 * Math.cos(0.18), 0.1 - 1.35 * Math.sin(0.18) * -1 + 0.04); P.push(colGeo(tp, cfg.tip));
  return (armyGeoCache[key] = mergeC(P));
}
function horseGeo() { if (armyGeoCache.horse) return armyGeoCache.horse; const P = [], bx = (w, h, d, x, y, z, rx = 0) => { const q = new THREE.BoxGeometry(w, h, d); if (rx) q.rotateX(rx); q.translate(x, y, z); P.push(colGeo(q, 0xffffff)); };
  bx(0.52, 0.58, 1.4, 0, 1.12, 0); bx(0.46, 0.62, 0.46, 0, 1.18, 0.5); bx(0.22, 0.6, 0.24, 0, 1.5, 0.86, 0.55); bx(0.2, 0.24, 0.52, 0, 1.78, 1.12, 0.5); bx(0.07, 0.3, 0.07, 0, 1.58, 0.72, 0.4); bx(0.08, 0.55, 0.08, 0, 1.0, -0.78, 0.4);
  for (const [lx, lz] of [[-0.17, 0.5], [0.17, 0.5], [-0.17, -0.5], [0.17, -0.5]]) bx(0.13, 0.86, 0.13, lx, 0.43, lz); return (armyGeoCache.horse = mergeC(P)); }
function formation(a) {
  const out = [], shape = a.shape || 'phalanx', g = a.gap || [1.15, 1.35], rows = a.rows || 10, cols = a.cols || 20, n = a.n || rows * cols;
  if (shape === 'phalanx') { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push([(c - (cols - 1) / 2) * g[0], -r * g[1]]); }
  else if (shape === 'wedge') { let r = 0; while (out.length < n) { for (let c = 0; c <= r && out.length < n; c++) out.push([(c - r / 2) * g[0] * 1.2, -r * g[1] * 1.2]); r++; } }
  else if (shape === 'column') { const w = a.cols || 4; for (let i = 0; i < n; i++) out.push([((i % w) - (w - 1) / 2) * g[0], -Math.floor(i / w) * g[1]]); }
  else { const W = a.w || 80, D = a.d || 60; for (let i = 0; i < n; i++) out.push([(rnd() - 0.5) * W, -rnd() * D]); }
  return out;
}
const armyCache = {}; let softTex = null;
function makeArmy(a) {
  const cfg = Object.assign({}, ARMY_KINDS[a.kind || 'hoplite'], a.colors || {}), pts = formation(a), n = pts.length, mounted = !!a.mounted, grp = new THREE.Group(), m4 = new THREE.Matrix4(), col = new THREE.Color();
  const body = new THREE.InstancedMesh(soldierGeo(cfg, mounted), vegMat, n); body.castShadow = true; body.receiveShadow = true; body.frustumCulled = false; grp.add(body);
  let horses = null; if (mounted) { horses = new THREE.InstancedMesh(horseGeo(), vegMat, n); horses.castShadow = true; horses.frustumCulled = false; grp.add(horses); }
  const hc = (a.horseColors || [0x6a4028, 0x3a2a20, 0x8a5a30, 0x2a2420, 0x9a7a50, 0xb0a090]);
  const inst = pts.map(([px, pz]) => ({ px: px + (rnd() - 0.5) * (a.jit ?? 0.35), pz: pz + (rnd() - 0.5) * (a.jit ?? 0.35), ph: rnd() * 6.28, yaw: (rnd() - 0.5) * 0.12, sc: 0.93 + rnd() * 0.14, hc: pick(hc) }));
  inst.forEach((s, i) => { const v = 0.82 + rnd() * 0.3; body.setColorAt(i, col.setRGB(v, v * (0.97 + rnd() * 0.06), v * (0.95 + rnd() * 0.08))); if (horses) horses.setColorAt(i, col.set(s.hc)); });
  const flagsN = a.banners ?? Math.round(n / 70), clothG = new THREE.PlaneGeometry(1.7, 1.15, 8, 3).translate(0.9, 0, 0), clothM = windMat(new THREE.MeshStandardMaterial({ map: flagTex(a.flag || cfg.flag || '#8a2020'), side: THREE.DoubleSide, roughness: 0.85 }), 0.5, true);
  const banners = []; for (let i = 0; i < flagsN; i++) { const k = inst[Math.floor(((i + 0.5) / flagsN) * inst.length) % inst.length]; banners.push(k); }
  const bpole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.05, 5.2, 6).translate(0, 2.6, 0), new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: 0.8 }), Math.max(1, flagsN)), bcloth = new THREE.InstancedMesh(clothG, clothM, Math.max(1, flagsN)); bpole.frustumCulled = bcloth.frustumCulled = false; bpole.castShadow = bcloth.castShadow = true; bpole.count = bcloth.count = flagsN; grp.add(bpole, bcloth);
  const dustN = a.dust === false ? 0 : (a.dust ?? (a.speed ? 500 : 0)); let dust = null; if (dustN) { if (!softTex) softTex = ctex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
    dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(dustN * 3), 3)), new THREE.PointsMaterial({ map: softTex, color: a.dustColor ?? 0xc8b28a, size: 5, sizeAttenuation: true, transparent: true, opacity: 0.22, depthWrite: false, fog: true })); dust.frustumCulled = false; dust.userData.noAO = true; grp.add(dust); }
  const yaw0 = (a.dir || 0) * Math.PI / 180, fx = Math.sin(yaw0), fz = Math.cos(yaw0), cx = a.at[0], cz = a.at[1], sp = a.speed || 0, q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const place = (x, z, yawA) => ({ x: cx + x * Math.cos(yaw0) + z * Math.sin(yaw0), z: cz - x * Math.sin(yaw0) + z * Math.cos(yaw0) });
  grp.userData.update = (lt) => {
    const adv = sp * lt + (a.t0 || 0) * sp; for (let i = 0; i < n; i++) { const s = inst[i], pp = place(s.px, s.pz), x = pp.x + fx * adv, z = pp.z + fz * adv, step = sp ? Math.abs(Math.sin(lt * (sp > 3 ? 7.5 : 4.2) + s.ph)) : 0, y = landH(x, z) + step * (sp > 3 ? 0.16 : 0.07) + (mounted ? 0 : 0);
      e.set(sp ? Math.sin(lt * 4 + s.ph) * 0.03 : 0, yaw0 + s.yaw, sp ? Math.sin(lt * 4.2 + s.ph) * 0.03 : Math.sin(lt * 0.7 + s.ph) * 0.012); q.setFromEuler(e); v.set(x, y, z); sc.setScalar(s.sc * (a.scale || 1)); m4.compose(v, q, sc); body.setMatrixAt(i, m4); if (horses) horses.setMatrixAt(i, m4); }
    body.instanceMatrix.needsUpdate = true; if (horses) horses.instanceMatrix.needsUpdate = true;
    banners.forEach((s, i) => { const pp = place(s.px, s.pz), x = pp.x + fx * adv, z = pp.z + fz * adv; e.set(0, yaw0 + Math.PI / 2 * 0, 0); q.setFromEuler(e); v.set(x + Math.cos(yaw0) * 0.6, landH(x, z), z - Math.sin(yaw0) * 0.6); sc.setScalar(1.1); m4.compose(v, q, sc); bpole.setMatrixAt(i, m4); const mc = new THREE.Matrix4().compose(v.clone().setY(v.y + 4.5), q, sc); bcloth.setMatrixAt(i, mc); });
    bpole.instanceMatrix.needsUpdate = bcloth.instanceMatrix.needsUpdate = true;
    if (dust) { const ps = dust.geometry.attributes.position; for (let i = 0; i < dustN; i++) { const s = inst[(i * 7) % n], pp = place(s.px, s.pz), ph = (lt * 0.5 + (i * 0.137) % 1) % 1; ps.setXYZ(i, pp.x + fx * adv - fx * ph * 3 + Math.sin(i) * 0.8, landH(pp.x, pp.z) + 0.2 + ph * 2.2, pp.z + fz * adv - fz * ph * 3 + Math.cos(i * 1.3) * 0.8); } ps.needsUpdate = true; dust.material.opacity = 0.2 * (sp ? 1 : 0); } };
  return grp;
}

const BUILDERS = { land: buildLand, street: buildStreet, room: buildRoom, vault: buildVault, school: buildSchool, sparta: buildSparta, wall: buildWall, park: buildPark, void: buildVoid };

const setCache = {}; let setCount = 0;
function getSet(name, era, variant, props) {
  const key = [name, era, variant || '', JSON.stringify(props || [])].join('|');
  if (setCache[key]) return setCache[key];
  const g = new THREE.Group(); g.position.x = (setCount++) * 400; scene.add(g);
  buildProps = props || [];
  (BUILDERS[name] || buildVoid)(g, era || 'past', variant || '');
  for (const d of (props || [])) if (PROPS[d.type]) PROPS[d.type](g, Object.assign({ era: era || 'past' }, d)); else if (ITEMS[d.type]) { const it = buildItem(d.type); const bb = new THREE.Box3().setFromObject(it); it.position.set(d.at[0], (d.at[2] ?? 0) - bb.min.y * (d.scale || 1), d.at[1]); it.rotation.y = (d.rot || 0) * Math.PI / 180; it.scale.setScalar(d.scale || 1); g.add(it); }
  flushLeaves(g);
  g.visible = false; return (setCache[key] = g);
}

