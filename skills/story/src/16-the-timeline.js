// ------------------------------------------------------------ the timeline
const shots = SPEC.shots; let acc = 0; const starts = shots.map((s) => { const a = acc; acc += s.dur; return a; });
const castSpec = SPEC.cast || {}; const cast = new Proxy({}, { get(t, k) { if (typeof k === 'string' && !(k in t) && castSpec[k]) t[k] = makeChar(castSpec[k]); return t[k]; } });   // characters are built the first time a shot uses them
const itemMap = {}, itemObjs = [];
function makeItem(type) {
  const g = new THREE.Group();
  if (type === 'bag') { const b = makeBag(); b.position.y = 0.38; g.add(b); }
  else if (type === 'key') { const k = makeKey(1.6); k.rotation.x = -Math.PI / 2; k.position.y = 0.03; g.add(k); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); gl.rotation.x = -Math.PI / 2; gl.position.y = 0.012; g.add(gl); }
  else if (ITEMS[type] && !['orange', 'key', 'bag', 'bus'].includes(type)) { const it = buildItem(type); const bb = new THREE.Box3().setFromObject(it), ext = bb.getSize(new THREE.Vector3()); if (ext.y > 0.6) { it.rotation.x = -Math.PI / 2; } const b2 = new THREE.Box3().setFromObject(it); it.position.y = -b2.min.y; g.add(it); }
  else if (type === 'orange') { const o = ball(0.075, fxMat(0xf08a1c, { rim: 0.2, m: { roughness: 0.55, emissive: 0xf08a1c, emissiveIntensity: 0.08 } })); o.castShadow = true; o.position.y = 0.075; g.add(o); const lf = rb(0.05, 0.01, 0.03, 0.005, mat(0x3f7f3a)); lf.position.set(0, 0.15, 0); g.add(lf); }
  else if (type === 'bus') { const body = rb(2.5, 2.7, 9.2, 0.35, mat(0xd8493a, { roughness: 0.45, metalness: 0.2 })); body.position.y = 1.75; body.castShadow = true; g.add(body);
    const st = rb(2.52, 0.4, 9.22, 0.1, mat(0xf2f0ea)); st.position.y = 1.2; g.add(st); const win = rb(2.54, 0.85, 8.0, 0.2, mat(0x1a2236, { roughness: 0.12, metalness: 0.5 })); win.position.y = 2.2; g.add(win);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.4), new THREE.MeshBasicMaterial({ map: textTex([{ text: '8:15  TOWN', color: '#ffb35a' }], { w: 512, h: 128, size: 70, bg: '#0a0a0a' }), toneMapped: false })); sg.position.set(0, 2.85, 4.62); g.add(sg);
    for (const sx of [-1, 1]) for (const sz of [-3, 3]) { const w = cyl(0.5, 0.5, 0.3, 18, mat(0x16181d)); w.rotation.z = Math.PI / 2; put(g, w, sx * 1.15, 0.5, sz); }
    const hl = glow(0xfff2c0); for (const sx of [-0.8, 0.8]) { const l = ball(0.14, hl); l.position.set(sx, 1.0, 4.62); g.add(l); } }
  g.visible = false; return g;
}
const tagMap = {}, tagObjs = [];
const extras = []; { const pal = [[0xd9a066, 0x2a1d14, 0x9a3a3a, 0x2a2f3c, 'short'], [0xf0c9a8, 0x6a3b1e, 0x3a7a5a, 0x3a2f52, 'long'], [0x8d5a3a, 0x1c1c1c, 0xd0d0d6, 0x2a2f3c, 'curly'], [0xe8b98f, 0xcfae6a, 0x4a6fd0, 0x3b4560, 'bun'], [0xc98d66, 0x2a1c14, 0xe0a23a, 0x2f3a5a, 'cap'], [0xf0c9a8, 0x1c1c1c, 0x6a4a8a, 0x2a2a30, 'short'], [0xb07a52, 0x3a2a1a, 0x2f8f8f, 0x3a3a46, 'long'], [0xe8b98f, 0xdddddd, 0x8a5a3a, 0x3a3f4a, 'white']];
  pal.forEach(([skin, hair, top, bottom, hs], j) => extras.push({ c: makeChar({ skin, hair, top, bottom, hairStyle: hs, scale: 0.9 + (j % 3) * 0.03 }), dir: j % 2 ? 1 : -1, x: j < 4 ? 4.6 + j * 0.55 : -(4.6 + (j - 4) * 0.6), z0: j * 8.3 })); }
