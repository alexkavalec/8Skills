// ---- character accessories (hats, face, body). Called from makeChar with the character's description.
function addAccessories(c, d, fill, skin) {
  const head = c.head, torso = c.torso, hips = c.hips, C = (x) => fill(x);
  const hb = (parent, w, h, dd, r, col, x, y, z, m) => put(parent, rb(w, h, dd, r, m || C(col)), x, y, z);
  const H = d.hat, hc = d.hatColor ?? 0x3a3f55, ac = d.accent ?? 0xe2b33c;
  if (H) {
    const cone = (r, h, col, y, seg = 16) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), C(col)); m.position.set(0, y, 0); m.castShadow = true; head.add(m); return m; };
    const ring = (r, h, col, y) => { const m = cyl(r, r, h, 20, C(col)); m.position.set(0, y, 0); m.castShadow = true; head.add(m); return m; };
    if (H === 'chef') { hb(head, 0.5, 0.12, 0.5, 0.04, 0xf2f0ea, 0, 0.58, 0); hb(head, 0.56, 0.3, 0.56, 0.12, 0xf2f0ea, 0, 0.78, 0); }
    else if (H === 'tophat') { hb(head, 0.8, 0.05, 0.72, 0.02, hc, 0, 0.56, 0); hb(head, 0.5, 0.42, 0.46, 0.04, hc, 0, 0.79, 0); hb(head, 0.52, 0.08, 0.48, 0.02, ac, 0, 0.64, 0); }
    else if (H === 'crown') { hb(head, 0.6, 0.12, 0.54, 0.03, 0xe2b33c, 0, 0.6, 0, fxMat(0xe2b33c, { rim: 0.4, m: { metalness: 0.8, roughness: 0.3, emissive: 0xe2b33c, emissiveIntensity: 0.25 } })); for (const [x, z] of [[-0.22, 0], [0, 0.2], [0.22, 0], [0, -0.2], [0.12, 0.12], [-0.12, -0.12]]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), C(0xe2b33c)); k.position.set(x, 0.74, z); head.add(k); } ball(0.03, C(0xd83a3a)); }
    else if (H === 'knight') { hb(head, 0.64, 0.34, 0.6, 0.12, 0xaab4c0, 0, 0.5, 0, fxMat(0xaab4c0, { rim: 0.35, m: { metalness: 0.85, roughness: 0.3 } })); hb(head, 0.07, 0.24, 0.05, 0.02, 0x8a929c, 0, 0.38, 0.31); hb(head, 0.06, 0.1, 0.4, 0.02, 0xd83a3a, 0, 0.72, 0); }
    else if (H === 'viking') { hb(head, 0.64, 0.26, 0.6, 0.12, 0x8a929c, 0, 0.55, 0, fxMat(0x8a929c, { m: { metalness: 0.8, roughness: 0.35 } })); for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 10), C(0xf0e8d0)); k.position.set(s * 0.36, 0.7, 0); k.rotation.z = -s * 0.5; head.add(k); } }
    else if (H === 'hood') { hb(head, 0.68, 0.3, 0.64, 0.12, hc, 0, 0.52, -0.02); hb(head, 0.1, 0.5, 0.56, 0.04, hc, 0.33, 0.28, -0.03); hb(head, 0.1, 0.5, 0.56, 0.04, hc, -0.33, 0.28, -0.03); hb(head, 0.68, 0.56, 0.1, 0.05, hc, 0, 0.3, -0.3); }
    else if (H === 'beanie') { hb(head, 0.62, 0.2, 0.58, 0.08, hc, 0, 0.56, 0); hb(head, 0.64, 0.08, 0.6, 0.03, ac, 0, 0.47, 0); const p = ball(0.07, C(0xf2f0ea)); p.position.set(0, 0.7, 0); head.add(p); }
    else if (H === 'pirate') { hb(head, 0.84, 0.1, 0.6, 0.04, 0x20242c, 0, 0.6, 0); hb(head, 0.5, 0.18, 0.5, 0.06, 0x20242c, 0, 0.7, 0); const sk = ball(0.04, C(0xf2f0ea)); sk.position.set(0, 0.7, 0.26); head.add(sk); }
    else if (H === 'wizard' || H === 'witch') { ring(0.46, 0.04, hc, 0.56); const k = cone(0.27, H === 'witch' ? 0.8 : 0.9, hc, 0.99); k.rotation.z = 0.12; ring(0.28, 0.06, ac, 0.62); }
    else if (H === 'cowboy') { hb(head, 0.9, 0.05, 0.74, 0.02, hc, 0, 0.56, 0); hb(head, 0.5, 0.24, 0.48, 0.07, hc, 0, 0.7, 0); hb(head, 0.52, 0.05, 0.5, 0.02, ac, 0, 0.62, 0); }
    else if (H === 'headband') { hb(head, 0.6, 0.08, 0.56, 0.03, hc, 0, 0.46, 0); hb(head, 0.1, 0.1, 0.06, 0.03, hc, -0.3, 0.46, -0.25); }
    else if (H === 'hardhat') { hb(head, 0.62, 0.22, 0.58, 0.1, 0xf2c230, 0, 0.6, 0); hb(head, 0.66, 0.04, 0.72, 0.02, 0xf2c230, 0, 0.52, 0.04); hb(head, 0.08, 0.1, 0.5, 0.03, 0xf2c230, 0, 0.72, 0); }
    else if (H === 'santa') { hb(head, 0.62, 0.34, 0.58, 0.1, 0xd83a3a, 0, 0.64, -0.02); hb(head, 0.66, 0.1, 0.62, 0.04, 0xf2f0ea, 0, 0.5, 0); const p = ball(0.07, C(0xf2f0ea)); p.position.set(0.18, 0.86, -0.08); head.add(p); }
    else if (H === 'pillow') { hb(head, 0.8, 0.17, 0.7, 0.08, hc, 0, 0.62, 0); for (const s of [-1, 1]) hb(head, 0.02, 0.62, 0.06, 0.008, 0xc8a878, s * 0.312, 0.25, 0.08); hb(head, 0.62, 0.02, 0.06, 0.008, 0xc8a878, 0, -0.065, 0.08); }
    else if (H === 'bowler') { hb(head, 0.7, 0.04, 0.64, 0.02, hc, 0, 0.56, 0); hb(head, 0.5, 0.24, 0.46, 0.12, hc, 0, 0.7, 0); }
    else if (H === 'beret') { const b = cyl(0.34, 0.3, 0.1, 20, C(hc)); b.position.set(0.04, 0.59, 0); b.rotation.z = 0.12; b.castShadow = true; head.add(b); hb(head, 0.04, 0.06, 0.04, 0.01, hc, 0.06, 0.66, 0); }
    else if (H === 'turban') { hb(head, 0.66, 0.3, 0.62, 0.14, 0xf0e0c0, 0, 0.58, 0); const j = ball(0.04, C(0xd83a3a)); j.position.set(0, 0.6, 0.32); head.add(j); }
    else if (H === 'astronaut') { const gl = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 16), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2 })); gl.position.set(0, 0.27, 0); gl.userData.noAO = true; head.add(gl); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 24), C(0xf2f0ea)); rg.rotation.x = Math.PI / 2; rg.position.set(0, -0.05, 0); head.add(rg); }
    else if (H === 'marshelmet') { const hg = new THREE.Group(); hg.position.set(0, 0.3, 0.02); head.add(hg); c.helmet = hg; const O = C(ac), wm = new THREE.MeshStandardMaterial({ color: 0xded8ce, roughness: 0.55, side: THREE.DoubleSide }), S = (r, m, a0, a) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 22, a0, a), m); q.scale.y = 0.9; return q; };
      const sh = S(0.6, wm, Math.PI, Math.PI); sh.castShadow = true; hg.add(sh); const rim = (r, m) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 48), m); q.scale.y = 0.9; return q; }; hg.add(rim(0.6, O));
      const vs = new THREE.Group(); hg.add(vs); c.visor = vs; const gl = S(0.575, new THREE.MeshStandardMaterial({ color: 0xffe6cc, transparent: true, opacity: 0.2, roughness: 0.04, metalness: 0.5, depthWrite: false, side: THREE.DoubleSide }), 0, Math.PI); gl.userData.noAO = true; vs.add(gl); vs.add(rim(0.578, wm));
      const rg = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 10, 32), O); rg.rotation.x = Math.PI / 2; rg.position.set(0, -0.42, -0.02); hg.add(rg); for (const s of [-1, 1]) { const e = cyl(0.1, 0.1, 0.07, 18, O); e.rotation.z = Math.PI / 2; e.position.set(s * 0.61, 0, 0); hg.add(e); } }
    else if (H === 'police') { hb(head, 0.62, 0.22, 0.58, 0.06, 0x1c2a44, 0, 0.62, 0); hb(head, 0.5, 0.04, 0.34, 0.02, 0x10141c, 0, 0.55, 0.38); const b = ball(0.035, C(0xe2b33c)); b.position.set(0, 0.62, 0.3); head.add(b); }
    else if (H === 'pilot') { hb(head, 0.6, 0.18, 0.56, 0.08, hc, 0, 0.58, 0); hb(head, 0.64, 0.1, 0.1, 0.03, 0x8a929c, 0, 0.49, 0.28); }
    else if (H === 'sailor') { hb(head, 0.6, 0.18, 0.56, 0.1, 0xf2f0ea, 0, 0.58, 0); hb(head, 0.64, 0.06, 0.6, 0.02, 0x2a3a7a, 0, 0.5, 0); }
    else if (H === 'grad') { hb(head, 0.6, 0.1, 0.56, 0.03, 0x20242c, 0, 0.58, 0); hb(head, 0.8, 0.03, 0.8, 0.01, 0x20242c, 0, 0.66, 0); hb(head, 0.03, 0.2, 0.03, 0.01, ac, 0.34, 0.56, 0.2); }
    else if (H === 'headphones') { const b = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 8, 24, Math.PI), C(0x20242c)); b.position.set(0, 0.3, 0); head.add(b); for (const s of [-1, 1]) hb(head, 0.1, 0.22, 0.2, 0.04, hc, s * 0.32, 0.27, 0); }
    else if (H === 'bunny') { for (const s of [-1, 1]) { hb(head, 0.1, 0.46, 0.06, 0.04, 0xf2f0ea, s * 0.14, 0.8, 0); hb(head, 0.05, 0.34, 0.03, 0.02, 0xf0a0b0, s * 0.14, 0.8, 0.04); } }
    else if (H === 'cat') { for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), C(hc)); k.position.set(s * 0.2, 0.64, 0); head.add(k); } }
    else if (H === 'horns') { for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 8), C(0xd83a3a)); k.position.set(s * 0.2, 0.64, 0.05); k.rotation.z = -s * 0.3; head.add(k); } }
    else if (H === 'halo') { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfff0a0, toneMapped: false })); t.rotation.x = Math.PI / 2; t.position.set(0, 0.8, 0); t.userData.noAO = true; head.add(t); }
    else if (H === 'antenna') { for (const s of [-1, 1]) { const st = cyl(0.012, 0.012, 0.3, 6, C(0x70c070)); st.position.set(s * 0.14, 0.7, 0); st.rotation.z = -s * 0.2; head.add(st); const b = ball(0.045, new THREE.MeshBasicMaterial({ color: 0xa0ff80, toneMapped: false })); b.position.set(s * 0.2, 0.86, 0); b.userData.noAO = true; head.add(b); } }
    else if (H === 'straw') { ring(0.5, 0.03, 0xe0c070, 0.56); hb(head, 0.5, 0.2, 0.5, 0.1, 0xe0c070, 0, 0.66, 0); hb(head, 0.52, 0.05, 0.52, 0.02, 0xd83a3a, 0, 0.6, 0); }
    else if (H === 'fez') { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.26, 18), C(0xb02a3a)); k.position.set(0, 0.68, 0); head.add(k); hb(head, 0.02, 0.2, 0.02, 0.01, ac, 0.2, 0.62, 0); }
    else if (H === 'visor') { hb(head, 0.6, 0.06, 0.58, 0.02, hc, 0, 0.5, 0); hb(head, 0.5, 0.04, 0.3, 0.02, hc, 0, 0.5, 0.38); }
    else if (H === 'bandana') { hb(head, 0.62, 0.12, 0.58, 0.04, hc, 0, 0.5, 0); hb(head, 0.1, 0.18, 0.04, 0.02, hc, -0.2, 0.4, -0.3); }
    else if (H === 'laurel') { hb(head, 0.6, 0.06, 0.56, 0.02, 0x4a9a4a, 0, 0.52, 0); for (const s of [-1, 1]) hb(head, 0.1, 0.06, 0.06, 0.02, 0x4a9a4a, s * 0.28, 0.58, 0.2); }
  }
  const F = d.faceGear, fc = d.faceColor ?? 0x3a2a20;
  if (F) {
    if (F === 'beard') { hb(head, 0.5, 0.26, 0.1, 0.05, fc, 0, 0.1, 0.24); hb(head, 0.08, 0.3, 0.4, 0.03, fc, 0.27, 0.15, 0); hb(head, 0.08, 0.3, 0.4, 0.03, fc, -0.27, 0.15, 0); }
    else if (F === 'longbeard') { hb(head, 0.5, 0.5, 0.1, 0.05, fc, 0, -0.04, 0.24); hb(head, 0.08, 0.3, 0.4, 0.03, fc, 0.27, 0.15, 0); hb(head, 0.08, 0.3, 0.4, 0.03, fc, -0.27, 0.15, 0); hb(head, 0.3, 0.2, 0.06, 0.04, fc, 0, -0.3, 0.2); }
    else if (F === 'mustache') hb(head, 0.26, 0.07, 0.07, 0.03, fc, 0, 0.17, 0.27);
    else if (F === 'eyepatch') { hb(head, 0.17, 0.15, 0.04, 0.03, 0x15171d, 0.13, 0.3, 0.27); hb(head, 0.6, 0.025, 0.04, 0.01, 0x15171d, 0, 0.36, 0.26); }
    else if (F === 'sunglasses') { hb(head, 0.46, 0.11, 0.05, 0.04, 0x10141c, 0, 0.3, 0.275, fxMat(0x10141c, { m: { roughness: 0.1, metalness: 0.4 } })); }
    else if (F === 'mask') hb(head, 0.5, 0.24, 0.06, 0.04, 0xcfe6f2, 0, 0.1, 0.27);
    else if (F === 'bandit') { hb(head, 0.5, 0.2, 0.06, 0.04, 0xb02a3a, 0, 0.09, 0.27); hb(head, 0.5, 0.12, 0.06, 0.04, 0x15171d, 0, 0.31, 0.275); }
    else if (F === 'ninja') { hb(head, 0.58, 0.3, 0.54, 0.05, 0x15171d, 0, 0.12, 0); hb(head, 0.58, 0.06, 0.54, 0.02, 0x15171d, 0, 0.46, 0); }
    else if (F === 'goggles') { for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 18), C(0x8a929c)); t.position.set(s * 0.14, 0.3, 0.27); head.add(t); } hb(head, 0.6, 0.04, 0.04, 0.01, hc, 0, 0.3, 0.0); }
    else if (F === 'monocle') { const t = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 18), C(0xe2b33c)); t.position.set(0.15, 0.3, 0.27); head.add(t); }
    else if (F === 'blush') { for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: 0xff8aa0, transparent: true, opacity: 0.5 })); p.position.set(s * 0.17, 0.16, 0.262); p.userData.noAO = true; head.add(p); } }
    else if (F === 'scar') hb(head, 0.02, 0.18, 0.02, 0.01, 0xb04040, -0.14, 0.3, 0.265);
    else if (F === 'rbeard') { hb(head, 0.5, 0.26, 0.1, 0.05, 0xc0501a, 0, 0.1, 0.24); hb(head, 0.08, 0.3, 0.4, 0.03, 0xc0501a, 0.27, 0.15, 0); hb(head, 0.08, 0.3, 0.4, 0.03, 0xc0501a, -0.27, 0.15, 0); }
  }
  const B = d.body, bc = d.bodyColor ?? 0xc0392b;
  if (B) {
    const tb = (w, h, dd, r, col, x, y, z, m) => put(torso, rb(w, h, dd, r, m || C(col)), x, y, z);
    if (B === 'cape') { tb(0.66, 1.0, 0.05, 0.03, bc, 0, 0.2, -0.22); tb(0.7, 0.12, 0.36, 0.05, bc, 0, 0.68, 0); }
    else if (B === 'backpack') { tb(0.44, 0.52, 0.22, 0.07, bc, 0, 0.36, -0.26); tb(0.3, 0.2, 0.06, 0.03, 0x20242c, 0, 0.2, -0.38); for (const s of [-1, 1]) tb(0.06, 0.5, 0.05, 0.02, 0x20242c, s * 0.18, 0.4, 0.18); }
    else if (B === 'lifesupport') { tb(0.5, 0.6, 0.24, 0.07, bc, 0, 0.36, -0.28); tb(0.36, 0.1, 0.06, 0.03, ac, 0, 0.52, -0.4); tb(0.3, 0.2, 0.07, 0.03, 0xcfc8be, 0, 0.38, 0.18); tb(0.07, 0.05, 0.03, 0.01, 0x6ad0ff, -0.08, 0.41, 0.215, new THREE.MeshBasicMaterial({ color: 0x6ad0ff, toneMapped: false })); tb(0.07, 0.05, 0.03, 0.01, 0xff7a3a, 0.08, 0.41, 0.215, new THREE.MeshBasicMaterial({ color: 0xff7a3a, toneMapped: false })); tb(0.61, 0.06, 0.36, 0.02, ac, 0, 0.12, 0); }
    else if (B === 'apron') { tb(0.52, 0.5, 0.04, 0.02, 0xf2f0ea, 0, 0.26, 0.19); tb(0.3, 0.12, 0.05, 0.02, 0xe8e2d0, 0, 0.2, 0.22); for (const s of [-1, 1]) tb(0.05, 0.3, 0.04, 0.01, 0xf2f0ea, s * 0.18, 0.55, 0.18); }
    else if (B === 'tie') { tb(0.07, 0.34, 0.03, 0.01, bc, 0, 0.5, 0.18); tb(0.1, 0.08, 0.04, 0.02, bc, 0, 0.66, 0.18); }
    else if (B === 'bowtie') { tb(0.2, 0.08, 0.04, 0.02, bc, 0, 0.66, 0.18); }
    else if (B === 'badge') { const b = ball(0.05, fxMat(0xe2b33c, { m: { metalness: 0.8, roughness: 0.3 } })); b.position.set(0.17, 0.52, 0.18); b.scale.z = 0.3; torso.add(b); }
    else if (B === 'vest') { tb(0.64, 0.46, 0.37, 0.04, bc, 0, 0.42, 0); tb(0.62, 0.05, 0.38, 0.01, 0xe8e8e0, 0, 0.3, 0); }
    else if (B === 'armor') { const am = fxMat(0xaab4c0, { rim: 0.35, m: { metalness: 0.85, roughness: 0.32 } }); tb(0.64, 0.5, 0.38, 0.06, 0, 0, 0.4, 0, am); for (const s of [-1, 1]) { const p = ball(0.15, am); p.position.set(s * 0.4, 0.66, 0); p.scale.set(1, 0.7, 1); torso.add(p); } tb(0.5, 0.08, 0.38, 0.02, 0x7a4a2a, 0, 0.12, 0); }
    else if (B === 'labcoat') { tb(0.68, 0.7, 0.38, 0.05, 0xf4f4f0, 0, 0.34, 0); tb(0.3, 0.05, 0.4, 0.02, 0xf4f4f0, 0, 0.64, 0); put(hips, rb(0.66, 0.34, 0.36, 0.05, C(0xf4f4f0)), 0, -0.22, 0); }
    else if (B === 'robe') { tb(0.68, 0.7, 0.38, 0.05, bc, 0, 0.34, 0); put(hips, rb(0.72, 0.62, 0.42, 0.08, C(bc)), 0, -0.3, 0); tb(0.16, 0.7, 0.04, 0.02, d.accent ?? 0xe2b33c, 0, 0.34, 0.2); }
    else if (B === 'overalls') { tb(0.62, 0.3, 0.36, 0.04, bc, 0, 0.14, 0); tb(0.3, 0.26, 0.04, 0.02, bc, 0, 0.44, 0.18); for (const s of [-1, 1]) tb(0.07, 0.5, 0.35, 0.02, bc, s * 0.17, 0.4, 0.0); }
    else if (B === 'wings') { for (const s of [-1, 1]) { const w = rb(0.7, 0.5, 0.04, 0.04, C(d.wing ?? 0xf6f6ff)); w.position.set(s * 0.45, 0.5, -0.24); w.rotation.set(0, s * 0.5, s * -0.5); torso.add(w); } }
    else if (B === 'quiver') { const q = cyl(0.07, 0.06, 0.5, 10, C(0x6a4326)); q.position.set(0.1, 0.4, -0.25); q.rotation.z = 0.35; torso.add(q); for (const x of [-0.02, 0.03, 0.08]) { const a = cyl(0.01, 0.01, 0.14, 5, C(0xd0c090)); a.position.set(0.17 + x, 0.68, -0.25); a.rotation.z = 0.35; torso.add(a); } tb(0.05, 0.8, 0.03, 0.01, 0x6a4326, 0, 0.35, 0.17).rotation.z = 0.5; }
    else if (B === 'sash') { const s = tb(0.1, 0.9, 0.36, 0.02, bc, 0, 0.36, 0.0); s.rotation.z = 0.7; }
    else if (B === 'medal') { const m = ball(0.045, fxMat(0xe2b33c, { m: { metalness: 0.8, roughness: 0.3 } })); m.position.set(0, 0.5, 0.18); m.scale.z = 0.3; torso.add(m); tb(0.04, 0.2, 0.03, 0.01, 0xd83a3a, 0, 0.62, 0.17); }
    else if (B === 'stripes') { for (const y of [0.1, 0.26, 0.42, 0.58]) tb(0.62, 0.07, 0.35, 0.02, 0x20242c, 0, y, 0); }
    else if (B === 'tutu') { put(hips, rb(0.9, 0.08, 0.7, 0.04, C(bc)), 0, -0.1, 0); }
    else if (B === 'poncho') { tb(0.92, 0.5, 0.5, 0.1, bc, 0, 0.5, 0); tb(0.5, 0.2, 0.52, 0.06, d.accent ?? 0xe2b33c, 0, 0.4, 0); }
    else if (B === 'toolbelt') { tb(0.64, 0.07, 0.36, 0.02, 0x6a4326, 0, 0.05, 0); tb(0.1, 0.16, 0.1, 0.02, 0x8a5a3a, 0.28, -0.03, 0.12); tb(0.05, 0.2, 0.04, 0.01, 0xaab4c0, -0.22, -0.02, 0.2); }
  }
}
