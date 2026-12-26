// ------------------------------------------------------------ time of day
const TOD_EARTH = [ // hour, skyTop, skyHorizon, sun, sunInt, hemiSky, hemiGround, hemiInt, fog, night
  [0, 0x060a1c, 0x151c3c, 0x8fa6ff, 0.5, 0x3a4a8a, 0x141420, 0.6, 0x10152e, 1],
  [5, 0x1b2552, 0x6a5a7a, 0xffb48a, 0.6, 0x6a6aa0, 0x2a2030, 0.75, 0x4a4468, 0.7],
  [7, 0x6f9fe0, 0xf5cfa8, 0xffd2a0, 2.2, 0xbcd4ff, 0x8a7a68, 1.5, 0xdcc9b4, 0.1],
  [12, 0x5a9be8, 0xd2e6f8, 0xfff4e0, 3.0, 0xd0e4ff, 0x9a8a78, 1.7, 0xcfe0f0, 0],
  [17, 0x6a90d4, 0xf8c08a, 0xffb070, 2.6, 0xc8d4f0, 0x9a7a60, 1.5, 0xe8c8a8, 0],
  [19, 0x3a4488, 0xf08a6a, 0xff8a60, 1.6, 0x8a90c8, 0x604050, 1.0, 0xb08090, 0.4],
  [21, 0x0c1236, 0x2c3262, 0x8fa6ff, 0.7, 0x3a4a8a, 0x181828, 0.65, 0x1a2048, 1],
  [24, 0x060a1c, 0x151c3c, 0x8fa6ff, 0.5, 0x3a4a8a, 0x141420, 0.6, 0x10152e, 1],
];
function parseHour(s) {
  if (typeof s === 'number') return s;
  const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(String(s)); if (!m) return 12;
  let h = +m[1] + (m[2] ? +m[2] / 60 : 0); const ap = (m[3] || '').toLowerCase();
  if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h >= 12) h -= 12; return h % 24;
}
const MARS_TOD = {}, skyKind = () => (curLand ? curLand.B.sky : curSetName === 'habitat' ? 'mars' : null);   // other worlds bring their own table of skies
function todAt(h) {
  const TOD = MARS_TOD[skyKind()] || TOD_EARTH; let a = TOD[0], b = TOD[1];
  for (let i = 0; i < TOD.length - 1; i++) if (h >= TOD[i][0] && h <= TOD[i + 1][0]) { a = TOD[i]; b = TOD[i + 1]; break; }
  const k = (h - a[0]) / (b[0] - a[0] || 1), L = (x, y) => new THREE.Color(x).lerp(new THREE.Color(y), k);
  return { top: L(a[1], b[1]), hor: L(a[2], b[2]), sun: L(a[3], b[3]), sunInt: lerp(a[4], b[4], k), hemiS: L(a[5], b[5]), hemiG: L(a[6], b[6]),
    hemiInt: lerp(a[7], b[7], k), fog: L(a[8], b[8]), night: lerp(a[9], b[9], k) };
}
const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, time: FXU.time, night: FXU.night, cover: { value: SPEC.clouds ?? 0.55 } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float time; uniform float night; uniform float cover; varying vec3 p;
    float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
    float fbm(vec3 q){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n3(q); q = q * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
    void main(){ vec3 d = normalize(p); float k = pow(clamp(d.y * 1.4, 0., 1.), 0.7); vec3 col = mix(hor, top, k);
      float sd = max(dot(d, sunDir), 0.0); col += sunCol * (pow(sd, 700.0) * 5.0 + pow(sd, 36.0) * 0.32 + pow(sd, 5.0) * 0.14) * (1.0 - night * 0.85);
      if (d.y > 0.0) {
        float dy = max(d.y, 0.05); vec3 wind = vec3(time * 0.012, 0.0, time * 0.007); float T = 1.0; vec3 acc = vec3(0.0);
        float jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        vec3 shadowC = mix(hor * 0.75, top * 0.7, 0.5) * mix(0.85, 0.35, night);
        vec3 litC = mix(sunCol * 0.85 + vec3(0.32), vec3(0.13, 0.16, 0.27), night);
        for (int i = 0; i < 8; i++) {
          float tt = mix(1.0 / dy, 1.9 / dy, (float(i) + jit) / 8.0); vec3 q = vec3(d.x * tt, d.y * tt * 1.6, d.z * tt) * 0.95 + wind;
          float n = fbm(q); float dn = smoothstep(0.6 - cover * 0.26, 0.82, n);
          float ls = fbm(q + sunDir * 0.22); float lit = clamp((n - ls) * 2.8 + 0.62, 0.0, 1.0);
          float a = dn * 0.42; acc += T * a * mix(shadowC, litC, lit); T *= 1.0 - a; }
        float fade = smoothstep(0.0, 0.26, d.y); col = col * mix(1.0, T, fade) + acc * fade; }
      gl_FragColor = vec4(col, 1.0); }`,
}));
sky.renderOrder = -10; scene.add(sky);
const starGeo = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 500; i++) { const u = rnd() * 6.283, v = 0.15 + rnd() * 0.85; a.push(Math.cos(u) * Math.sqrt(1 - v * v) * 190, v * 190, Math.sin(u) * Math.sqrt(1 - v * v) * 190); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4 * RES, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false, toneMapped: false }));
scene.add(stars);
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(hemi);
// approximate global illumination: the sky (with sun and ground colour) is baked to an irradiance/reflection map every frame it changes, plus a bounce light from the sunlit ground
const bounce = new THREE.DirectionalLight(0xffffff, 0); bounce.position.set(0, -10, 0); scene.add(bounce, bounce.target);
const envScene = new THREE.Scene();
const envMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, gnd: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 gnd; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 p; void main(){ vec3 d = normalize(p); vec3 c = d.y > 0.0 ? mix(hor, top, pow(clamp(d.y * 1.3, 0., 1.), 0.6)) : mix(hor * 0.6, gnd, clamp(-d.y * 3.0, 0., 1.)); float sd = max(dot(d, sunDir), 0.0); c += sunCol * (pow(sd, 18.0) * 1.4 + pow(sd, 3.0) * 0.25); gl_FragColor = vec4(c, 1.0); }' });
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), envMat));
const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null, envKey = '';
function updateEnv(T, dir) {
  const key = [T.top.getHex(), T.hor.getHex(), T.sun.getHex(), dir.x.toFixed(2), dir.y.toFixed(2), dir.z.toFixed(2)].join('|'); if (key === envKey) return; envKey = key;
  const u = envMat.uniforms; u.top.value.copy(T.top); u.hor.value.copy(T.hor); u.gnd.value.copy(T.hemiG).multiplyScalar(1.4); u.sunDir.value.copy(dir); u.sunCol.value.copy(T.sun).multiplyScalar(0.6 + T.sunInt * 0.25);
  const rt = pmrem.fromScene(envScene, 0.02, 0.1, 100); if (envRT) envRT.dispose(); envRT = rt; scene.environment = rt.texture; }
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
scene.add(sun, sun.target);
scene.fog = new THREE.Fog(0xffffff, 18, 90);
const night = { v: 0 };                                   // 0 day .. 1 night, read by every lit window, lamp and neon
const glowMats = { windows: [], lamps: [], neon: [] };    // materials whose emissive follows the night
const sunDirW = new THREE.Vector3(0, 1, 0);
const INDOOR = new Set(['mansion', 'cabin', 'market', 'hallway']);
// the darkness under an ash cloud, mixed in by a shot's gloom: [from, to]
const GLOOM = { top: new THREE.Color(0x0e0a0a), hor: new THREE.Color(0x4a261c), sun: new THREE.Color(0xff9a6a), hemiS: new THREE.Color(0x8a7068), hemiG: new THREE.Color(0x40302a), fog: new THREE.Color(0x2e201c) };
function applyTod(h, focus) {
  const T = todAt(h); if (curGloom > 0) { const k = Math.min(1, curGloom * 1.12), A = GLOOM; for (const n of ['top', 'hor', 'sun', 'hemiS', 'hemiG', 'fog']) T[n].lerp(A[n], k); T.sunInt = lerp(T.sunInt, 0.5, k); T.hemiInt = lerp(T.hemiInt, 0.85, k); T.night = lerp(T.night, 0.92, k); } sky.material.uniforms.cover.value = lerp(skyKind() === 'mars' ? -1.2 : SPEC.clouds ?? 0.55, -0.5, curGloom);
  night.v = T.night; FXU.night.value = T.night;
  sky.material.uniforms.top.value.copy(T.top); sky.material.uniforms.hor.value.copy(T.hor);
  scene.fog.color.copy(T.fog); scene.fog.near = lerp(50, 30, T.night); scene.fog.far = lerp(170, 120, T.night);
  hemi.color.copy(T.hemiS); hemi.groundColor.copy(T.hemiG); hemi.intensity = T.hemiInt * (SPEC.light || 1) * 0.62;
  const dayT = clamp((h - 6) / 13, 0, 1), el = Math.sin(dayT * Math.PI);
  const moon = T.night > .6;
  const ang = (moon ? ((h + 12) % 24 - 6) / 13 : (h - 6) / 13) * Math.PI;
  const dir = new THREE.Vector3(Math.cos(ang) * (curLand?.B.sunX ?? 0.9), Math.max(skyKind() ? 0.13 : 0.28, Math.sin(clamp(ang, 0, Math.PI))), curSetName === 'room' || curSetName === 'flat' || INDOOR.has(curSetName) ? 1.0 : curSetName === 'estate' || ['deck', 'nest', 'pompeii', 'campania', 'roof'].includes(curSetName) ? 0.75 : (SPEC.sunBack ?? -0.85)).normalize();
  sun.color.copy(T.sun); sun.intensity = T.sunInt * (SPEC.light || 1); sunDirW.copy(dir);
  updateEnv(T, dir); scene.environmentIntensity = (SPEC.gi ?? 1) * 0.62 * (1 - T.night * 0.35);
  bounce.color.copy(T.hemiG).lerp(T.sun, 0.35); bounce.intensity = (SPEC.gi ?? 1) * 0.3 * T.sunInt * (1 - T.night); bounce.target.position.copy(focus); bounce.position.copy(focus).add(new THREE.Vector3(0.2, -10, 0.4));
  { const su = sky.material.uniforms; su.sunDir.value.copy(dir); su.sunCol.value.copy(T.sun); }
  FXU.sunC.value.copy(T.sun).multiplyScalar(Math.min(1.4, 0.35 + T.sunInt * 0.5)); FXU.rimC.value.copy(T.hor).lerp(new THREE.Color(0xbcd0ff), 0.45);
  { const u = fogPass.uniforms, fm = SPEC.fog ?? 1; u.sunDir.value.copy(dir); u.sunCol.value.copy(T.sun).multiplyScalar(0.8); u.fogCol.value.copy(T.fog); u.dens.value = lerp(0.007, 0.016, T.night) * fm; u.fall.value = lerp(0.16, 0.1, T.night); }
  for (const r of reflectors) r.material.uniforms.uAmt.value = r.userData.base * (r.userData.water ? 1 : FXU.wet.value * 1.8 * lerp(0.75, 1.25, T.night));
  sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(dir, 40);
  if (INDOOR.has(curSetName)) {                           // indoors the light is the chandeliers' warm white at every hour, with a little daylight through the windows
    const dl = 1 - T.night, ev = clamp((h - 16) / 3, 0, 1); hemi.color.set(0xfff1dc); hemi.groundColor.set(0x9c8674); hemi.intensity = 0.85; scene.environmentIntensity = 0.32; sun.color.copy(T.sun).lerp(new THREE.Color(0xfff0d8), 0.35 + 0.6 * ev); sun.intensity = lerp(0.9, 1.15 * dl + 0.35, 1 - ev); bounce.intensity = 0.1; FXU.sunC.value.set(0xfff0dc).multiplyScalar(0.35); FXU.rimC.value.set(0xffe6c4); fogPass.uniforms.dens.value *= 0.25; scene.fog.color.set(0x5a4a40); }
  else if (curSetName === 'estate') { sun.intensity *= 0.78; hemi.intensity *= 0.8; fogPass.uniforms.dens.value *= lerp(0.6, 0.35, T.night); }
  stars.material.opacity = clamp((T.night - .3) * 1.4, 0, 1) * (1 - curGloom);
  for (const m of glowMats.windows) m.emissiveIntensity = lerp(0.04, 1.3, T.night);
  for (const m of glowMats.lamps) m.emissiveIntensity = lerp(0.1, 4.0, T.night);
  for (const m of glowMats.neon) m.emissiveIntensity = lerp(1.1, 3.2, T.night);
  for (const L of pointLights) L.intensity = L.userData.base * lerp(INDOOR.has(curSetName) ? 0.45 : 0.15, 1, T.night);
  FXU.power.value = curPower; if (curPower < 1) { for (const k of ['windows', 'lamps', 'neon']) for (const m of glowMats[k]) m.emissiveIntensity *= curPower; for (const L of pointLights) L.intensity *= curPower; }
  for (const m of glowMats.lamps) if (m.isMeshBasicMaterial) { m.userData.c0 = m.userData.c0 || m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(lerp(0.12, 1, curPower)); }
  if (curSetName === 'hallway') { hemi.color.set(0x8fa0d0); hemi.intensity = 0.42; sun.intensity = 0.12; scene.environmentIntensity = 0.12; scene.fog.color.set(0x141826); }
  for (const f of skyFaces) f.material.color.copy(T.hor).lerp(T.top, .35);
  { const LD = curLand, sc = sun.shadow.camera, r = LD ? (curShadowR || 90) : curShadowR || 26, FR = LD || r > 40; if (sc.right !== r) { sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.far = FR ? 620 : 90; sc.updateProjectionMatrix(); }
    sun.position.copy(focus).addScaledVector(dir, FR ? 260 : 40); const u = fogPass.uniforms;
    if (LD) { scene.fog.near = LD.B.fogNear ?? 500; scene.fog.far = LD.B.fogFar ?? 4800; u.maxD.value = 4800; u.dens.value *= 0.035 * (LD.B.haze || 1); u.fall.value = 0.011; } else if (curFar) { scene.fog.near = 260; scene.fog.far = curFar * 0.9; u.maxD.value = 1500; u.dens.value *= 0.03; u.fall.value = 0.03; } else u.maxD.value = 90; }
}
const pointLights = [], skyFaces = [];

