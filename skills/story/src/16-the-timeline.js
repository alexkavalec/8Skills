// ------------------------------------------------------------ the timeline
const shots = SPEC.shots; let acc = 0; const starts = shots.map((s) => { const a = acc; acc += s.dur; return a; });
const castSpec = SPEC.cast || {}; const cast = new Proxy({}, { get(t, k) { if (typeof k === 'string' && !(k in t) && castSpec[k]) t[k] = makeChar(castSpec[k]); return t[k]; } });   // characters are built the first time a shot uses them
const itemMap = {}, itemObjs = [];
function makeItem(type) {
  const g = new THREE.Group();
  if (type === 'bag') { const b = makeBag(); b.position.y = 0.38; g.add(b); }
  else if (type === 'key') { const k = makeKey(1.6); k.rotation.x = -Math.PI / 2; k.position.y = 0.03; g.add(k); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); gl.rotation.x = -Math.PI / 2; gl.position.y = 0.012; g.add(gl); }
  else if (ITEMS[type] && !['orange', 'key', 'bag', 'bus'].includes(type)) { const it = buildItem(type); const bb = new THREE.Box3().setFromObject(it), ext = bb.getSize(new THREE.Vector3()); if (ext.y > 0.6 && !ITEMS[type].hold.stand) { it.rotation.x = -Math.PI / 2; } const b2 = new THREE.Box3().setFromObject(it); it.position.y = -b2.min.y; g.add(it); }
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
let curSetName = 'street', curShadowR = 0, curFar = 0, curHour = 12, curGloom = 0, curPower = 1;
const gAt = (x, z) => curSetName === 'land' ? landH(x, z) : ((curSetName === 'street' || curSetName === 'wall') && Math.abs(x) < 3.75 && !(curSetName === 'wall' && z < 2.4)) ? -0.22 : 0;
const cp = new THREE.Vector3(), ct = new THREE.Vector3(), V = (a) => new THREE.Vector3(...a);
let lastShot = -1; const wet0 = FXU.wet.value;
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
  curSetName = sh.set || 'street'; curSet = set; set.updateMatrixWorld(); for (const o of sh.chars || []) o._dur = sh.dur; const off = set.position.x;
  const h0 = parseHour(sh.time ?? '12 PM'), h1 = sh.timeTo !== undefined ? parseHour(sh.timeTo) : h0; let hh = lerp(h0, h1 < h0 - 12 ? h1 + 24 : h1, k);
  if (sh.tod !== undefined) hh = parseHour(sh.tod);
  curLand = set.userData.land || null; curShadowR = sh.shadowR || 0; curFar = set.userData.far || 0; curHour = hh; { const LD = !!curLand, ks = LD ? 25 : curFar ? curFar / 210 : 1; camera.far = LD ? 6000 : curFar || 260; camera.near = LD ? 0.4 : curFar ? 0.12 : 0.05; sky.scale.setScalar(ks); stars.scale.setScalar(ks); }
  const fov = camFor(sh, k, t); camera.fov = fov; camera.updateProjectionMatrix();
  cp.x += off; ct.x += off; camera.position.copy(cp); camera.lookAt(ct);
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  FXU.wet.value = sh.wet ?? wet0; curGloom = sh.gloom ? lerp(sh.gloom[0], sh.gloom[1], smooth(0, 1, clamp(lt / sh.dur, 0, 1))) : 0; curPower = Array.isArray(sh.power) ? lerp(sh.power[0], sh.power[1], clamp((lt - 0.6) / (sh.dur - 1.4), 0, 1)) : sh.power ?? 1; applyTod(hh, new THREE.Vector3(ct.x, 0, ct.z)); FXU.time.value = t;
  camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); FXU.sunV.value.copy(sunDirW).transformDirection(camera.matrixWorldInverse);
  { const sp = cp.clone().addScaledVector(sunDirW, 500).applyMatrix4(camera.matrixWorldInverse), vd = sunDirW.clone().transformDirection(camera.matrixWorldInverse); const facing = clamp(-vd.z * 1.6 + 0.2, 0, 1);
    const clip = sp.clone().applyMatrix4(camera.projectionMatrix); const T0 = todAt(hh); const ru = raysPass.uniforms;
    ru.sunUv.value.set(clip.x * 0.5 + 0.5, clip.y * 0.5 + 0.5); ru.strength.value = sp.z < 0 ? (SPEC.godrays ?? 1) * 1.5 * facing * (1 - T0.night * 0.6) : 0; ru.sunCol.value.copy(T0.sun).multiplyScalar(0.9);
    const du = dofPass.uniforms; du.focus.value = cp.distanceTo(ct); du.amount.value = sh.dof ?? (SPEC.dof ?? 0.012) * (sh.fp ? 0.0 : curLand || curSetName === 'ocean' ? 0.3 : 1); du.near.value = camera.near; du.far.value = camera.far; }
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
    poseChar(e.c, { at: [e.x, ln], rot: e.dir > 0 ? 0 : 180, pose: 'walk', phase: j * 1.7, dist: t * 1.25 + j, face: 'neutral' }, t, 0, 0); e.c.root.position.x += off; }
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
  for (const o of (sh.chars || [])) { const c = cast[o.who]; if (c) { poseChar(c, o, t, k, lt); c.root.position.x += off; if (c.helmet) { c.helmet.visible = o.helmet !== false; c.visor.rotation.x = -2.6 * smooth(0, 0.9, lt - (o.visorAt ?? 99)); } } }
  armyShow(sh, off, lt, set);
  // first person
  fp.visible = !!sh.fp;
  if (sh.fp) { const f = sh.fp, rise = smooth(0, 0.18, k) * (1 - smooth(0.88, 1, k)); fp.position.set(Math.sin(t * 1.2) * 0.004, -0.34 * (1 - rise) + Math.sin(t * 1.6) * 0.004, 0);
    fpPhone.visible = f.phone !== false && !!f.phone; if (f.phone) { fpScreen.material.map = phoneScreen(f.phone, f.data || {}); fpScreen.material.needsUpdate = true; } }
  set.traverse((o) => { if (o.userData.tick) o.userData.tick(t, lt); });
  if (!window.__noRender) composer.render();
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