buildFP();
const clockText = (h) => { const hh = Math.floor(((h % 24) + 24) % 24), mm = Math.round((h - Math.floor(h)) * 60) % 60; const ap = hh >= 12 ? 'PM' : 'AM'; return `${(hh % 12) || 12}:${String(mm).padStart(2, '0')} ${ap}`; };
let curSetName = 'street', curShadowR = 0;
const gAt = (x, z) => curSetName === 'land' ? landH(x, z) : ((curSetName === 'street' || curSetName === 'wall') && Math.abs(x) < 3.75 && !(curSetName === 'wall' && z < 2.4)) ? -0.22 : 0;
const cp = new THREE.Vector3(), ct = new THREE.Vector3(), V = (a) => new THREE.Vector3(...a);
let lastShot = -1;
function camFor(sh, k, t) {
  const c = sh.cam || {}; let from, to, look, lookTo;
  if (c.pov) { const p = c.pov, yaw = (p.yaw || 0) * Math.PI / 180, eye = p.eye || 1.55, pitch = (p.pitch || 0) * Math.PI / 180; const dir = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
    from = new THREE.Vector3(p.at[0], eye, p.at[1]); to = from.clone().addScaledVector(dir, p.walk || 0);
    look = from.clone().addScaledVector(dir, 6).add(new THREE.Vector3(0, Math.tan(pitch) * 6, 0)); lookTo = to.clone().addScaledVector(dir, 6).add(new THREE.Vector3(0, Math.tan(pitch + (p.pitchTo ?? 0) * Math.PI / 180) * 6, 0));
    if (p.pitchTo === undefined) lookTo = to.clone().addScaledVector(dir, 6).add(new THREE.Vector3(0, Math.tan(pitch) * 6, 0)); }
  else { from = V(c.from || [0, 1.6, 6]); to = V(c.to || c.from || [0, 1.6, 6]); look = V(c.look || [0, 1.4, 0]); lookTo = V(c.lookTo || c.look || [0, 1.4, 0]); }
  const e = c.linear || c.pov ? k : smooth(0, 1, k);
  cp.lerpVectors(from, to, e); ct.lerpVectors(look, lookTo, e);
  const sway = sh.fp || c.sway ? 1 : 0.35; cp.x += Math.sin(t * 1.1) * 0.012 * sway; cp.y += Math.sin(t * 1.7 + 1) * 0.01 * sway; ct.x += Math.sin(t * 0.9) * 0.02 * sway;
  return c.fov || 52;
}
function armyShow(sh, off, lt, set) {
  for (const k in armyCache) armyCache[k].visible = false; if (!sh.armies) return;
  const key = JSON.stringify(sh.armies) + '|' + set.position.x; let G = armyCache[key];
  if (!G) { G = armyCache[key] = new THREE.Group(); G.userData.list = sh.armies.map(makeArmy); G.userData.list.forEach((a) => G.add(a)); scene.add(G); }
  G.visible = true; G.position.x = off; G.userData.list.forEach((a) => a.userData.update(lt));
}
function drawShot(i, t) {
  const sh = shots[i], lt = t - starts[i], k = clamp(lt / sh.dur, 0, 1);
  for (const key in setCache) setCache[key].visible = false;
  const set = getSet(sh.set || 'street', sh.era || 'past', sh.variant, sh.props); set.visible = true;
  curSetName = sh.set || 'street'; const off = set.position.x;
  const h0 = parseHour(sh.time ?? '12 PM'), h1 = sh.timeTo !== undefined ? parseHour(sh.timeTo) : h0; let hh = lerp(h0, h1 < h0 - 12 ? h1 + 24 : h1, k);
  if (sh.tod !== undefined) hh = parseHour(sh.tod);
  curLand = set.userData.land || null; curShadowR = sh.shadowR || 0; { const LD = !!curLand; camera.far = LD ? 6000 : 260; camera.near = LD ? 0.4 : 0.05; sky.scale.setScalar(LD ? 25 : 1); stars.scale.setScalar(LD ? 25 : 1); }
  const fov = camFor(sh, k, t); camera.fov = fov; camera.updateProjectionMatrix();
  cp.x += off; ct.x += off; camera.position.copy(cp); camera.lookAt(ct);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  applyTod(hh, new THREE.Vector3(ct.x, 0, ct.z)); FXU.time.value = t;
  camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); FXU.sunV.value.copy(sunDirW).transformDirection(camera.matrixWorldInverse);
  { const sp = cp.clone().addScaledVector(sunDirW, 500).applyMatrix4(camera.matrixWorldInverse), vd = sunDirW.clone().transformDirection(camera.matrixWorldInverse); const facing = clamp(-vd.z * 1.6 + 0.2, 0, 1);
    const clip = sp.clone().applyMatrix4(camera.projectionMatrix); const T0 = todAt(hh); const ru = raysPass.uniforms;
    ru.sunUv.value.set(clip.x * 0.5 + 0.5, clip.y * 0.5 + 0.5); ru.strength.value = sp.z < 0 ? (SPEC.godrays ?? 1) * 1.5 * facing * (1 - T0.night * 0.6) : 0; ru.sunCol.value.copy(T0.sun).multiplyScalar(0.9);
    const du = dofPass.uniforms; du.focus.value = cp.distanceTo(ct); du.amount.value = sh.dof ?? (SPEC.dof ?? 0.012) * (sh.fp ? 0.0 : curLand ? 0.3 : 1); du.near.value = camera.near; du.far.value = camera.far; }
  // animated bits of the set
  set.traverse((o) => { const u = o.userData; if (u.drone) { o.position.y = u.y0 + Math.sin(t * 1.3 + (u.ph || 0)) * 0.25; o.rotation.y = t * 0.5; } if (u.flame !== undefined) o.scale.set(1, 1.5 + Math.sin(t * 9 + u.flame * 2) * 0.25, 1); });
  set.traverse((o) => { const u = o.userData.door; if (!u) return; const dd = u.d, sm = (a, b, x) => { const q = clamp((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
    let openK = dd.open ?? 0; if (dd.openAt !== undefined) openK = sm(dd.openAt, dd.openAt + (dd.openDur ?? 1.3), lt) * (dd.open ?? 1); if (dd.closeAt !== undefined) openK *= 1 - sm(dd.closeAt, dd.closeAt + (dd.closeDur ?? 0.5), lt);
    u.hinge.rotation.y = -openK * 1.75; u.lightPlane.visible = u.spill.visible = openK > 0.02 && dd.kind !== 'gate'; u.spill.material.opacity = 0.22 * openK;
    u.key.visible = dd.keyAt !== undefined && lt >= dd.keyAt && !(dd.keyOut !== undefined && lt >= dd.keyOut); u.key.rotation.z = sm(dd.keyAt ?? 0, (dd.keyAt ?? 0) + 0.7, lt - 0.3) * (dd.stuck ? 0.25 : 1.4) * (dd.keyOut !== undefined ? 1 : 1); });
  if (set.userData.pods) set.userData.pods.forEach((p, j) => { const dir = j % 2 ? 1 : -1; p.position.z = ((p.position.z - dir * 0.0 + (j * 37) % 100 - 50 + dir * t * (3 + j)) % 140) - 70 + 0; });
  if (set.userData.cars) for (const q of set.userData.cars) q.obj.visible = sh.traffic !== false, q.obj.position.z = ((q.z0 + q.dir * q.sp * t + 90) % 130 + 130) % 130 - 90;
  // characters (and the passers-by who keep the street alive)
  for (const id in cast) cast[id].root.visible = false; for (const e of extras) e.c.root.visible = false;
  const nCrowd = (sh.set === 'street' || sh.set === 'wall') ? (sh.crowd ?? 4) : 0;
  for (let j = 0; j < Math.min(nCrowd, extras.length); j++) { const e = extras[j], ln = ((t * 1.25 * e.dir + e.z0) % 60 + 60) % 60 - 44;
    poseChar(e.c, { at: [e.x, ln], rot: e.dir > 0 ? 0 : 180, pose: 'walk', phase: j * 1.7, cadence: 4.6 + (j % 3) * 0.4, face: 'neutral' }, t, 0, 0); e.c.root.position.x += off; }
  for (const o of (sh.chars || [])) { const c = cast[o.who]; if (!c) continue; poseChar(c, o, t, k, lt); c.root.position.x += off; }
  // labels (gallery shots): [{text, at:[x,y,z], w, size}] drawn as camera-facing tags
  for (const tg of tagObjs) tg.visible = false;
  (sh.tags || []).forEach((tgd, n) => { const key = i + ':' + n; let m = tagMap[key]; if (!m) { const wd = tgd.w || 1.0; m = tagMap[key] = new THREE.Mesh(new THREE.PlaneGeometry(wd, wd * 0.25), new THREE.MeshBasicMaterial({ map: textTex([{ text: tgd.text, color: tgd.color || '#ffffff' }], { w: 512, h: 128, size: tgd.size || 56, bg: 'rgba(10,12,20,0.55)' }), transparent: true, toneMapped: false, depthWrite: false })); m.userData.noAO = true; m.renderOrder = 20; scene.add(m); tagObjs.push(m); }
    m.visible = true; m.position.set(tgd.at[0] + off, tgd.at[1], tgd.at[2]); m.quaternion.copy(camera.quaternion); });
  // free-moving props (a dropped bag, rolling oranges, a bus): keyframed phases, positions can follow a hand
  for (const o3 of itemObjs) o3.visible = false;
  (sh.items || []).forEach((it, n) => {
    const key = i + ':' + n; let ob = itemMap[key]; if (!ob) { ob = itemMap[key] = makeItem(it.type); scene.add(ob); itemObjs.push(ob); }
    const tg = (v, at) => { if (typeof v !== 'string') return new THREE.Vector3(v[0], v[1], v[2]); const [, who, idx] = v.split(':'); const c = cast[who], co = (sh.chars || []).find((q) => q.who === who);
      poseChar(c, co, starts[i] + at, clamp(at / sh.dur, 0, 1), at); c.root.position.x += off; c.root.updateMatrixWorld(true); const p = c.arms[+idx].hand.getWorldPosition(new THREE.Vector3()); p.x -= off; if (it.type === 'bag') p.y -= 0.36; return p; };
    let cur = it.pos ? new THREE.Vector3(...it.pos) : null, pos = cur && cur.clone(), vis = !it.hidden && !!cur;
    for (const ph of it.phases || []) { if (lt < ph.t) break; const dur = ph.dur || 0.5, q = clamp((lt - ph.t) / dur, 0, 1), spec = ph.fall || ph.move || ph.roll;
      if (spec) { const from = spec.from ? tg(spec.from, ph.t) : (cur || new THREE.Vector3()), to = tg(spec.to, ph.t + dur); if (spec.dy) to.y += spec.dy; if (spec.from && spec.dy) from.y += spec.dy;
        const e = ph.fall ? q * q : ph.roll ? 1 - (1 - q) * (1 - q) : ph.lin ? q : (ph.easeOut ? 1 - (1 - q) * (1 - q) : ph.easeIn ? q * q : smooth(0, 1, q));
        pos = from.clone().lerp(to, e); vis = true;
        if (ph.fall && q >= 1) { const bq = (lt - ph.t - dur) / 0.34; if (bq < 1) pos.y += Math.sin(Math.PI * bq) * (ph.bounce ?? 0.1) * (1 - bq); }
        if (q >= 1) { cur = to.clone(); if (ph.hideAfter) vis = false; if (!pos) pos = cur.clone(); } else if (ph.roll) ob.rotation.z = -e * (ph.spin ?? 6); }
      if (ph.hide) vis = false; if (ph.show) vis = true; }
    if (vis && pos) { ob.position.set(pos.x + off, pos.y + gAt(pos.x, pos.z), pos.z); ob.rotation.y = (it.rot || 0) * Math.PI / 180; ob.visible = true; }
  });
  for (const o of (sh.chars || [])) { const c = cast[o.who]; if (c) { poseChar(c, o, t, k, lt); c.root.position.x += off; } }
  armyShow(sh, off, lt, set);
  // first person
  fp.visible = !!sh.fp;
  if (sh.fp) { const f = sh.fp, rise = smooth(0, 0.18, k) * (1 - smooth(0.88, 1, k)); fp.position.set(Math.sin(t * 1.2) * 0.004, -0.34 * (1 - rise) + Math.sin(t * 1.6) * 0.004, 0);
    fpPhone.visible = f.phone !== false && !!f.phone; if (f.phone) { fpScreen.material.map = phoneScreen(f.phone, f.data || {}); fpScreen.material.needsUpdate = true; } }
  composer.render();
  return { sh, lt, k, hh };
}
function renderAt(t) {
  t = clamp(t, 0, DUR - 0.001);
  let i = shots.length - 1; while (i > 0 && t < starts[i]) i--;
  const sh = shots[i], lt = t - starts[i];
  const XF = 0.45, xf = $('xf'); let xa = 0;
  if (i > 0 && sh.cut !== 'hard' && lt < XF) { drawShot(i - 1, starts[i] + lt); xf.getContext('2d').drawImage($('c'), 0, 0, 1080, 1920); xa = 1 - smooth(0, XF, lt); }
  xf.style.opacity = String(xa);
  const { hh } = drawShot(i, t);
  // HUD + text + transitions
  const hud = $('hud'); hud.style.top = sh.hudTop ? '300px' : '1000px'; const showHud = sh.hud !== false && (sh.stat || sh.label || sh.place || sh.clock === true);
  hud.style.opacity = showHud ? String(smooth(0.15, 0.55, lt) * (1 - smooth(sh.dur - 0.3, sh.dur, lt))) : '0';
  if (showHud) { const st = sh.stat; $('hl').textContent = st ? (st.label || '') : (sh.label || ''); $('ht').textContent = st ? String(st.value) : (sh.clock === true ? clockText(hh) : ''); $('hp').textContent = st ? (st.sub || '') : (sh.place || ''); }
  const cap = $('cap'); cap.style.top = (sh.capY ?? 1480) + 'px'; cap.textContent = sh.text || ''; const cin = sh.textAt ?? 0.5; cap.style.opacity = sh.text ? String(smooth(cin, cin + 0.4, lt) * (1 - smooth(sh.dur - 0.35, sh.dur - 0.05, lt))) : '0';
  const ttl = $('ttl'); if (sh.title) { const m = sh.title.hl ? sh.title.text.replace(sh.title.hl, '<b>' + sh.title.hl + '</b>') : sh.title.text; ttl.innerHTML = m; ttl.style.opacity = String(smooth(0.2, 0.7, lt) * (1 - smooth(sh.dur - 0.4, sh.dur - 0.05, lt))); } else ttl.style.opacity = '0';
  const fin = i === 0 ? 1 - smooth(0, 0.4, lt) : 0, fout = i === shots.length - 1 ? smooth(sh.dur - 0.6, sh.dur, lt) : 0;
  $('fade').style.opacity = String(Math.max(fin, fout)); $('flash').style.opacity = sh.flash ? String(1 - smooth(0, 0.35, lt)) : '0';
}

// ---- solidity check (build.py --check): nothing may pass through anything else
function solidsOf(set) {
  if (set.userData.solids) return set.userData.solids; const L = [], inv = new THREE.Matrix4(), m4 = new THREE.Matrix4(), bw = new THREE.Box3();
  set.updateMatrixWorld(true);
  set.traverse((o) => {
    if (!o.isMesh || !o.geometry) return; const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (!mt || mt.transparent || mt.alphaTest > 0 || mt.side === THREE.DoubleSide && mt.map && !mt.map.isCanvasTexture) return;
    o.geometry.computeBoundingBox(); const gb = o.geometry.boundingBox; if (!gb) return;
    const add = (mw) => { bw.copy(gb).applyMatrix4(mw); const sz = bw.getSize(new THREE.Vector3()); if (bw.max.y < 0.22 || Math.min(sz.x, sz.y, sz.z) < 0.12 && Math.max(sz.x, sz.y, sz.z) > 6 || Math.max(sz.x, sz.z) > 60 || sz.y < 0.1) return; L.push({ round: /Sphere|Icosahedron/.test(o.geometry.type), box: gb, inv: mw.clone().invert(), min: bw.min.clone(), max: bw.max.clone(), name: `at ${((bw.min.x + bw.max.x) / 2).toFixed(1)},${((bw.min.z + bw.max.z) / 2).toFixed(1)} h${bw.max.y.toFixed(1)}` }); };
    if (o.isInstancedMesh) { if (o.count > 600) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); add(m4.clone().premultiply(o.matrixWorld)); } } else add(o.matrixWorld);
  });
  set.userData.doors = []; set.traverse((o) => { if (o.userData.door) set.userData.doors.push(o.getWorldPosition(new THREE.Vector3())); });
  return (set.userData.solids = L);
}
const hitSolid = (L, p, ign) => { for (const s of L) { if (p.x < s.min.x || p.x > s.max.x || p.y < s.min.y || p.y > s.max.y || p.z < s.min.z || p.z > s.max.z) continue; const q = p.clone().applyMatrix4(s.inv); const b = s.box; if (s.round) { const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2, ex = (b.max.x - b.min.x) / 2, ey = (b.max.y - b.min.y) / 2, ez = (b.max.z - b.min.z) / 2; if (((q.x - cx) / ex) ** 2 + ((q.y - cy) / ey) ** 2 + ((q.z - cz) / ez) ** 2 < 0.85) return s; continue; } if (q.x > b.min.x + 0.01 && q.x < b.max.x - 0.01 && q.y > b.min.y + 0.01 && q.y < b.max.y - 0.01 && q.z > b.min.z + 0.01 && q.z < b.max.z - 0.01) return s; } return null; };
window.__chkAll = () => {
  const issues = [], seen = new Set();
  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i], ts = []; for (let t = 0.2; t < sh.dur - 0.05; t += 0.45) ts.push(t); ts.push(sh.dur - 0.05);
    for (const lt of ts) {
      const t = starts[i] + lt; drawShot(i, t); const set = getSet(sh.set || 'street', sh.era || 'past', sh.variant, sh.props), L = solidsOf(set), off = set.position.x;
      const rep = (key, msg, at) => { if (seen.has(i + key)) return; if (at && (set.userData.doors || []).some((d) => Math.hypot(d.x - at.x, d.z - at.z) < 1.6)) return; seen.add(i + key); issues.push(`shot ${i} @${lt.toFixed(1)}s (${(sh.text || '').slice(0, 28)}): ${msg}`); };
      const cp = camera.position.clone(), fw = new THREE.Vector3(); camera.getWorldDirection(fw);
      let h = hitSolid(L, cp); if (h) rep('cam', 'camera is inside a solid (' + h.name + ')');
      else if ((h = hitSolid(L, cp.clone().addScaledVector(fw, 0.4)))) rep('camb', 'camera is blocked 0.4 m ahead by a solid (' + h.name + ')');
      if (!sh.noViewCheck) { const to = ct.clone(), dist = cp.distanceTo(to); for (let d = 0.45; d < dist - 0.9; d += 0.12) { const q = hitSolid(L, cp.clone().lerp(to, d / dist)); if (q) { rep('blk', `the view of the subject is blocked at ${d.toFixed(1)} m by a solid (${q.name})`); break; } } }
      const pos = [];
      for (const o of (sh.chars || [])) {
        const c = cast[o.who]; if (!c) continue; const r = c.root; r.updateMatrixWorld(true); const sc = r.scale.x || 1, wp = r.getWorldPosition(new THREE.Vector3()); wp.x += 0; pos.push([o.who, wp, sc, o.pose]);
        const pz = (o.seq ? o.seq.filter((q) => q.t <= lt).pop()?.pose : o.pose); if (pz === 'lie') continue; const sitting = pz === 'sit' || !!CLIPS[pz]?.sit; const hy = sitting ? (o.seat ?? 0.56) * sc : 0;
        const dir = new THREE.Vector3(Math.sin(r.rotation.y), 0, Math.cos(r.rotation.y)), side = new THREE.Vector3(dir.z, 0, -dir.x);
        const pts = sitting ? [[0.14, 0, 'seat'], [0.4, 0, 'chest'], [0.4, 1, 'shoulder'], [0.4, -1, 'shoulder'], [0.72, 0, 'head']] : [[0.25, 0, 'legs'], [0.6, 0, 'hips'], [1.0, 0, 'chest'], [1.0, 1, 'shoulder'], [1.0, -1, 'shoulder'], [1.35, 0, 'head']];
        for (const [yy, sd, nm] of pts) { const p = wp.clone(); p.y += sitting ? hy + yy * sc : yy * sc; p.addScaledVector(side, sd * 0.17 * sc); const q = hitSolid(L, p); if (q) { rep(o.who + nm, `${o.who} (${sitting ? 'sitting' : o.pose || 'walking'}) ${nm} is inside a solid (${q.name})`, p); break; } }
      }
      { const G = armyCache[JSON.stringify(sh.armies || []) + '|' + set.position.x]; if (sh.armies && G) { const m = new THREE.Matrix4(), v = new THREE.Vector3();
          for (const ar of G.userData.list) { const body = ar.children[0]; for (let i = 0; i < body.count; i++) { body.getMatrixAt(i, m); v.setFromMatrixPosition(m); v.x += G.position.x;
            for (const q of pos) { const d = Math.hypot(v.x - q[1].x, v.z - q[1].z); if (d < 0.55 * q[2] && Math.abs(v.y - q[1].y) < 1.2) { rep(q[0] + 'army' + i, `${q[0]} stands inside a soldier of the army (${d.toFixed(2)} m)`); } } } } } }
      for (let a = 0; a < pos.length; a++) for (let b = a + 1; b < pos.length; b++) { const d = Math.hypot(pos[a][1].x - pos[b][1].x, pos[a][1].z - pos[b][1].z); if (d < 0.36 * (pos[a][2] + pos[b][2]) && Math.abs(pos[a][1].y - pos[b][1].y) < 0.6) rep(pos[a][0] + pos[b][0], `${pos[a][0]} and ${pos[b][0]} overlap (${d.toFixed(2)} m apart)`); }
    }
  }
  return issues;
};
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
