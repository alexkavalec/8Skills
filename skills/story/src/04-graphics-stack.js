// ------------------------------------------------------------ graphics stack: procedural surfaces, SSS/rim, planar reflections, water
// tileable value-noise fbm, 0..1
const h2 = (x, y, sd) => { const n = Math.sin(x * 127.1 + y * 311.7 + sd * 74.7) * 43758.5453; return n - Math.floor(n); };
function fbm(w, h, oct, sd, base = 4) {
  const out = new Float32Array(w * h); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const f = base << o, g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = h2(i % f, (i / f) | 0, sd + o * 17);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w * f, v = y / h * f, x0 = Math.floor(u), y0 = Math.floor(v), fu = u - x0, fv = v - y0, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
      const a = g[(y0 % f) * f + (x0 % f)], b = g[(y0 % f) * f + ((x0 + 1) % f)], c = g[((y0 + 1) % f) * f + (x0 % f)], d = g[((y0 + 1) % f) * f + ((x0 + 1) % f)];
      out[y * w + x] += amp * ((a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv);
    }
    tot += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
const SURF = {};
const fbm1 = (x, sd) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h2(i, 0, sd) * (1 - u) + h2(i + 1, 0, sd) * u; };
function surfBase(kind) {
  if (SURF[kind]) return SURF[kind];
  const N = 256, hgt = new Float32Array(N * N), alb = new Float32Array(N * N), rgh = new Float32Array(N * N);
  const a = fbm(N, N, 5, 3), b = fbm(N, N, 3, 9, 8);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; let H = a[i], A = 0.86 + 0.14 * a[i], R = 0.72 + 0.28 * b[i];
    if (kind === 'asphalt') { const sp = h2(x, y, 5); H = a[i] * 0.5 + sp * 0.5; const patch2 = b[i] > 0.62 ? 0.82 : 1, tyre = Math.sin(x / N * 6.283 * 2) > 0.6 ? 0.9 : 1, crk = Math.abs(Math.sin((x + a[i] * 55) * 0.05 + y * 0.03)) < 0.01 ? 1 : 0; A = (0.7 + 0.2 * sp * 0.6 + 0.16 * a[i]) * patch2 * tyre * (1 - crk * 0.45); R = 0.55 + 0.4 * b[i] + (sp > 0.93 ? -0.3 : 0); }
    else if (kind === 'paving') { const tx = (x * 4 / N) % 1, ty = (y * 4 / N) % 1, e = Math.min(tx, 1 - tx, ty, 1 - ty), gr = 1 - Math.min(1, e / 0.04); H = a[i] * 0.3 + (1 - gr) * 0.7; const tid = h2((x * 4 / N) | 0, (y * 4 / N) | 0, 2), stain = Math.max(0, b[i] - 0.45) * 0.9, crk = Math.abs(Math.sin((x + a[i] * 40) * 0.11) * Math.cos((y - a[i] * 30) * 0.07)) < 0.012 && tid > 0.55 ? 1 : 0; A = (0.74 + 0.26 * tid) * (1 - gr * 0.5) * (1 - stain * 0.28) * (1 - crk * 0.4); H = H - crk * 0.35; R = 0.62 + 0.38 * b[i] + gr * 0.2; }
    else if (kind === 'plaster') { H = a[i] * 0.4 + b[i] * 0.3 + h2(x, y, 1) * 0.3; const drip = Math.max(0, fbm1(x * 0.35, 3) - 0.55) * (1 - y / N) * 0.9; A = (0.86 + 0.14 * b[i]) * (1 - drip * 0.3) * (0.93 + 0.07 * a[i]); R = 0.8 + 0.2 * b[i]; }
    else if (kind === 'wood') { const pl = (y * 6 / N) | 0, gx = Math.sin((x / N * 6 + h2(0, pl, 4) * 6) * 3) * 0.5 + 0.5; H = a[i] * 0.4 + gx * 0.3 + (((y * 6 / N) % 1) < 0.04 ? -0.5 : 0); A = 0.8 + 0.2 * h2(0, pl, 6) + gx * 0.08; R = 0.45 + 0.35 * b[i]; }
    else if (kind === 'grass') { const f = h2(x, y, 8); H = a[i] * 0.3 + f * 0.7; A = 0.75 + 0.25 * f * a[i] * 2; R = 0.85; }
    else if (kind === 'fabric') { H = (Math.sin(x * 1.6) * 0.5 + 0.5) * 0.5 + (Math.sin(y * 1.6) * 0.5 + 0.5) * 0.5; A = 0.9 + 0.1 * H; R = 0.85; }
    hgt[i] = H; alb[i] = A; rgh[i] = R;
  }
  const mk = (fn, srgb) => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { const [r, gg, b2] = fn(i); im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b2; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const k = kind === 'fabric' ? 3 : kind === 'asphalt' ? 3.5 : kind === 'wood' ? 2 : 2.4;     // bump strength
  const at = (x, y) => hgt[((y + N) % N) * N + ((x + N) % N)];
  const norm = mk((i) => { const x = i % N, y = (i / N) | 0, dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1); return [(-dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255]; }, false);
  const rough = mk((i) => [0, rgh[i] * 255, 0], false), map = mk((i) => [alb[i] * 255, alb[i] * 255, alb[i] * 255], true);
  return (SURF[kind] = { norm, rough, map });
}
const surfCache = {};
function surf(kind, rx = 1, ry = 1, o = {}) {              // textured standard material: albedo noise + normal map + roughness map
  const k = [kind, rx, ry, o.color, o.rough, o.ns, o.metal, o.env].join();
  if (surfCache[k]) return surfCache[k];
  const b = surfBase(kind), cl = (t) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); c.wrapS = c.wrapT = THREE.RepeatWrapping; return c; };
  const m = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, map: cl(b.map), normalMap: cl(b.norm), roughnessMap: cl(b.rough), roughness: o.rough ?? 1, metalness: o.metal ?? 0, normalScale: new THREE.Vector2(o.ns ?? 0.9, o.ns ?? 0.9) });
  return (surfCache[k] = m);
}
// skin subsurface scattering (wrapped diffuse + back transmission) and Fresnel rim light, patched into the standard shader
function patchFX(m, o = {}) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSunV = FXU.sunV; sh.uniforms.uSunC = FXU.sunC; sh.uniforms.uRimC = FXU.rimC; sh.uniforms.uSss = { value: o.sss ?? 0 }; sh.uniforms.uRim = { value: o.rim ?? 0.4 };
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uSunV; uniform vec3 uSunC; uniform vec3 uRimC; uniform float uSss; uniform float uRim;\nvoid main() {').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 Nn = normalize(normal); vec3 Vv = normalize(vViewPosition); float nv = clamp(dot(Nn, Vv), 0.0, 1.0); float fres = pow(1.0 - nv, 3.0);
        float ndl = dot(Nn, uSunV); float wrap = clamp((ndl + 0.6) / 1.6, 0.0, 1.0) - clamp(ndl, 0.0, 1.0);
        float back = pow(clamp(dot(-Vv, uSunV), 0.0, 1.0), 2.0) * (1.0 - nv);
        vec3 sssC = diffuseColor.rgb * vec3(1.0, 0.36, 0.26);
        reflectedLight.directDiffuse += uSss * sssC * uSunC * (wrap * 1.3 + back * 1.0);
        reflectedLight.indirectDiffuse += uSss * sssC * 0.05;
        reflectedLight.directSpecular += uRimC * fres * uRim * (0.35 + 0.65 * clamp(ndl * 0.5 + 0.5, 0.0, 1.0)); }`);
  };
  m.customProgramCacheKey = () => 'fx' + (o.sss ?? 0) + '_' + (o.rim ?? 0.4);
  return m;
}
const fxMats = {};
const fxMat = (c, o = {}) => { const k = c + JSON.stringify(o); return fxMats[k] || (fxMats[k] = patchFX(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0 }, o.m || {})), o)); };

// planar reflection (wet road, glossy floor, water): a Reflector whose shader outputs the mirrored scene with a Fresnel alpha and ripple distortion
const flowTex = (() => { const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n; const c2 = cv.getContext('2d'), im = c2.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * 6.2832, v = y / n * 6.2832; const a = 0.5 + 1.3 * Math.sin(u * 2 + Math.sin(v * 3) * 1.3) + 0.8 * Math.cos(v * 2 + u * 3), m = 0.6 + 0.4 * Math.sin(u * 3 + v * 2);
    const i = (y * n + x) * 4; im.data[i] = 128 + 127 * Math.cos(a) * m; im.data[i + 1] = 128 + 127 * Math.sin(a) * m; im.data[i + 2] = 128; im.data[i + 3] = 255; }
  c2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const REFL = { name: 'WetReflector',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uAmt: { value: 0.5 }, uDist: { value: 0.012 }, uTime: FXU.time, uTint: { value: new THREE.Color(1, 1, 1) }, uPatch: { value: 1 }, uWater: { value: 0 }, tFlow: { value: flowTex }, uFlow: { value: 0 }, uDeep: { value: new THREE.Color(0x0c4a63) } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main(){ vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float uAmt; uniform float uDist; uniform float uTime; uniform vec3 uTint; uniform float uPatch; uniform float uWater; uniform vec3 uDeep; uniform sampler2D tFlow; uniform float uFlow; varying vec4 vUv; varying vec3 vW;
    float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
    void main(){
      vec2 q = vW.xz; float rip = vn(q * 3.1 + uTime * 0.35) + vn(q * 7.3 - uTime * 0.5) * 0.5 - 0.75; float foam = 0.0;
      if (uFlow > 0.0) { vec2 fl = (texture2D(tFlow, q * 0.05).rg * 2.0 - 1.0) * uFlow; float p0 = fract(uTime * 0.16), p1 = fract(uTime * 0.16 + 0.5); float w0 = 1.0 - abs(2.0 * p0 - 1.0);
        vec2 qa = q - fl * p0 * 3.0, qb = q - fl * p1 * 3.0;
        float ra = vn(qa * 3.1) + vn(qa * 7.3) * 0.5 - 0.75, rb2 = vn(qb * 3.1) + vn(qb * 7.3) * 0.5 - 0.75; rip = mix(rb2, ra, w0);
        float fa = vn(qa * 6.0) * 0.6 + vn(qa * 13.0) * 0.4, fb = vn(qb * 6.0) * 0.6 + vn(qb * 13.0) * 0.4; foam = smoothstep(0.64, 0.86, mix(fb, fa, w0)) * clamp(length(fl) * 1.3, 0.0, 1.0); }
      vec2 off = vec2(rip, vn(q * 4.7 + 9.0 + uTime * 0.3) - 0.5) * uDist * (0.5 + uWater * 2.5);
      vec4 uv = vUv; uv.xy += off * uv.w; vec3 refl = texture2DProj(tDiffuse, uv).rgb;
      vec3 V = normalize(cameraPosition - vW); float fres = 0.04 + 0.96 * pow(1.0 - clamp(V.y, 0.0, 1.0), 4.0);
      float pch = mix(1.0, smoothstep(0.38, 0.7, vn(q * 0.45 + 3.0) * 0.7 + vn(q * 1.3) * 0.3), uPatch);
      float a = clamp(fres * uAmt * (0.35 + 0.65 * pch) * 2.2, 0.0, 0.92);
      vec3 base = mix(refl * uTint, uDeep * 0.5 + refl * 0.55, uWater); base = mix(base, vec3(0.88, 0.97, 1.0), foam * 0.55 * uWater);
      gl_FragColor = vec4(base, mix(a, clamp(0.55 + fres * 0.45, 0.0, 0.95), uWater)); }` };
