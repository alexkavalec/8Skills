
// ------------------------------------------------------------ solid bodies: every limb, prop and wall is a real box that nothing may pass through
// OBB = { c: centre, u: [3 unit axes], h: [3 half sizes] } in world metres. PARTS lists the rig's boxes (rig units) by joint.
const PARTS = [
  ['head', (c) => c.head, [0, 0.27, 0], [0.28, 0.27, 0.25]], ['torso', (c) => c.torso, [0, 0.35, 0], [0.3, 0.33, 0.165]], ['hips', (c) => c.hips, [0, -0.02, 0], [0.25, 0.095, 0.155]],
  ...[0, 1].flatMap((i) => [['thigh' + i, (c) => c.legs[i].th, [0, -0.19, 0], [0.115, 0.2, 0.115]], ['shin' + i, (c) => c.legs[i].sh, [0, -0.15, 0], [0.105, 0.16, 0.105]], ['foot' + i, (c) => c.legs[i].sh, [0, -0.35, 0.045], [0.11, 0.05, 0.15]],
    ['arm' + i, (c) => c.arms[i].ar, [0, -0.15, 0], [0.08, 0.17, 0.08]], ['fore' + i, (c) => c.arms[i].fo, [0, -0.14, 0], [0.075, 0.15, 0.075]], ['hand' + i, (c) => c.arms[i].fo, [0, -0.365, 0.005], [0.06, 0.075, 0.06]]]),
];
function obbFrom(mw, cx, cy, cz, hx, hy, hz) {
  const e = mw.elements, u = [], h = [hx, hy, hz];
  for (let a = 0; a < 3; a++) { const x = e[a * 4], y = e[a * 4 + 1], z = e[a * 4 + 2], l = Math.hypot(x, y, z) || 1e-9; u.push([x / l, y / l, z / l]); h[a] *= l; }
  return { c: [e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14]], u, h };
}
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// how far (metres) two boxes are inside each other; <= 0 when they are apart (separating axis test)
function obbPen(A, B) {
  const d = [B.c[0] - A.c[0], B.c[1] - A.c[1], B.c[2] - A.c[2]]; let best = 1e9;
  const test = (ax) => { let ra = 0, rb_ = 0; for (let i = 0; i < 3; i++) { ra += A.h[i] * Math.abs(dot3(A.u[i], ax)); rb_ += B.h[i] * Math.abs(dot3(B.u[i], ax)); } const p = ra + rb_ - Math.abs(dot3(d, ax)); if (p < best) best = p; return p > 0; };
  for (const u of A.u) if (!test(u)) return best; for (const u of B.u) if (!test(u)) return best;
  for (const a of A.u) for (const b of B.u) { const x = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...x); if (l < 0.05) continue; if (!test([x[0] / l, x[1] / l, x[2] / l])) return best; }
  return best;
}
// signed distance from a point to a box (negative inside)
function sdObb(B, x, y, z) {
  const d0 = x - B.c[0], d1 = y - B.c[1], d2 = z - B.c[2]; let out = 0, inn = -1e9;
  for (let i = 0; i < 3; i++) { const u = B.u[i], q = Math.abs(d0 * u[0] + d1 * u[1] + d2 * u[2]) - B.h[i]; if (q > 0) out += q * q; if (q > inn) inn = q; }
  return out > 0 ? Math.sqrt(out) : inn;
}
const partObb = (c, p) => obbFrom(p[1](c).matrixWorld, ...p[2], ...p[3]);
// ---- the solid meshes of a set. Doors and cars move, so theirs are measured again each time.
function meshObbs(root, L, skip) {
  const m4 = new THREE.Matrix4();
  const walk = (o) => {
    if (o.userData.soft || skip && skip(o)) return; for (const ch of o.children) walk(ch);
    if (!o.isMesh || !o.geometry || !o.visible) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!mt || mt.isMeshBasicMaterial || mt.isShaderMaterial || mt.transparent || mt.alphaTest > 0 || /Plane|Circle|Ring|Shape/.test(o.geometry.type)) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (!b) return;
    const ty = o.geometry.type, k = /Sphere|Icosa/.test(ty) ? [0.72, 0.8, 0.72] : /Cyl|Cone/.test(ty) ? [0.84, 1, 0.84] : /Torus/.test(ty) ? null : [1, 1, 1]; if (!k) return;
    const add = (mw) => { const q = obbFrom(mw, (b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2, (b.max.x - b.min.x) / 2 * k[0], (b.max.y - b.min.y) / 2 * k[1], (b.max.z - b.min.z) / 2 * k[2]);
      const ex = [0, 1, 2].map((a) => q.h[0] * Math.abs(q.u[0][a]) + q.h[1] * Math.abs(q.u[1][a]) + q.h[2] * Math.abs(q.u[2][a]));
      if (Math.min(...q.h) < 0.004) return; q.min = q.c.map((v, i) => v - ex[i]); q.max = q.c.map((v, i) => v + ex[i]); if (q.max[1] < 0.02) return;
      q.name = `${o.userData.name || 'solid'} at ${q.c[0] % 400 > 200 ? (q.c[0] % 400 - 400).toFixed(1) : (q.c[0] % 400).toFixed(1)},${q.c[2].toFixed(1)} y${q.min[1].toFixed(2)}..${q.max[1].toFixed(2)}`; L.push(q); };
    if (o.isInstancedMesh) { if (o.count > 600) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); add(m4.clone().premultiply(o.matrixWorld)); } } else add(o.matrixWorld);
  };
  walk(root); return L;
}
let curSet = null;
function staticObbs(set) { if (!set.userData.obbs) { set.updateMatrixWorld(true); const cars = new Set((set.userData.cars || []).map((q) => q.obj)); set.userData.obbs = meshObbs(set, [], (o) => !!o.userData.door || cars.has(o)); } return set.userData.obbs; }
function movingObbs(set) { const L = []; set.traverse((o) => { if (o.userData.door) { o.updateMatrixWorld(true); meshObbs(o, L); } }); for (const q of set.userData.cars || []) if (q.obj.visible) { q.obj.updateMatrixWorld(true); meshObbs(q.obj, L); } return L; }
const allObbs = (set) => { if (!set.userData.mov0) set.userData.mov0 = movingObbs(set); return set.userData.mov0.length ? staticObbs(set).concat(set.userData.mov0) : staticObbs(set); };   // for heights (steps, seats): door steps do not move
// the top of the highest surface under (x, z) that lies between lo and hi
function topUnder(L, x, z, lo, hi, pad = 0) { let t = -1e9, s = null; for (const q of L) { if (q.max[1] <= lo || q.max[1] > hi || x < q.min[0] - pad || x > q.max[0] + pad || z < q.min[2] - pad || z > q.max[2] + pad) continue; if (q.max[1] > t) { t = q.max[1]; s = q; } } return s ? t : null; }
// the height someone's feet stand on: the ground, or a step or rug on it (up to 0.2 m), eased over the edge
function standY(x, z, off) {
  const g = gAt(x, z); if (!curSet || curLand) return g; const L = curSet.userData.low || (curSet.userData.low = allObbs(curSet).filter((q) => !/bed|bench|chair|sofa|table|seat/.test(q.name) && q.max[1] < 2.2 && q.max[0] - q.min[0] > 0.25 && q.max[2] - q.min[2] > 0.25 && q.u[1][1] > 0.99));
  let h = g; for (let i = 0; i < 8; i++) { const nx = topUnder(L, x + off, z, h - 0.02, h + 0.2); if (nx === null || nx <= h + 0.001) break; h = nx; } if (!L.length) return h;
  let s = 0; for (const [dx, dz] of [[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]]) { const v = topUnder(L, x + off + dx, z + dz, -0.5, h + 0.2); s += Math.max(gAt(x + dx, z + dz), v === null ? -1e9 : v); } return s / 5;
}
// ---- stand on the lowest part: hips height so that the lowest sole (or knee, or back when lying) touches the surface
const _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
function lowestY(c, lying) {
  c.hips.position.y = 0; c.hips.updateMatrix(); let lo = 1e9;
  const pts = (m, p) => { const e = m.elements; for (let i = 0; i < 8; i++) { const x = p[0][0] + (i & 1 ? 1 : -1) * p[1][0], y = p[0][1] + (i & 2 ? 1 : -1) * p[1][1], z = p[0][2] + (i & 4 ? 1 : -1) * p[1][2]; lo = Math.min(lo, e[1] * x + e[5] * y + e[9] * z + e[13]); } };
  for (const l of c.legs) { l.th.updateMatrix(); l.sh.updateMatrix(); _m1.multiplyMatrices(c.hips.matrix, l.th.matrix); pts(_m1, [[0, -0.19, 0], [0.1, 0.19, 0.1]]); _m2.multiplyMatrices(_m1, l.sh.matrix); pts(_m2, [[0, -0.35, 0.045], [0.1, 0.05, 0.14]]); }
  if (lying) { pts(c.hips.matrix, [[0, -0.02, 0], [0.25, 0.095, 0.155]]); c.torso.updateMatrix(); _m1.multiplyMatrices(c.hips.matrix, c.torso.matrix); pts(_m1, [[0, 0.35, 0], [0.3, 0.33, 0.165]]); }
  return lo;
}
// ---- arms: the nearest pose to the animated one in which the arm is outside the head, body, legs, other arm and furniture, and (with a target) the hand is on it
const ARM_PTS = [[0, -0.1, 0.074], [0, -0.2, 0.09], [0, -0.3, 0.092], [1, -0.06, 0.09], [1, -0.15, 0.088], [1, -0.24, 0.088], [1, -0.34, 0.076], [1, -0.4, 0.07]];
const ARM_LIM = [[-3.3, 1.0], [-1.3, 1.3], [-3.1, 3.1], [-2.6, 0], [-1.0, 1.0]];
function solveArm(c, i, obst, target, wT) {
  const a = c.arms[i], S = c.S, M = c.torso.matrixWorld.elements, sx = i ? 0.4 : -0.4, side = i ? 1 : -1;
  const q0 = [a.ar.rotation.x, a.ar.rotation.y, a.ar.rotation.z, a.fo.rotation.x, a.fo.rotation.z]; for (let k = 0; k < 5; k++) q0[k] = clamp(q0[k], ...ARM_LIM[k]);
  const Ra = new THREE.Matrix4(), Rf = new THREE.Matrix4(), eu = new THREE.Euler(); let q = q0.slice(); const lam = target ? 0.02 : 0.05, hand = [0, 0, 0];
  const res = (p, out) => {
    Ra.makeRotationFromEuler(eu.set(p[0], p[1], p[2])); Rf.makeRotationFromEuler(eu.set(p[3], 0, p[4])); const e = Ra.elements, f = Rf.elements; out.length = 0;
    for (const [seg, y, r] of ARM_PTS) {
      let lx = 0, ly = y, lz = 0; if (seg) { lx = f[4] * y; ly = f[5] * y - 0.33; lz = f[6] * y; }
      const tx = e[0] * lx + e[4] * ly + e[8] * lz + sx, ty = e[1] * lx + e[5] * ly + e[9] * lz + 0.58, tz = e[2] * lx + e[6] * ly + e[10] * lz;
      const wx = M[0] * tx + M[4] * ty + M[8] * tz + M[12], wy = M[1] * tx + M[5] * ty + M[9] * tz + M[13], wz = M[2] * tx + M[6] * ty + M[10] * tz + M[14];
      if (y === -0.34) { hand[0] = wx; hand[1] = wy; hand[2] = wz; }
      const hd = seg && y < -0.3; for (const o of obst) { if (o.soft && hd) { out.push(0); continue; } const s = (r + (o.pad || 0)) * S - sdObb(o, wx, wy, wz); out.push(s > 0 ? s : 0); }
    }
    if (target) for (let k = 0; k < 3; k++) out.push((hand[k] - target[k]) * wT);
    for (let k = 0; k < 5; k++) out.push((p[k] - q0[k]) * lam); return out;
  };
  const E0 = (r) => r.reduce((s, v) => s + v * v, 0), nT = target ? 8 : 5, worst = (r) => { let m = 0; for (let k = 0; k < r.length - nT; k++) if (r[k] > m) m = r[k]; return m; };
  const r0 = res(q, []); if (!target && worst(r0) < 0.004) { a.ar.rotation.set(q[0], q[1], q[2]); a.fo.rotation.set(q[3], 0, q[4]); return; }
  const descend = (q) => { let r = res(q, []), E = E0(r), mu = 1e-4;
    for (let it = 0; it < 16; it++) {
      const J = [], tmp = []; for (let k = 0; k < 5; k++) { const p = q.slice(); p[k] += 0.004; res(p, tmp); J.push(tmp.map((v, n) => (v - r[n]) / 0.004)); }
      const A = J.map((x, m) => J.map((y, n) => x.reduce((s, v, k) => s + v * y[k], 0) + (m === n ? mu : 0))), b = J.map((x) => -x.reduce((s, v, k) => s + v * r[k], 0));
      for (let m = 0; m < 5; m++) { const pv = A[m][m] || 1e-9; for (let n = m + 1; n < 5; n++) { const f = A[n][m] / pv; for (let k = m; k < 5; k++) A[n][k] -= f * A[m][k]; b[n] -= f * b[m]; } }
      const dx = [0, 0, 0, 0, 0]; for (let m = 4; m >= 0; m--) { let s = b[m]; for (let k = m + 1; k < 5; k++) s -= A[m][k] * dx[k]; dx[m] = clamp(s / (A[m][m] || 1e-9), -0.5, 0.5); }
      const p = q.map((v, k) => clamp(v + dx[k], ...ARM_LIM[k])), r2 = res(p, []), E2 = E0(r2);
      if (E2 < E) { const gain = E - E2; q = p; r = r2; E = E2; mu = Math.max(1e-6, mu * 0.3); if (gain < 1e-8) break; } else { mu *= 12; if (mu > 1) break; }
    }
    return [q, E, worst(r)]; };
  // try from the animated pose first; if the arm is still stuck, start again from a freer one (elbow out, then hands well in front)
  let best = descend(q); const freer = [q0.map((v, k) => [v + 0.35, 0, v + side * 0.45, v * 0.75, v][k]), [-0.9, 0, side * 0.35, -0.8, 0]]; for (const f of freer) { if (best[2] < 0.012) break; const c2 = descend(f); if (c2[2] < best[2] - 0.004) best = c2; } q = best[0];
  a.ar.rotation.set(q[0], q[1], q[2]); a.fo.rotation.set(q[3], 0, q[4]);
}
// run after the pose is set: elbows and knees bend only the way they can, arms stay outside everything solid, hands land on what they touch
function solidify(c, touch, near) {
  c.root.updateMatrixWorld(true); const own = ['head', 'torso', 'hips', 'thigh0', 'thigh1', 'shin0', 'shin1'].map((n) => partObb(c, PARTS.find((p) => p[0] === n)));
  own[0].pad = 0.025;   // the hand is a box, not a ball: keep its corners off a turned face too
  const w = c.root.position, lst = near ? near.filter((q) => q.max[1] > 0.1 && Math.max(q.min[0] - w.x, w.x - q.max[0], 0) < 1.05 * c.S && Math.max(q.min[2] - w.z, w.z - q.max[2], 0) < 1.05 * c.S && q.min[1] < w.y + 2.3) : [];
  const obst = own.concat(lst);
  for (const i of [0, 1]) { const tg = touch[i]; let tgt = null;
    if (tg) { const h = c.arms[i].fo.localToWorld(new THREE.Vector3(0, -0.34, 0)); tgt = [lerp(h.x, tg.p[0], tg.k), lerp(h.y, tg.p[1], tg.k), lerp(h.z, tg.p[2], tg.k)]; }
    const other = i ? ['arm0', 'fore0', 'hand0'].map((n) => partObb(c, PARTS.find((p) => p[0] === n))) : [];
    solveArm(c, i, obst.concat(other), tgt, tg ? 1.5 : 0); c.arms[i].ar.updateMatrixWorld(true); }
}
// a wrist: food, drinks, letters and notes are kept level in front of the hand, whatever the forearm does; cases hang straight down
const CARRY = new Set(['briefcase', 'suitcase', 'bag', 'bucket', 'toolbox']), LEVEL_EXTRA = new Set(['pumice_stone', 'umbrella', 'big_umbrella', 'letter', 'banknote', 'ticket', 'envelope_stamp', 'candle', 'lantern']), TIP_IN = new Set(['pizza_slice', 'gold_fork']);
const isLevel = (k) => CARRY.has(k) || LEVEL_EXTRA.has(k) || !!ITEMS[k] && /food|drink/.test(ITEMS[k].cat);
// a violin: the neck lies in the left hand, the body under the chin, and the right hand draws the bow over the strings
function bowing(c, tch, t) { c.root.updateMatrixWorld(true); const S = c.S, q = c.root.getWorldQuaternion(new THREE.Quaternion()), o = c.arms[1].ar.getWorldPosition(new THREE.Vector3()).lerp(c.arms[0].ar.getWorldPosition(new THREE.Vector3()), 0.5), P = (x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(S).applyQuaternion(q).add(o);
  const s = 0.33 + 0.13 * Math.sin(t * 5.2) * (0.75 + 0.25 * Math.sin(t * 1.7)), n = P(0.45, 0.0, 0.56), b = P(0.27, 0.12, 0.33); tch[1] = { p: n.toArray(), k: 1 }; tch[0] = { p: P(0.27 - 0.79 * s, 0.1, 0.33 + 0.61 * s).toArray(), k: 1 }; c.bridge = b; c.vq = q; }
function levelHeld(c, kind) {
  if (kind === 'violin' && c.bridge) { const S = c.S, fo = c.held.parent, bow = c.held.getObjectByName('bow'), hand = fo.localToWorld(new THREE.Vector3(0, -0.36, 0)), d = new THREE.Vector3(0.6, 0.03, 0.8).normalize().applyQuaternion(c.vq), up = new THREE.Vector3(0, 1, 0), x = d.clone().cross(up).normalize(), z = x.clone().cross(d), rw = fo.getWorldQuaternion(new THREE.Quaternion());
    hand.addScaledVector(up, 0.075 * S).addScaledVector(d, -0.27 * S); const qw = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z)); c.held.position.copy(fo.worldToLocal(hand)); c.held.quaternion.copy(rw.invert().multiply(qw)); c.held.updateMatrixWorld(true);
    if (bow) { const h0 = c.arms[0].fo.localToWorld(new THREE.Vector3(0, -0.36, 0)).addScaledVector(up, 0.05 * S), g = c.held.localToWorld(new THREE.Vector3(0, -0.02, 0.075)), dir = g.sub(h0).normalize(); bow.position.copy(c.held.worldToLocal(h0)); bow.quaternion.copy(qw.invert().multiply(new THREE.Quaternion().setFromUnitVectors(up, dir))); bow.updateMatrixWorld(true); } return; }
  if (!isLevel(kind)) { c.held.quaternion.identity(); c.held.position.set(0, -0.36, 0.07); return; }
  const fo = c.held.parent; fo.updateMatrixWorld(true); const qf = fo.getWorldQuaternion(new THREE.Quaternion()).invert(), qr = c.root.getWorldQuaternion(new THREE.Quaternion());
  const fwd = CARRY.has(kind) ? [0, 0, 0] : TIP_IN.has(kind) ? [0, 0.03, 0.05] : [0, 0.02, 0.1], S = c.S, hand = fo.localToWorld(new THREE.Vector3(0, -0.36, 0));
  hand.add(new THREE.Vector3(...fwd).multiplyScalar(S).applyQuaternion(qr)); c.held.position.copy(fo.worldToLocal(hand)); c.held.quaternion.copy(qf.multiply(qr)); if (CARRY.has(kind)) c.held.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)); if (TIP_IN.has(kind)) c.held.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)); c.held.updateMatrixWorld(true);
}