// ---- solidity check (build.py --check): every body part, held thing, prop and wall is a box, and no two may be inside each other
const TOL = { self: 0.022, solid: 0.02, other: 0.02, item: 0.02 };
const SELF = [];   // pairs of one body's parts that must stay apart (joined neighbours are left out)
for (const i of [0, 1]) { for (const a of ['arm', 'fore', 'hand']) for (const b of ['head', 'torso', 'hips', 'thigh0', 'thigh1', 'shin0', 'shin1']) if (!(a === 'arm' && b === 'torso')) SELF.push([a + i, b]); }
for (const a of ['arm0', 'fore0', 'hand0']) for (const b of ['arm1', 'fore1', 'hand1']) SELF.push([a, b]); for (const a of ['shin0', 'foot0', 'thigh0']) for (const b of ['shin1', 'foot1', 'thigh1']) SELF.push([a, b]);
const near3 = (o, q, m = 0) => { const r = Math.hypot(...o.h) + m; return o.c[0] + r > q.min[0] && o.c[0] - r < q.max[0] && o.c[1] + r > q.min[1] && o.c[1] - r < q.max[1] && o.c[2] + r > q.min[2] && o.c[2] - r < q.max[2]; };
const ptIn = (L, p, m = 0) => { for (const q of L) if (p.x > q.min[0] - m && p.x < q.max[0] + m && p.y > q.min[1] - m && p.y < q.max[1] + m && p.z > q.min[2] - m && p.z < q.max[2] + m && sdObb(q, p.x, p.y, p.z) < m) return q; return null; };
window.__chkAll = (from = 0, to = shots.length, step = 0.2) => {
  window.__noRender = true; const issues = new Map(); window.__chkStat = { frames: 0, pairs: 0 };
  for (let i = from; i < Math.min(to, shots.length); i++) {
    const sh = shots[i], ts = []; for (let t = 0.02; t < sh.dur - 0.03; t += step) ts.push(t); ts.push(sh.dur - 0.02); const prev = {};
    for (const lt of ts) {
      const t = starts[i] + lt; drawShot(i, t); scene.updateMatrixWorld(true); window.__chkStat.frames++; const set = curSet, off = set.position.x, L = staticObbs(set).concat(movingObbs(set));
      const rep = (key, msg, pen = 0) => { const k = i + key, o = issues.get(k); if (!o) issues.set(k, { msg: `shot ${i} (${(sh.text || '').slice(0, 26)}): ${msg}`, t0: lt, t1: lt, pen }); else { o.t1 = lt; o.pen = Math.max(o.pen, pen); } };
      const cpos = camera.position.clone(), fw = new THREE.Vector3(); camera.getWorldDirection(fw); let h = ptIn(L, cpos, 0.06);
      if (h) rep('cam', 'the camera is inside or touching ' + h.name); else if ((h = ptIn(L, cpos.clone().addScaledVector(fw, 0.4)))) rep('camb', 'the camera is blocked 0.4 m ahead by ' + h.name);
      if (!sh.noViewCheck) { const dist = cpos.distanceTo(ct); for (let d = 0.45; d < dist - 0.9; d += 0.12) { const q = ptIn(L, cpos.clone().lerp(ct, d / dist)); if (q) { rep('blk', `the view of the subject is blocked at ${d.toFixed(1)} m by ${q.name}`); break; } } }
      const bodies = []; const addBody = (who, c, o) => { if (!c.root.visible) return; const P = {}; for (const p of PARTS) P[p[0]] = partObb(c, p); const hl = []; if (c.held.children.length) { meshObbs(c.held, hl); hl.forEach((q) => { q.name = 'the ' + c.heldKind; }); } bodies.push({ who, c, o, P, held: hl, y: c.root.position.y }); };
      for (const o of sh.chars || []) if (cast[o.who]) addBody(o.who, cast[o.who], o);
      extras.forEach((e, j) => { if (e.c.root.visible) addBody('passer-by ' + j, e.c, { pose: 'walk' }); });
      for (const B of bodies) {
        for (const [a, b] of SELF) { const p = obbPen(B.P[a], B.P[b]); window.__chkStat.pairs++; if (p > TOL.self) rep(B.who + a + b, `${B.who}: ${a} goes through own ${b}`, p); }
        for (const n in B.P) { const leg = /shin|foot/.test(n); for (const q of L) { if (leg && q.max[1] < B.y + 0.21 || !near3(B.P[n], q)) continue; const p = obbPen(B.P[n], q); window.__chkStat.pairs++; if (p > TOL.solid) rep(B.who + n + q.name, `${B.who}: ${n} goes through ${q.name}`, p); } }
        for (const hq of B.held) { for (const n of ['head', 'torso', 'hips', 'thigh0', 'thigh1']) { const p = obbPen(hq, B.P[n]); if (p > TOL.item) rep(B.who + 'held' + n, `${B.who}: ${hq.name} in hand goes through own ${n}`, p); } for (const q of L) if (near3(hq, q)) { const p = obbPen(hq, q); if (p > TOL.item) rep(B.who + 'heldS' + q.name, `${B.who}: ${hq.name} in hand goes through ${q.name}`, p); } }
        // feet: on the ground (unless hopping, sitting or lying), and a planted foot must not slide
        const ps = B.o.seq ? B.o.seq.filter((q) => q.t <= lt).pop()?.pose : B.o.pose, low = Math.min(...[0, 1].map((k) => { const f = B.P['foot' + k]; return f.c[1] - f.h[0] * Math.abs(f.u[0][1]) - f.h[1] * Math.abs(f.u[1][1]) - f.h[2] * Math.abs(f.u[2][1]); }));
        if (low < B.y - 0.04) rep(B.who + 'sink', `${B.who}: a foot is under the floor`, B.y - low);
        if (isSit(ps)) { const sq = B.o.seq || [{ t: 0 }], n = sq.filter((q) => q.t <= lt).length - 1, since = n > 0 && !isSit(sq[n - 1].pose) ? lt - sq[n].t : 9;     // someone seated must really touch the seat
          if (since > 0.9) { const bot = (q) => q.c[1] - [0, 1, 2].reduce((s, k) => s + q.h[k] * Math.abs(q.u[k][1]), 0), lo = Math.min(bot(B.P.hips), bot(B.P.thigh0), bot(B.P.thigh1)), hx = B.P.hips.c[0], hz = B.P.hips.c[2], sup = Math.max(gAt(hx - off, hz), topUnder(L, hx, hz, -99, lo + 0.08, 0.02) ?? -99); if (lo - sup > 0.05) rep(B.who + 'air', `${B.who} sits in the air, ${(lo - sup).toFixed(2)} m above what is under them`); } }
        const pp = prev[B.who]; prev[B.who] = [B.c.root.position.x, B.c.root.position.z]; if (pp && !isGait(ps) && !isSit(ps) && B.o.path && B.o.seq) { const v = Math.hypot(pp[0] - prev[B.who][0], pp[1] - prev[B.who][1]) / step; if (v > 0.25) rep(B.who + 'slide', `${B.who} slides along at ${v.toFixed(1)} m/s in the pose "${ps || 'stand'}" (use a walk pose while moving)`); }
      }
      for (let a = 0; a < bodies.length; a++) for (let b = a + 1; b < bodies.length; b++) { const A = bodies[a], B = bodies[b]; if (Math.hypot(A.P.torso.c[0] - B.P.torso.c[0], A.P.torso.c[2] - B.P.torso.c[2]) > 2.6) continue;
        for (const m in A.P) for (const n in B.P) { const p = obbPen(A.P[m], B.P[n]); window.__chkStat.pairs++; if (p > TOL.other) rep(A.who + m + B.who + n, `${A.who}'s ${m} goes through ${B.who}'s ${n}`, p); }
        for (const [X, Y] of [[A, B], [B, A]]) for (const hq of X.held) for (const n in Y.P) { if (/hand/.test(n)) continue; const p = obbPen(hq, Y.P[n]); if (p > TOL.item) rep(X.who + 'h' + Y.who + n, `${hq.name} held by ${X.who} goes through ${Y.who}'s ${n}`, p); } }
      (sh.items || []).forEach((it, n) => { const ob = itemMap[i + ':' + n]; if (!ob || !ob.visible) return; const act = (it.phases || []).filter((q) => q.t <= lt).pop(), sp = act && (act.fall || act.move || act.roll), inHand = sp && (typeof sp.to === 'string' || typeof sp.from === 'string' && lt < act.t + (act.dur || 0.5)), going = act && lt < act.t + (act.dur || 0.5); if (inHand) return;
        const O = meshObbs(ob, []); if (!O.length) return; let bad = null; for (const q of O) for (const s of L) if (near3(q, s)) { const p = obbPen(q, s); if (p > TOL.item && (!bad || p > bad[0])) bad = [p, s.name]; } if (bad) rep('it' + n, `the ${it.type} goes through ${bad[1]}`, bad[0]);
        if (!going) { for (const B of bodies) for (const m in B.P) { if (/hand|fore/.test(m)) continue; for (const q of O) { const p = obbPen(q, B.P[m]); if (p > TOL.item) { rep('itb' + n + B.who + m, `the ${it.type} goes through ${B.who}'s ${m}`, p); break; } } }
          const lo = Math.min(...O.map((q) => q.min[1])), sup = Math.max(gAt(ob.position.x - off, ob.position.z), topUnder(L, ob.position.x, ob.position.z, -1, lo + 0.05) ?? -9), so = (sh.items || []).reduce((m, i2, n2) => { const o2 = itemMap[i + ':' + n2]; if (n2 === n || !o2 || !o2.visible) return m; const v = topUnder(meshObbs(o2, []), ob.position.x, ob.position.z, -1, lo + 0.05); return v === null ? m : Math.max(m, v); }, sup); if (lo - so > 0.04 && !it.float) rep('itf' + n, `the ${it.type} floats ${(lo - so).toFixed(2)} m above what is under it`); } });
      { const G = armyCache[JSON.stringify(sh.armies || []) + '|' + set.position.x]; if (sh.armies && G) { const m = new THREE.Matrix4(), v = new THREE.Vector3();
          for (const ar of G.userData.list) { const body = ar.children[0]; for (let i = 0; i < body.count; i++) { body.getMatrixAt(i, m); v.setFromMatrixPosition(m); v.x += G.position.x;
            for (const q of bodies.map((B) => [B.who, B.c.root.position, B.c.S])) { const d = Math.hypot(v.x - q[1].x, v.z - q[1].z); if (d < 0.55 * q[2] && Math.abs(v.y - q[1].y) < 1.2) { rep(q[0] + 'army' + i, `${q[0]} stands inside a soldier of the army (${d.toFixed(2)} m)`); } } } } } }
    }
  }
  window.__noRender = false; return [...issues.values()].map((o) => `${o.msg}${o.pen ? ` by ${(o.pen * 100).toFixed(0)} cm` : ''} @${o.t0.toFixed(1)}${o.t1 > o.t0 ? '-' + o.t1.toFixed(1) : ''}s`);
};
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