const reflectors = [];
function reflPlane(parent, w, d, x, y, z, o = {}) {
  const r = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: Math.round(W * RES * (o.q || 0.5)), textureHeight: Math.round(H * RES * (o.q || 0.5)), shader: REFL, color: 0xffffff, multisample: 0 });
  r.rotation.x = -Math.PI / 2; r.position.set(x, y, z); r.userData.noAO = true;
  const m = r.material; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
  m.uniforms.uAmt.value = o.amt ?? 0.5; m.uniforms.uDist.value = o.dist ?? 0.012; m.uniforms.uPatch.value = o.patch ?? 1; m.uniforms.uWater.value = o.water ?? 0; m.uniforms.uFlow.value = o.flow ?? 0;
  if (o.deep) m.uniforms.uDeep.value.set(o.deep); if (o.tint) m.uniforms.uTint.value.set(o.tint);
  r.userData.base = o.amt ?? 0.5; r.userData.night = o.night ?? 0.5; r.userData.water = !!o.water; r.receiveShadow = false; r.castShadow = false;
  parent.add(r); if (SPEC.reflections === false) r.visible = false; else reflectors.push(r); return r;
}
// water: raised pool, caustics on the floor and on the ground around it, rippling reflective surface
const CAUSTIC = `float caustic(vec2 uv, float time){ vec2 p = mod(uv * 6.28318530718, 6.28318530718) - 250.0; vec2 i = p; float c = 1.0; float inten = .005;
  for (int n = 0; n < 5; n++) { float t = time * (1.0 - (3.5 / float(n + 1))); i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten))); }
  c /= 5.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0); }`;
