// ------------------------------------------------------------ the classroom
function board(p, x, z, rot, lines, o = {}) {      // a blackboard / whiteboard with chalk text
  const g = new THREE.Group(); g.position.set(x, o.y ?? 1.7, z); g.rotation.y = rot; p.add(g);
  const w = o.w || 3.6, h = o.h || 1.4;
  put(g, rb(w + 0.16, h + 0.16, 0.06, 0.02, mat(0x8a6a44, { roughness: 0.6 })), 0, 0, 0);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTex(lines.map((l) => (typeof l === 'string' ? { text: l, color: o.ink || '#f2f2ea', font: '500 ' } : Object.assign({ font: '500 ' }, l))), { w: 1024, h: Math.round(1024 * h / w), size: o.size || 78, size2: o.size || 78, bg: o.bg || '#2c4a3c' }), toneMapped: false })); f.position.z = 0.04; g.add(f);
  return g;
}
function desk(p, x, z, rot = 0) {                  // a school desk and chair, facing -z when rot = 0
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; p.add(g);
  const wood = mat(0xc89a62, { roughness: 0.6 }), steel = mat(0x4a525c, { metalness: 0.7, roughness: 0.4 });
  put(g, rb(0.78, 0.05, 0.52, 0.015, wood), 0, 0.72, 0); for (const [dx, dz] of [[-0.34, -0.2], [0.34, -0.2], [-0.34, 0.2], [0.34, 0.2]]) put(g, cyl(0.015, 0.015, 0.7, 6, steel), dx, 0.36, dz);
  put(g, rb(0.42, 0.04, 0.42, 0.015, wood), 0, 0.44, 0.62); put(g, rb(0.42, 0.4, 0.04, 0.015, wood), 0, 0.68, 0.82); for (const [dx, dz] of [[-0.18, 0.46], [0.18, 0.46], [-0.18, 0.78], [0.18, 0.78]]) put(g, cyl(0.012, 0.012, 0.42, 6, steel), dx, 0.21, dz);
  return g;
}
function buildSchool(g, era, v) {
  ground(g, 12, 12, 0xb08a62, 0, 0.8, 'wood', 6, 6); reflPlane(g, 12, 12, 0, 0.006, 0, { amt: 0.25, dist: 0.004, patch: 0, q: 0.4 });
  const wallM = (c) => surf('plaster', 3, 1, { color: c, rough: 1 });
  for (const [x, y, z, w, h, d, c] of [[0, 1.8, -5, 12, 3.6, 0.2, 0xe8e2cc], [-6, 1.8, 0, 0.2, 3.6, 10, 0xe8e2cc], [6, 1.8, -1.3, 0.2, 3.6, 7.4, 0xe8e2cc], [6, 1.8, 4.3, 0.2, 3.6, 1.4, 0xe8e2cc], [6, 3.0, 3.0, 0.2, 1.2, 1.2, 0xe8e2cc], [0, 3.65, 0, 12, 0.2, 10, 0xf2eee0]]) put(g, rb(w, h, d, 0.04, wallM(c)), x, y, z);
  { const hall = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshBasicMaterial({ color: 0xffe9c0, toneMapped: false })); hall.rotation.y = -Math.PI / 2; hall.position.set(7.2, 1.2, 3.0); g.add(hall); put(g, rb(0.3, 2.4, 0.12, 0.02, mat(0xf2eee0)), 5.95, 1.2, 2.35); put(g, rb(0.3, 2.4, 0.12, 0.02, mat(0xf2eee0)), 5.95, 1.2, 3.65); put(g, rb(0.3, 0.12, 1.4, 0.02, mat(0xf2eee0)), 5.95, 2.4, 3.0); }
  put(g, rb(12, 1.0, 0.22, 0.03, mat(0x4a8a6a, { roughness: 0.8 })), 0, 0.5, -4.95); put(g, rb(0.22, 1.0, 10, 0.03, mat(0x4a8a6a, { roughness: 0.8 })), -5.95, 0.5, 0); put(g, rb(0.22, 1.0, 10, 0.03, mat(0x4a8a6a, { roughness: 0.8 })), 5.95, 0.5, 0);
  for (const wz of [-2.6, 0.6, 3.6]) { put(g, rb(0.1, 1.7, 2.2, 0.02, mat(0xf2eee0)), -5.9, 2.0, wz); const win = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshBasicMaterial({ color: 0x9ab, toneMapped: false })); win.rotation.y = Math.PI / 2; win.position.set(-5.84, 2.0, wz); g.add(win); skyFaces.push(win); }
  if (v !== 'bare') board(g, 0, -4.82, 0, SPEC.boardLines || ['LESSON ONE', '2 + 2 = ?'], { y: 1.95, w: 4.6, h: 1.5 });
  desk(g, -3.6, -3.9, 0); put(g, rb(1.5, 0.06, 0.7, 0.02, mat(0x8a5a34, { roughness: 0.6 })), -3.6, 0.78, -3.6); for (const [dx, dz] of [[-0.65, -0.28], [0.65, -0.28], [-0.65, 0.28], [0.65, 0.28]]) put(g, rb(0.06, 0.75, 0.06, 0.01, mat(0x8a5a34)), -3.6 + dx, 0.38, -3.6 + dz);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) desk(g, -3.0 + c * 1.9 + (r % 2) * 0.1, -2.0 + r * 1.9, 0).rotation.y = 0;
  const clk = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshBasicMaterial({ map: ctex(128, 128, (c) => { c.fillStyle = '#f6f2e6'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.moveTo(64, 64); c.lineTo(94, 76); c.stroke(); }), toneMapped: false })); clk.position.set(3.6, 3.0, -4.84); g.add(clk);
  for (let i = 0; i < 7; i++) { const col = [0xe86a6a, 0x6ac0e8, 0xf2c44a, 0x7ad07a, 0xc08ae8][i % 5], sq = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.65), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); sq.rotation.y = -Math.PI / 2; sq.position.set(5.88, 1.7 + (i % 2) * 0.35, -3.6 + i * 0.7); g.add(sq); }
  const gl = ball(0.28, mat(0x4a7ac0, { roughness: 0.5 })); gl.position.set(-5.0, 1.05, -4.2); g.add(gl); put(g, cyl(0.03, 0.03, 0.5, 8, mat(0x6a4a2a)), -5.0, 0.8, -4.2); put(g, rb(0.7, 0.6, 0.5, 0.03, mat(0x8a5a34)), -5.0, 0.3, -4.2);
  const L = new THREE.PointLight(0xfff0d0, 0, 18, 1.4); L.userData.base = 10; L.position.set(0, 3.2, -0.5); g.add(L); pointLights.push(L);
}

