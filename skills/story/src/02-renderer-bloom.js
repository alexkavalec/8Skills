// ------------------------------------------------------------ renderer + bloom
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W * RES, H * RES, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = SPEC.exposure || 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, W / H, 0.05, 260); scene.add(camera);
const rtMain = new THREE.WebGLRenderTarget(W * RES, H * RES, { type: THREE.HalfFloatType, samples: 4 });
rtMain.depthTexture = new THREE.DepthTexture(W * RES, H * RES);
const composer = new EffectComposer(renderer, rtMain);
composer.setSize(W * RES, H * RES);
composer.addPass(new RenderPass(scene, camera));

// shared uniforms for every custom shader (time, night, sun direction in view space, rim colour)
const FXU = { power: { value: 1 }, time: { value: 0 }, night: { value: 0 }, sunV: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color(1, 1, 1) }, rimC: { value: new THREE.Color(0x9ab8ff) }, wet: { value: SPEC.wet ?? 0.42 } };

const SCENE_DEPTH = { tex: null };
// the scene's depth survives only in the first buffer, which later passes overwrite: copy it once into a float target the post passes can sample
const rtD = new THREE.WebGLRenderTarget(W * RES, H * RES, { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
const dcMat = new THREE.ShaderMaterial({ uniforms: { tD: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D tD; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tD, vUv).x, 0.0, 0.0, 1.0); }', depthTest: false, depthWrite: false });
const dcQuad = new FullScreenQuad(dcMat);
// volumetric fog: marches every pixel's view ray through height-falloff, noise-modulated fog, with forward scattering toward the sun
const fogPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, projInv: { value: new THREE.Matrix4() }, camWorld: { value: new THREE.Matrix4() }, camPos: { value: new THREE.Vector3() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, fogCol: { value: new THREE.Color() }, time: FXU.time, dens: { value: 0.03 }, fall: { value: 0.12 }, maxD: { value: 90 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform mat4 projInv; uniform mat4 camWorld; uniform vec3 camPos; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 fogCol; uniform float time; uniform float dens; uniform float fall; uniform float maxD; varying vec2 vUv;
    float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){
      vec4 col = texture2D(tDiffuse, vUv); if (!(col.r >= 0.0 && col.r < 60000.0 && col.g >= 0.0 && col.g < 60000.0 && col.b >= 0.0 && col.b < 60000.0)) { col = vec4(0.0, 0.0, 0.0, 1.0); }   col.rgb *= min(1.0, 40.0 / max(max(col.r, col.g), max(col.b, 0.001)));   /* a single broken or absurdly bright pixel (a glint) would be smeared over the frame by the bloom */ float d = texture2D(tDepth, vUv).x;
      vec4 vp = projInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vp /= vp.w; vec3 wp = (camWorld * vp).xyz;
      vec3 rd = wp - camPos; float dist = length(rd); rd /= dist; dist = min(dist, maxD);
      float T = 1.0; vec3 S = vec3(0.0); const int N = 16; float sl = dist / float(N);
      float jit = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
      float ph = 0.25 + 0.9 * pow(clamp(dot(rd, sunDir), 0.0, 1.0), 5.0);
      for (int i = 0; i < N; i++) { float t = (float(i) + jit) * sl; vec3 p = camPos + rd * t;
        float dn = dens * exp(-max(p.y, 0.0) * fall) * (0.6 + 0.8 * vn(p * 0.16 + vec3(time * 0.04, 0.0, time * 0.025)));
        float a = exp(-dn * sl); S += T * (1.0 - a) * (fogCol * 0.7 + sunCol * ph * 0.6); T *= a; }
      gl_FragColor = vec4(col.rgb * T + S, col.a); }`
});
{ const r0 = fogPass.render.bind(fogPass);
  fogPass.render = (renderer, writeBuffer, readBuffer, ...a) => { const u = fogPass.uniforms; u.tDepth.value = readBuffer.depthTexture; dcMat.uniforms.tD.value = readBuffer.depthTexture; renderer.setRenderTarget(rtD); dcQuad.render(renderer); SCENE_DEPTH.tex = rtD.texture; u.projInv.value.copy(camera.projectionMatrixInverse); u.camWorld.value.copy(camera.matrixWorld); u.camPos.value.setFromMatrixPosition(camera.matrixWorld); r0(renderer, writeBuffer, readBuffer, ...a); }; }
composer.addPass(fogPass);

// ambient occlusion (ground-truth AO + denoise); anything flagged noAO (alpha cards, glass, reflectors) is hidden from its depth pass
const gtao = new GTAOPass(scene, camera, W * RES, H * RES);
gtao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.2, thickness: 1.2, scale: 1.1, samples: 14, distanceFallOff: 1, screenSpaceRadius: false });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
gtao.blendIntensity = SPEC.ao ?? 0.85;
{ const r0 = gtao.render.bind(gtao);
  gtao.render = (...a) => { const hid = []; scene.traverse((o) => { if (o.userData && o.userData.noAO && o.visible) { o.visible = false; hid.push(o); } }); r0(...a); hid.forEach((o) => { o.visible = true; }); }; }
if (SPEC.ao !== 0) composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(W * RES, H * RES), SPEC.bloom ?? 0.42, 0.6, 0.9);
// god rays: radial light shafts from the sun, cast through the gaps in buildings and clouds (sky pixels are the light source, geometry occludes)
const raysPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, sunUv: { value: new THREE.Vector2(0.5, 0.5) }, strength: { value: 0 }, sunCol: { value: new THREE.Color(1, 0.9, 0.7) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform vec2 sunUv; uniform float strength; uniform vec3 sunCol; varying vec2 vUv;
    void main(){ vec4 col = texture2D(tDiffuse, vUv); if (strength <= 0.001) { gl_FragColor = col; return; }
      vec2 dl = sunUv - vUv; float len = length(dl); const int N = 40; vec2 stp = dl * min(1.0, 1.1 / max(len, 0.001)) / float(N); stp *= 0.85;
      float jit = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453); vec2 uv = vUv + stp * jit; float acc = 0.0, w = 1.0;
      for (int i = 0; i < N; i++) { uv += stp; if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;
        float d = texture2D(tDepth, uv).x; float sky = step(0.9999, d); vec3 c = texture2D(tDiffuse, uv).rgb; float lum = dot(c, vec3(0.3, 0.59, 0.11));
        acc += sky * smoothstep(0.35, 1.2, lum) * w; w *= 0.965; }
      float fall = 1.0 / (1.0 + len * len * 5.0); vec3 rays = sunCol * acc / float(N) * fall * strength;
      gl_FragColor = vec4(col.rgb + rays, col.a); }`
});
// depth of field: circle of confusion from the depth buffer, golden-angle gather
const dofPass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, focus: { value: 5 }, amount: { value: 0.0 }, near: { value: 0.05 }, far: { value: 260 }, aspect: { value: W / H } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform float focus; uniform float amount; uniform float near; uniform float far; uniform float aspect; varying vec2 vUv;
    float lin(float d){ return (2.0 * near * far) / (far + near - (d * 2.0 - 1.0) * (far - near)); }
    float coc(vec2 uv){ float dd = texture2D(tDepth, uv).x; float z = lin(dd); float c = clamp(abs(z - focus) / max(z, 0.1) * amount, 0.0, 0.0055); return dd > 0.9999 ? min(c, 0.0012) : c; }
    void main(){ float c0 = coc(vUv); vec4 base = texture2D(tDiffuse, vUv); if (amount <= 0.0 || c0 < 0.0004) { gl_FragColor = base; return; }
      vec3 sum = base.rgb; float ws = 1.0; for (int i = 1; i < 18; i++) { float fi = float(i); float r = sqrt(fi / 18.0) * c0; float a = fi * 2.39996; vec2 o = vec2(cos(a) * r / aspect, sin(a) * r);
        vec2 uv = vUv + o; float cs = coc(uv); float w = smoothstep(0.0, 0.0008, cs) * 0.9 + 0.1; sum += texture2D(tDiffuse, uv).rgb * w; ws += w; }
      gl_FragColor = vec4(sum / ws, base.a); }`
});
for (const pz of [raysPass, dofPass]) { const r0 = pz.render.bind(pz); pz.render = (renderer, wb, rb, ...a) => { pz.uniforms.tDepth.value = SCENE_DEPTH.tex; r0(renderer, wb, rb, ...a); }; }
composer.addPass(raysPass);
composer.addPass(dofPass);
composer.addPass(bloom);
composer.addPass(new OutputPass());
// cinematic finish (display space): lens chromatic fringe, sharpen, split-toned grade, vignette, film grain, dithering
const gradePass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: FXU.time, res: { value: new THREE.Vector2(W * RES, H * RES) }, grain: { value: SPEC.grain ?? 0.05 }, vig: { value: SPEC.vignette ?? 0.34 }, ca: { value: 0.0016 }, night: FXU.night },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform vec2 res; uniform float grain; uniform float vig; uniform float ca; uniform float night; varying vec2 vUv;
    float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec2 d = vUv - 0.5; float r2 = dot(d, d);
      vec3 col = vec3(texture2D(tDiffuse, vUv + d * ca * r2 * 12.0).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d * ca * r2 * 12.0).b);
      vec2 px = 1.0 / res; vec3 bl = (texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb) * 0.25;
      col += (col - bl) * 0.5;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, col * vec3(0.93, 1.0, 1.08), (1.0 - l) * 0.55); col = mix(col, col * vec3(1.07, 1.0, 0.92), l * 0.5);
      col = mix(vec3(l), col, 1.12); col = mix(col, col * col * (3.0 - 2.0 * col), 0.38); col = max(col - 0.012, 0.0) * 1.02;
      col *= 1.0 - vig * smoothstep(0.12, 0.62, r2 * 1.6);
      float g = hs(vUv * res + fract(time * 7.13) * 91.7) + hs(vUv * res * 1.3 - fract(time * 3.7) * 53.1) - 1.0; col += g * grain * (1.0 - l * 0.6);
      col += (hs(vUv * res + 3.3) - 0.5) / 255.0; gl_FragColor = vec4(col, 1.0); }`
});
composer.addPass(gradePass);