function waterBody(g, x, z, w, d) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
  const rimM = surf('paving', 2, 1, { color: 0xb9b5ab, rough: 0.9 });
  for (const [bx, bz, bw, bd] of [[0, d / 2 + 0.2, w + 0.8, 0.4], [0, -d / 2 - 0.2, w + 0.8, 0.4], [w / 2 + 0.2, 0, 0.4, d], [-w / 2 - 0.2, 0, 0.4, d]]) put(grp, rb(bw, 0.5, bd, 0.06, rimM), bx, 0.25, bz);
  const floorM = new THREE.ShaderMaterial({ uniforms: { time: FXU.time, night: FXU.night }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; uniform float night; varying vec2 vUv; ${CAUSTIC}
      void main(){ vec2 uv = vUv * vec2(${(w / 3).toFixed(2)}, ${(d / 3).toFixed(2)}); float c = caustic(uv, time * 0.5 + 23.0); vec3 tile = mix(vec3(0.16, 0.42, 0.5), vec3(0.2, 0.5, 0.6), step(0.5, fract(uv.x * 6.0))); gl_FragColor = vec4(tile * 0.55 + vec3(0.55, 0.95, 1.0) * c * 1.4, 1.0); }` });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorM); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.06; fl.userData.noAO = false; grp.add(fl);
  reflPlane(grp, w, d, 0, 0.34, 0, { amt: 0.9, water: 1, dist: 0.02, patch: 0, deep: 0x0b4a68, q: 0.5, flow: 0.9 });
  const cm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: FXU.time, night: FXU.night },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; varying vec2 vUv; ${CAUSTIC}
      void main(){ vec2 p = vUv - 0.5; float e = max(abs(p.x), abs(p.y)) * 2.0; float fade = 1.0 - smoothstep(0.55, 1.0, e); float c = caustic(vUv * 5.0, time * 0.6); gl_FragColor = vec4(vec3(0.45, 0.85, 1.0) * c * fade * 0.22, 1.0); }` });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(w + 7, d + 7), cm); cp.rotation.x = -Math.PI / 2; cp.position.y = 0.025; cp.userData.noAO = true; grp.add(cp);
  const L = new THREE.PointLight(0x7fe7ff, 0, 10, 1.8); L.userData.base = 1.2; L.position.set(0, 0.6, 0); grp.add(L); pointLights.push(L);
  return grp;
}
const hex = (s) => new THREE.Color(s);
// ---- instancing: collect transforms, build one InstancedMesh (thousands of blades, bushes, windows details for one draw call)
function Batch(geo, material) { const it = [];
  return { add(x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, col = null, rx = 0, rz = 0) { it.push([x, y, z, sx, sy, sz, ry, col, rx, rz]); }, get n() { return it.length; },
    build(parent, cast = false, noAO = false) { if (!it.length) return null; const im = new THREE.InstancedMesh(geo, material, it.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      it.forEach((a, i) => { e.set(a[8], a[6], a[9]); q.setFromEuler(e); v.set(a[0], a[1], a[2]); sc.set(a[3], a[4], a[5]); m.compose(v, q, sc); im.setMatrixAt(i, m); if (a[7] !== null) { c.set(a[7]); im.setColorAt(i, c); } });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; if (noAO) im.userData.noAO = true; parent.add(im); return im; } }; }
function windMat(m, amp, byUv) {
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = FXU.time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    float wph = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.7;
    #else
    float wph = 0.0;
    #endif
    float wv = sin(uT * 1.7 + wph) + 0.5 * sin(uT * 3.1 + wph * 1.7); float wh = ${byUv ? 'uv.y' : 'clamp(position.y * 1.8, 0.0, 1.0)'};
    transformed.x += wv * ${amp} * wh * wh; transformed.z += wv * ${amp * 0.6} * wh * wh;`); };
  m.customProgramCacheKey = () => 'wind' + amp + byUv; return m; }
let grassGeo = null, grassMat = null;
function grassAssets() {
  if (grassGeo) return;
  const pos = [], uvs = [], nor = [], idx = []; const W2 = 0.2, H2 = 0.62;
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, cx = Math.cos(a) * W2, cz = Math.sin(a) * W2, b = pos.length / 3;
    pos.push(-cx, 0, -cz, cx, 0, cz, cx, H2, cz, -cx, H2, -cz); uvs.push(0, 0, 1, 0, 1, 1, 0, 1); for (let i = 0; i < 4; i++) nor.push(0, 1, 0); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  grassGeo = new THREE.BufferGeometry(); grassGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); grassGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); grassGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); grassGeo.setIndex(idx);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#fff';
  for (const [bx, bh, bw, lean] of [[14, 118, 9, -8], [32, 126, 10, 2], [50, 112, 9, 9], [24, 96, 7, -4], [42, 100, 7, 5]]) { g.beginPath(); g.moveTo(bx - bw, 128); g.quadraticCurveTo(bx - bw * 0.3 + lean * 0.5, 128 - bh * 0.5, bx + lean, 128 - bh); g.quadraticCurveTo(bx + bw * 0.3 + lean * 0.5, 128 - bh * 0.5, bx + bw, 128); g.closePath(); g.fill(); }
  const at = new THREE.CanvasTexture(cv); grassMat = windMat(new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: at, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }), 0.22, false);
}
// scatter n grass clumps over a rectangle (skipping anything `avoid` rejects); optionally flowers among them
// nothing grows through a bench, table or door that a shot places on the grass
let buildProps = []; const onProp = (x, z) => buildProps.some((d) => d.at && Math.hypot(x - d.at[0], z - d.at[1]) < (d.type === 'bench' ? (d.len || 1.9) / 2 + 0.35 : d.type === 'sportscar' ? 2.4 : 0.7));
function grassField(parent, x0, z0, x1, z1, n, o = {}) {
  grassAssets(); const B = new Batch(grassGeo, grassMat), FL = new Batch(new THREE.SphereGeometry(0.055, 7, 5), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, emissive: 0x222222 }));
  const cols = o.colors || [0x5a9a3c, 0x6fae48, 0x4f8a36, 0x82b957, 0x66a041];
  for (let i = 0, tries = 0; i < n && tries < n * 4; tries++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); if (o.avoid && o.avoid(x, z) || onProp(x, z)) { if (o.avoid && !o.avoid(x, z)) i++; continue; } i++;
    const sc = (o.h || 1) * (0.55 + rnd() * 0.95); B.add(x, 0, z, sc * 1.1, sc, sc * 1.1, rnd() * 6.28, pick(cols));
    if (o.flowers && rnd() < o.flowers) FL.add(x + (rnd() - 0.5) * 0.15, 0.3 * sc + 0.1, z + (rnd() - 0.5) * 0.15, 1, 1, 1, 0, pick([0xf4f0e8, 0xffd23f, 0xe0457b, 0xb48cff, 0xff8a3d])); }
  B.build(parent, false, true); { const n0 = parent.children.length; FL.build(parent, false, true); for (const q of parent.children.slice(n0)) q.userData.soft = true; } }
const bushGeo = new THREE.SphereGeometry(1, 12, 9), bushMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
const rockGeo = new THREE.IcosahedronGeometry(1, 1), rockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true });
// instanced tree foliage: every leaf card of every tree in a set is one draw call, with wind
const leafItems = []; let leafInst = null;
function leafAlphaTex() { if (leafAlpha) return leafAlpha; const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff';
  for (let i = 0; i < 85; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 100; g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(rnd() * 6.283); g.beginPath(); g.ellipse(0, 0, 17, 8, 0, 0, 7); g.fill(); g.restore(); }
  return (leafAlpha = new THREE.CanvasTexture(cv)); }
function flushLeaves(parent) {
  if (!leafItems.length) return; const mt = windMat(new THREE.MeshStandardMaterial({ color: 0xffffff, alphaMap: leafAlphaTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75, emissive: 0x14200f }), 0.07, true);
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mt, leafItems.length), c = new THREE.Color(); leafItems.forEach(([m, col], i) => { im.setMatrixAt(i, m); c.set(col); im.setColorAt(i, c); });
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.noAO = true; parent.add(im); leafItems.length = 0; }

