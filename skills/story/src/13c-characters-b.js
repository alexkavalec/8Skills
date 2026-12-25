function makeChar(d) {
  d = Object.assign({}, CHARS[d.preset] || {}, d);
  const root = new THREE.Group(), S = d.scale || 0.92;
  const fill = (c, o = {}) => fxMat(c, { rim: 0.32, m: Object.assign({ emissive: c, emissiveIntensity: 0.1, roughness: 0.62 }, o) });
  const skin = fxMat(d.skin || 0xc98d66, { sss: 0.4, rim: 0.3, m: { emissive: d.skin || 0xc98d66, emissiveIntensity: 0.06, roughness: 0.6 } });
  const top = fill(d.top || 0x4a6fd0), bot = fill(d.bottom || 0x3b4560), belt = fill(new THREE.Color(d.bottom || 0x3b4560).multiplyScalar(0.62).getHex()), shoe = fill(d.shoes || 0x2a2a30, { roughness: 0.5 });
  const R = 0.04, dress = d.style === 'dress';
  const hips = new THREE.Group(); hips.position.y = 0.8; root.add(hips);
  const c = { root, hips, S, legs: [], arms: [], d };
  const torso = new THREE.Group(); hips.add(torso); c.torso = torso;
  put(torso, rb(0.6, 0.66, 0.33, R, top), 0, 0.35, 0);
  put(hips, rb(0.5, 0.19, 0.31, 0.03, dress ? top : belt), 0, -0.02, 0);
  if (dress) put(hips, rb(0.64, 0.38, 0.4, 0.05, top), 0, -0.14, 0);
  if (d.style === 'hoodie') put(torso, rb(0.44, 0.14, 0.2, 0.05, top), 0, 0.7, -0.17);
  put(torso, rb(0.16, 0.15, 0.16, 0.025, skin), 0, 0.74, 0);                        // neck block
  for (const s of [-1, 1]) {
    const th = new THREE.Group(); th.position.set(s * 0.145, -0.04, 0); hips.add(th);
    const legM = dress ? skin : bot;
    put(th, rb(0.23, 0.4, 0.23, 0.035, legM), 0, -0.19, 0);
    const sh = new THREE.Group(); sh.position.set(0, -0.4, 0); th.add(sh);
    put(sh, rb(0.21, 0.34, 0.21, 0.035, legM), 0, -0.16, 0); put(sh, rb(0.22, 0.1, 0.3, 0.035, shoe), 0, -0.35, 0.045);
    c.legs.push({ th, sh });
    const ar = new THREE.Group(); ar.position.set(s * 0.4, 0.58, 0); torso.add(ar);
    const sleeveM = dress ? skin : top;
    put(ar, rb(0.16, 0.34, 0.16, 0.04, sleeveM), 0, -0.15, 0);
    const fo = new THREE.Group(); fo.position.set(0, -0.33, 0); ar.add(fo);
    put(fo, rb(0.15, 0.3, 0.15, 0.04, sleeveM), 0, -0.14, 0); const hand = put(fo, rb(0.12, 0.09, 0.12, 0.035, skin), 0, -0.33, 0); put(fo, rb(0.105, 0.075, 0.11, 0.03, skin), 0, -0.4, 0.005); put(fo, rb(0.04, 0.085, 0.045, 0.018, skin), s * -0.07, -0.37, 0.045).rotation.z = s * 0.35; put(fo, rb(0.152, 0.03, 0.152, 0.012, sleeveM), 0, -0.285, 0);
    put(torso, rb(0.14, 0.13, 0.14, 0.03, sleeveM), s * 0.335, 0.575, 0); put(ar, rb(0.135, 0.12, 0.135, 0.05, sleeveM), 0, -0.325, 0); put(th, rb(0.19, 0.14, 0.19, 0.06, legM), 0, -0.39, 0);   // shoulder, elbow and knee blocks: no gap opens when a limb bends
    c.arms.push({ ar, fo, hand });
  }
  const head = new THREE.Group(); head.position.set(0, 0.8, 0); torso.add(head); c.head = head;
  put(head, rb(0.56, 0.54, 0.5, 0.055, skin), 0, 0.27, 0);
  const hc = fill(d.hair || 0x2a1c14, { roughness: 0.62 }), hs = d.hairStyle || 'short';
  if (!window.__hairTex) { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const g2 = cv.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, 128, 128); let hs_ = 12345; const hr_ = () => { hs_ = (hs_ * 1103515245 + 12345) & 0x7fffffff; return hs_ / 0x7fffffff; }; for (let i = 0; i < 110; i++) { const x = hr_() * 128, w = 0.6 + hr_() * 1.8, a = hr_(); g2.fillStyle = a > 0.5 ? 'rgba(0,0,0,' + (0.1 + hr_() * 0.22) + ')' : 'rgba(255,255,255,0.5)'; g2.fillRect(x, 0, w, 128); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; window.__hairTex = t; }
  hc.map = window.__hairTex; hc.bumpMap = window.__hairTex; hc.bumpScale = 0.6; hc.needsUpdate = true;
  const hairBack = new THREE.Group(); hairBack.position.set(0, 0.5, -0.2); head.add(hairBack); c.hairBack = hairBack;
  const slab = (w, h, dd, x, y, z, parent = head) => put(parent, rb(w, h, dd, 0.035, hc), x, y, z);
  if (hs === 'short') { slab(0.6, 0.15, 0.55, 0, 0.53, -0.01); slab(0.6, 0.34, 0.11, 0, 0.34, -0.24); slab(0.06, 0.2, 0.4, 0.29, 0.4, -0.04); slab(0.06, 0.2, 0.4, -0.29, 0.4, -0.04); }
  else if (hs === 'long') { slab(0.62, 0.16, 0.56, 0, 0.54, -0.01); slab(0.1, 0.18, 0.5, 0.3, 0.42, -0.02); slab(0.1, 0.18, 0.5, -0.3, 0.42, -0.02); slab(0.62, 0.78, 0.1, 0, -0.18, 0, hairBack); hairBack.position.set(0, 0.5, -0.25); put(hairBack, rb(0.1, 0.78, 0.3, 0.035, hc), 0.31, -0.18, 0.12); put(hairBack, rb(0.1, 0.78, 0.3, 0.035, hc), -0.31, -0.18, 0.12); }
  else if (hs === 'bun') { slab(0.6, 0.15, 0.55, 0, 0.53, -0.01); slab(0.6, 0.3, 0.11, 0, 0.36, -0.24); slab(0.22, 0.2, 0.22, 0, 0.7, -0.08); }
  else if (hs === 'curly') { for (const [x, y, z, sz] of [[0, 0.58, 0, 0.3], [0.2, 0.52, 0.05, 0.22], [-0.2, 0.52, 0.05, 0.22], [0.16, 0.5, -0.2, 0.24], [-0.16, 0.5, -0.2, 0.24], [0, 0.48, -0.26, 0.3]]) put(head, rb(sz * 1.5, sz, sz * 1.5, sz * 0.4, hc), x, y, z); }
  else if (hs === 'cap') { const cm = fill(d.cap || 0xc0392b); put(head, rb(0.6, 0.18, 0.56, 0.05, cm), 0, 0.55, -0.01); put(head, rb(0.44, 0.04, 0.3, 0.02, cm), 0, 0.47, 0.36); slab(0.58, 0.24, 0.1, 0, 0.36, -0.25); }
  else if (hs === 'white') { const wm = fill(0xe6e6ea, { roughness: 0.8 }); put(head, rb(0.64, 0.17, 0.56, 0.06, wm), 0, 0.55, -0.01); put(head, rb(0.08, 0.22, 0.36, 0.04, wm), 0.3, 0.42, -0.04); put(head, rb(0.08, 0.22, 0.36, 0.04, wm), -0.3, 0.42, -0.04); put(head, rb(0.6, 0.3, 0.1, 0.04, wm), 0, 0.36, -0.25); }
  if (hs !== 'cap') { put(head, rb(0.5, 0.075, 0.07, 0.03, hc), 0, 0.49, 0.245); put(head, rb(0.2, 0.06, 0.07, 0.025, hc), d.hairStyle === 'long' ? -0.13 : 0.12, 0.45, 0.255); }
  for (const s of [-1, 1]) { put(head, rb(0.06, 0.13, 0.1, 0.025, skin), s * 0.3, 0.26, 0); const br = put(head, rb(0.13, 0.026, 0.03, 0.01, hc), s * 0.135, 0.355, 0.262); br.rotation.z = -s * 0.1; }
  if (d.glasses) for (const s of [-1, 1]) { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 22), mat(0x20242c)); gl.position.set(s * 0.15, 0.27, 0.27); gl.userData.noAO = true; head.add(gl); }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: faceTex('neutral'), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: true })); face.position.set(0, 0.275, 0.256); face.userData.noAO = true; head.add(face); c.face = face;
  if (d.scarf) put(torso, rb(0.66, 0.16, 0.4, 0.06, fill(d.scarf)), 0, 0.66, 0);
  addAccessories(c, d, fill, skin);
  root.scale.setScalar(S); root.visible = false; scene.add(root);
  c.held = new THREE.Group(); c.arms[1].fo.add(c.held); c.held.position.set(0, -0.36, 0.07);
  c.heldKind = '';
  return c;
}
function makeKey(sc = 1) {
  const g = new THREE.Group(), br = fxMat(0xd9a93a, { rim: 0.5, m: { metalness: 0.85, roughness: 0.28, emissive: 0xd9a93a, emissiveIntensity: 0.35 } });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 10, 24), br); ring.position.set(0, 0.11, 0); g.add(ring);
  const sh = rb(0.026, 0.2, 0.026, 0.01, br); sh.position.y = -0.04; g.add(sh);
  for (const [y, w] of [[-0.1, 0.07], [-0.14, 0.05]]) { const t = rb(w, 0.022, 0.024, 0.008, br); t.position.set(w / 2, y, 0); g.add(t); }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.scale.setScalar(sc); return g;
}
function door(p, x, z, ry, d = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const wood = mat(d.color || 0x6a3b24, { roughness: 0.6 }), trim = mat(0xd9d2c4, { roughness: 0.7 });
  const W = 1.1, H = 2.2;
  const isGate = d.kind === 'gate';
  if (!isGate) { put(g, rb(0.14, H + 0.14, 0.34, 0.03, trim), -W / 2 - 0.07, H / 2, 0); put(g, rb(0.14, H + 0.14, 0.34, 0.03, trim), W / 2 + 0.07, H / 2, 0); put(g, rb(W + 0.28, 0.14, 0.34, 0.03, trim), 0, H + 0.07, 0);
    put(g, rb(W + 0.5, 0.08, 0.6, 0.02, trim), 0, 0.04, 0.12); }
  const lc = new THREE.Color(d.glow || 0xffd9a0), lm = new THREE.MeshBasicMaterial({ color: lc.clone().multiplyScalar(d.glowK ?? 1.6), toneMapped: false });
  const real = !!(d.kind && d.kind !== 'gate') || !!d.inside;
  const lightPlane = real ? new THREE.Mesh(new THREE.PlaneGeometry(W, H).translate(0, H / 2, 0), makeDoorInterior(W, H, d)) : new THREE.Mesh(new THREE.PlaneGeometry(W, H), lm); if (real) lightPlane.position.set(0, 0, -0.05); else lightPlane.position.set(0, H / 2, -0.05); g.add(lightPlane);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.8, 3.4), new THREE.MeshBasicMaterial({ color: lc, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); spill.rotation.x = -Math.PI / 2; spill.position.set(0, 0.02, 1.7); g.add(spill);
  const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0, 0.08); g.add(hinge);
  if (!isGate) { put(hinge, rb(W, H, 0.09, 0.03, wood), W / 2, H / 2, 0);
    for (const [px, py, pw, ph] of [[0.28, 1.6, 0.4, 0.7], [0.82, 1.6, 0.4, 0.7], [0.28, 0.65, 0.4, 0.8], [0.82, 0.65, 0.4, 0.8]]) put(hinge, rb(pw, ph, 0.03, 0.02, mat(tint(d.color || 0x6a3b24, 0.82), { roughness: 0.7 })), px, py, 0.05); }
  else {                                                                                  // wrought-iron pedestrian gate between two stone pillars
    const iron = mat(d.color || 0x20242c, { roughness: 0.45, metalness: 0.7 }), stone = surf('plaster', 1, 2, { color: 0xb8ad98, rough: 0.95 });
    for (const sx of [-1, 1]) { put(g, rb(0.5, 2.7, 0.5, 0.04, stone), sx * (W / 2 + 0.33), 1.35, 0); put(g, rb(0.62, 0.14, 0.62, 0.03, stone), sx * (W / 2 + 0.33), 2.77, 0); put(g, rb(0.6, 0.3, 0.6, 0.03, stone), sx * (W / 2 + 0.33), 0.15, 0);
      const lan = ball(0.14, new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false })); lan.position.set(sx * (W / 2 + 0.33), 3.0, 0); g.add(lan); glowMats.lamps.push(lan.material); }
    for (const sx of [-1, 1]) { put(g, rb(5.0, 1.3, 0.4, 0.03, stone), sx * (W / 2 + 0.58 + 2.5), 0.65, 0); put(g, rb(5.1, 0.12, 0.5, 0.02, stone), sx * (W / 2 + 0.58 + 2.5), 1.36, 0);
      for (let i = 0; i < 25; i++) { const b = cyl(0.014, 0.014, 0.8, 5, iron); b.position.set(sx * (W / 2 + 0.58 + 0.12 + i * 0.2), 1.8, 0); g.add(b); } put(g, rb(5.0, 0.04, 0.04, 0.01, iron), sx * (W / 2 + 0.58 + 2.5), 2.2, 0); }
    for (const y of [0.2, 1.0, 2.0]) put(hinge, rb(W, 0.07, 0.05, 0.015, iron), W / 2, y, 0);
    for (let i = 0; i <= 10; i++) { const b = cyl(0.016, 0.016, 2.05, 6, iron); b.position.set(0.03 + i * (W - 0.06) / 10, 1.05, 0); hinge.add(b); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), iron); tip.position.set(0.03 + i * (W - 0.06) / 10, 2.12, 0); hinge.add(tip); }
    const pq = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshBasicMaterial({ map: textTex([{ text: 'PRIVATE', color: '#ff7a7a' }, { text: 'no visitors', color: '#ffffff' }], { w: 256, h: 160, size: 52, size2: 30, bg: '#15171d' }), toneMapped: false })); pq.position.set(-(W / 2 + 0.33), 1.5, 0.26); g.add(pq);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 6, 20), iron); ring.position.set(W / 2, 1.5, 0.01); hinge.add(ring);
  }
  const knob = ball(0.045, mat(0xd9a93a, { metalness: 0.8, roughness: 0.3 })); knob.position.set(W - 0.12, 1.12, 0.1); hinge.add(knob);
  put(hinge, rb(0.07, 0.16, 0.02, 0.01, mat(0x2a2a30, { metalness: 0.6, roughness: 0.4 })), W - 0.12, 0.95, 0.07);   // lock plate
  const key = makeKey(0.9); key.position.set(W - 0.12, 0.93, 0.11); key.rotation.x = Math.PI / 2; key.rotation.z = 0; key.visible = false; hinge.add(key);
  if (d.kind) dress(g, d.kind, d, W, H);
  g.userData.door = { hinge, key, lightPlane, spill, d }; return g;
}
// a real room seen through an open doorway: a ray-boxed hall (floor, walls, ceiling, lamps, rug, pictures) that parallaxes with the camera. style 0 hall, 1 bank lobby, 2 dark
function makeDoorInterior(W, H, d) {
  const style = { hall: 0, bank: 1, dark: 2, shop: 3 }[d.inside || (d.kind === 'bank' ? 'bank' : 'hall')] ?? 0;
  const wall = new THREE.Color(d.wall ?? [0xe8d2b0, 0xe8e0c8, 0x40485a, 0xd8e8e0][style]), flo = new THREE.Color(d.floor ?? [0x8a5a34, 0xe8e2d0, 0x2a2a34, 0x9a7a5a][style]), lamp = new THREE.Color(d.lamp ?? 0xffc878);
  const m = new THREE.ShaderMaterial({ uniforms: { uWall: { value: wall }, uFloor: { value: flo }, uLamp: { value: lamp }, uStyle: { value: style }, uDepth: { value: d.depth ?? 4.2 }, uHW: { value: W / 2 + 0.9 }, uK: { value: d.glowK ?? 1.0 } },
    vertexShader: `varying vec3 vL; varying vec3 vC; void main() { vL = position; vC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vL; varying vec3 vC; uniform vec3 uWall, uFloor, uLamp; uniform float uStyle, uDepth, uHW, uK;
      float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec3 ro = vL; vec3 rd = normalize(vL - vC); if (rd.z > -0.03) rd.z = -0.03; rd = normalize(rd);
        float tx = rd.x > 0.0 ? (uHW - ro.x) / rd.x : (-uHW - ro.x) / rd.x; float ty = rd.y > 0.0 ? (2.9 - ro.y) / rd.y : (0.0 - ro.y) / rd.y; float tz = (-uDepth - ro.z) / rd.z;
        float t = min(tx, min(ty, tz)); vec3 h = ro + rd * t; vec3 c;
        float dl = length(h - vec3(0.0, 2.6, -1.8)), dl2 = length(h - vec3(0.0, 2.6, -3.6));
        if (t == ty && rd.y < 0.0) {
          if (uStyle == 1.0) { float ck = mod(floor(h.x * 2.2) + floor(h.z * 2.2), 2.0); c = mix(uFloor, vec3(0.1, 0.25, 0.18), ck); }
          else if (uStyle == 3.0) { c = uFloor * (0.8 + 0.2 * step(0.5, fract(h.x * 3.0))); }
          else { float pl = step(0.5, fract(h.x * 3.2)); c = uFloor * (0.75 + 0.25 * pl) * (0.9 + 0.1 * hh(vec2(floor(h.x * 3.2), floor(h.z * 0.9)))); if (abs(h.x) < 0.55) c = mix(c, vec3(0.55, 0.12, 0.14), step(abs(h.x), 0.5)); }
        } else if (t == ty) { c = vec3(0.95, 0.92, 0.84); }
        else if (t == tz) { c = uWall * 0.78; float fr = step(abs(h.x), 0.55) * step(abs(h.y - 1.5), 0.55); c = mix(c, uStyle == 1.0 ? vec3(0.8, 0.65, 0.3) : vec3(0.35, 0.5, 0.65), fr * (0.55 + 0.25 * step(0.5, fract(h.x * 9.0)))); c = mix(c, uWall * 0.45, step(h.y, 0.9)); }
        else { c = uWall; float pic = step(abs(fract(h.z * 0.45 + 0.1) - 0.5), 0.16) * step(abs(h.y - 1.55), 0.32); c = mix(c, uStyle == 1.0 ? vec3(0.75, 0.6, 0.25) : vec3(0.5, 0.36, 0.28), pic * 0.9); c = mix(c, uWall * 0.6, step(h.y, 0.9) * (1.0 - pic)); c = mix(c, uWall * 0.45, step(h.y, 0.08)); }
        float lit = 0.36 + 1.5 * exp(-dl * 0.55) + 1.1 * exp(-dl2 * 0.55);
        if (uStyle == 2.0) lit = 0.2 + 0.7 * exp(-dl * 0.8);
        c *= lit * mix(vec3(1.0), uLamp, 0.55) * uK;
        c += uLamp * 0.8 * exp(-length(h - vec3(0.0, 2.85, -1.8)) * 3.0);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  m.toneMapped = true; return m;
}
// real-world settings around a door: a bank portico with sign, a house porch with window and number
function dress(g, kind, d, W, H) {
  const stone = surf('plaster', 2, 2, { color: 0xcfc6b2, rough: 0.9 }), dark = mat(0x3a2a22, { roughness: 0.7 });
  if (kind === 'bank') {
    for (const sx of [-1, 1]) for (const dx of [1.15, 1.85]) { const c = cyl(0.17, 0.19, 3.0, 14, stone); c.position.set(sx * dx, 1.5, 0.9); c.castShadow = true; g.add(c); put(g, rb(0.5, 0.14, 0.5, 0.03, stone), sx * dx, 0.07, 0.9); put(g, rb(0.5, 0.14, 0.5, 0.03, stone), sx * dx, 3.05, 0.9); }
    put(g, rb(4.6, 0.55, 1.3, 0.04, stone), 0, 3.3, 0.55); put(g, rb(4.9, 0.2, 1.5, 0.04, stone), 0, 3.7, 0.55); put(g, rb(3.4, 0.2, 1.2, 0.04, stone), 0, 3.9, 0.55);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.46), new THREE.MeshBasicMaterial({ map: textTex([{ text: d.sign || 'CITY BANK', color: '#f2c860' }], { w: 768, h: 100, size: 74, bg: '#10281c' }), toneMapped: false })); sg.position.set(0, 3.3, 1.21); g.add(sg);
    for (const sx of [-1, 1]) { const lp = ball(0.09, new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false })); lp.position.set(sx * 0.95, 2.45, 0.25); g.add(lp); glowMats.lamps.push(lp.material); put(g, rb(0.06, 0.3, 0.06, 0.01, dark), sx * 0.95, 2.3, 0.12); }
    put(g, rb(1.4, 0.03, 0.8, 0.01, mat(0x5a1a1a, { roughness: 1 })), 0, 0.02, 0.6);
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ map: textTex([{ text: 'CLOSED', color: '#ff7a7a' }, { text: 'back at 9am', color: '#ffffff' }], { w: 256, h: 150, size: 54, size2: 28, bg: '#15171d' }), toneMapped: false })); cl.position.set(W / 2, 1.55, 0.13); g.children.find((c) => c.isGroup && c.children.length > 4).add(cl);
  } else if (kind === 'house') {
    put(g, rb(3.4, 0.14, 1.5, 0.03, mat(0x7a3a2a, { roughness: 0.8 })), 0, 2.75, 0.75);
    for (const sx of [-1, 1]) put(g, rb(0.12, 2.7, 0.12, 0.02, mat(0xf0e8da, { roughness: 0.6 })), sx * 1.55, 1.35, 1.4);
    put(g, rb(2.4, 0.1, 0.8, 0.02, stone), 0, 0.05, 0.7); put(g, rb(1.0, 0.03, 0.55, 0.01, mat(0x6a4a3a, { roughness: 1 })), 0, 0.12, 0.8);
    for (const sx of [-1, 1]) { const pot = cyl(0.17, 0.12, 0.3, 12, mat(0xb85a3a, { roughness: 0.8 })); pot.position.set(sx * 0.98, 0.25, 0.95); g.add(pot); const b = ball(0.22, mat(0x4a8a3a, { roughness: 0.9 })); b.position.set(sx * 0.98, 0.55, 0.95); g.add(b); const fl = ball(0.06, mat(0xff6a8a)); fl.position.set(sx * 0.98 + 0.1, 0.72, 1.1); g.add(fl); }
    put(g, rb(1.1, 1.3, 0.1, 0.03, mat(0xf0e8da, { roughness: 0.6 })), -2.3, 1.5, 0.02); const wg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ color: 0xffc77a, toneMapped: false })); wg.position.set(-2.3, 1.5, 0.09); g.add(wg); glowMats.windows.push(wg.material);
    put(g, rb(0.04, 1.1, 0.02, 0.005, mat(0xf0e8da)), -2.3, 1.5, 0.1); put(g, rb(0.9, 0.04, 0.02, 0.005, mat(0xf0e8da)), -2.3, 1.5, 0.1);
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: textTex([{ text: d.number || '12' }], { w: 128, h: 128, size: 90, bg: '#2a2f3c' }), toneMapped: false })); np.position.set(W / 2 + 0.5, 1.7, 0.18); g.add(np);
    const lp = ball(0.09, new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false })); lp.position.set(-W / 2 - 0.5, 2.2, 0.25); g.add(lp); glowMats.lamps.push(lp.material);
  }
}
function makeBag() {
  const g = new THREE.Group(); const b = rb(0.32, 0.36, 0.16, 0.05, mat(0xa06a42, { roughness: 0.75 })); b.castShadow = true; b.position.y = -0.2; g.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 20, Math.PI), mat(0x6a4326)); h.position.set(0, -0.02, 0); g.add(h);
  const t = rb(0.3, 0.06, 0.15, 0.02, mat(0xe9d9b8)); t.position.y = -0.03; g.add(t); return g;
}
function holdItem(c, kind) {
  if (c.heldKind === kind) return; c.heldKind = kind; while (c.held.children.length) c.held.remove(c.held.children[0]);
  if (kind === 'flowers') { const cone = cyl(0.03, 0.17, 0.5, 10, mat(0xe0a060)); cone.position.y = 0.05; cone.rotation.z = 0.1; c.held.add(cone); [[0xd7263d, 0.02], [0xf4b942, -0.08], [0xf6d6e4, 0.1], [0xd7263d, 0.0]].forEach(([col, dx], i) => { const b = ball(0.095, mat(col, { roughness: 0.6 })); b.position.set(dx, 0.34 + (i % 2) * 0.05, (i % 2) * 0.05); c.held.add(b); }); c.held.rotation.set(0, 0, 0); }
  if (kind === 'phone') { const p = rb(0.12, 0.22, 0.02, 0.014, mat(0x1b1e26, { roughness: 0.35, metalness: 0.6 })); p.position.set(0, 0.02, 0.05); c.held.add(p);
    const sc2 = new THREE.Mesh(new THREE.PlaneGeometry(0.104, 0.2), new THREE.MeshStandardMaterial({ color: 0x0a0c12, emissive: 0x6fa8ff, emissiveIntensity: 0.55, roughness: 0.15 })); sc2.position.set(0, 0.02, 0.0615); sc2.rotation.y = 0; sc2.userData.noAO = true; c.held.add(sc2);
    const bump = rb(0.05, 0.05, 0.012, 0.012, mat(0x0d0f14, { roughness: 0.3, metalness: 0.7 })); bump.position.set(-0.025, 0.08, 0.036); c.held.add(bump);
    const lens = cyl(0.011, 0.011, 0.006, 14, mat(0x1c2a44, { roughness: 0.1, metalness: 0.8 })); lens.rotation.x = Math.PI / 2; lens.position.set(-0.025, 0.08, 0.04); c.held.add(lens); }
  if (kind === 'bag') c.held.add(makeBag());
  if (ITEMS[kind]) { const it = buildItem(kind), hm = ITEMS[kind].hold || {}; it.scale.setScalar(hm.s || 1); it.rotation.set(hm.rx || 0, hm.ry || 0, hm.rz || 0); it.position.set(0, hm.y || -0.02, hm.z || 0.04); c.held.add(it); if (kind === 'violin') { it.position.set(0, 0, 0); const bow = new THREE.Group(); bow.name = 'bow'; bow.userData.soft = true; put(bow, rb(0.014, 0.6, 0.014, 0.004, mat(0x4a2614)), 0, 0.27, 0); put(bow, rb(0.006, 0.54, 0.01, 0.002, mat(0xf4ecd8)), 0, 0.27, -0.02); put(bow, rb(0.02, 0.05, 0.03, 0.005, mat(0x15161a)), 0, 0.02, -0.01); c.held.add(bow); } }
  if (kind === 'key') { const k = makeKey(1.15); k.position.set(0, -0.02, 0.05); k.rotation.set(0.5, 0, 0.3); c.held.add(k); }
}
const R3 = () => ({ x: 0, y: 0, z: 0 });
