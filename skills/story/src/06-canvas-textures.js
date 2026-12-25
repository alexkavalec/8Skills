// ------------------------------------------------------------ canvas textures
function ctex(w, h, draw, repeat = false) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const css = (c) => '#' + new THREE.Color(c).getHexString();
function facade(era, cols, rows, wallHex, seedOff) {
  // albedo (wall + dark glass) and emissive (lit windows, neon edges) as a matched pair
  const w = 64 * cols, h = 80 * rows;
  const A = ctex(w, h, (g) => {
    g.fillStyle = css(wallHex); g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * 64 + 12, y = r * 80 + 14;
      if (era === 'future') { g.fillStyle = '#10162a'; g.fillRect(x - 6, y - 6, 52, 62); g.fillStyle = '#1a2440'; g.fillRect(x, y, 40, 50); }
      else { g.fillStyle = '#f1e6d2'; g.fillRect(x - 4, y - 4, 48, 62); g.fillStyle = '#31405e'; g.fillRect(x, y, 40, 50); g.fillStyle = '#f1e6d2'; g.fillRect(x + 19, y, 2, 50); g.fillRect(x, y + 24, 40, 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 4, y + 54, 48, 4); }
    }
  });
  const E = ctex(w, h, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * 64 + 12, y = r * 80 + 14, lit = ((c * 7 + r * 13 + seedOff) % 5) < 2;
      if (!lit) continue;
      g.fillStyle = era === 'future' ? pick(['#9ff0e0', '#c9b6ff', '#ffd2f0', '#bfe8ff']) : pick(['#ffd8a0', '#ffe2b8', '#ffc880']);
      g.fillRect(x, y, 40, 50);
    }
    if (era === 'future') {                                      // thin neon trim: vertical lines and floor lines
      g.fillStyle = pick(['#ff5ec8', '#59ffe0', '#b48cff']); for (let c = 0; c <= cols; c += 1) if ((c + seedOff) % 2 === 0) g.fillRect(c * 64 - 2, 0, 4, h);
      g.fillStyle = '#59ffe0'; for (let r = 1; r < rows; r += 2) g.fillRect(0, r * 80 - 3, w, 3);
    }
  });
  return [A, E];
}
const facadeCache = {};
// interior mapping: every window cell is a little room (walls, floor, ceiling, lamp, furniture) found by ray-marching a box behind the glass, so it has real parallax
function interiorFX(m, cols, rows, seedOff, F) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGrid = { value: new THREE.Vector2(cols, rows) }; sh.uniforms.uSeed = { value: seedOff }; sh.uniforms.uNight = FXU.night; sh.uniforms.uPower = FXU.power; sh.uniforms.uWinM = { value: new THREE.Vector2(1.375, 1.625) }; sh.uniforms.uFut = { value: F ? 1 : 0 };
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform vec2 uGrid; uniform float uSeed; uniform float uNight; uniform float uPower; uniform vec2 uWinM; uniform float uFut;
      float ih(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 cuv = vMapUv * uGrid; vec2 cell = floor(cuv); vec2 f = fract(cuv);
        vec2 wmin = vec2(0.1875, 0.2), wmax = vec2(0.8125, 0.825);
        if (f.x > wmin.x && f.x < wmax.x && f.y > wmin.y && f.y < wmax.y) {
          vec2 w = (f - wmin) / (wmax - wmin);
          vec3 P1 = dFdx(-vViewPosition), P2 = dFdy(-vViewPosition); vec2 U1 = dFdx(vMapUv), U2 = dFdy(vMapUv);
          vec3 d2p = cross(P2, normal), d1p = cross(normal, P1); vec3 Tn = normalize(d2p * U1.x + d1p * U2.x), Bn = normalize(d2p * U1.y + d1p * U2.y);
          vec3 Vv = normalize(vViewPosition); vec3 ve = vec3(dot(Vv, Tn), dot(Vv, Bn), dot(Vv, normal));
          vec3 rd = -ve; rd.z = -max(abs(rd.z), 0.08);
          vec3 o = vec3(w * uWinM, 0.0); float D = 3.2 + ih(cell + uSeed) * 1.6;
          vec3 bmin = vec3(-0.45, -0.55, -D), bmax = vec3(uWinM.x + 0.45, uWinM.y + 0.5, 0.0);
          vec3 tt = vec3(rd.x > 0.0 ? (bmax.x - o.x) / rd.x : (bmin.x - o.x) / rd.x, rd.y > 0.0 ? (bmax.y - o.y) / rd.y : (bmin.y - o.y) / rd.y, (bmin.z - o.z) / rd.z);
          float t = min(tt.x, min(tt.y, tt.z)); vec3 h = o + rd * t;
          float r1 = ih(cell * 1.7 + uSeed), r2 = ih(cell * 3.1 + 5.0 + uSeed), r3 = ih(cell * 5.3 + 11.0);
          float lit = step(r1, 0.44) * step(0.5, uPower);
          vec3 wallC = uFut > 0.5 ? mix(vec3(0.45, 0.9, 0.85), vec3(0.75, 0.55, 1.0), r2) : mix(vec3(1.0, 0.82, 0.58), mix(vec3(0.95, 0.9, 0.78), vec3(0.7, 0.8, 0.95), step(0.6, r2)), step(0.35, r2));
          vec3 ic; float lampX = (0.2 + 0.6 * r3) * uWinM.x;
          if (t == tt.z) { ic = wallC * 0.8; float sofa = step(h.y, 0.25 + 0.2 * r2) * step(0.08 * uWinM.x, h.x) * step(h.x, uWinM.x * 0.92); ic = mix(ic, wallC * vec3(0.35, 0.3, 0.4), sofa * step(0.4, r3));
            ic *= 0.55 + 0.45 * smoothstep(1.6, 0.0, length(h.xy - vec2(lampX, uWinM.y * 0.95)));
            float frame = step(abs(h.x - uWinM.x * 0.5), 0.35) * step(abs(h.y - uWinM.y * 0.65), 0.25); ic = mix(ic, uFut > 0.5 ? vec3(0.3, 0.9, 1.0) : vec3(0.85, 0.7, 0.5), frame * step(0.55, r2) * 0.8); }
          else if (t == tt.y) { ic = rd.y < 0.0 ? vec3(0.36, 0.24, 0.16) * (0.5 + 0.5 * step(0.5, fract(h.x * 4.0))) : vec3(0.95, 0.92, 0.86); }
          else ic = wallC * (0.6 + 0.3 * step(0.5, r3));
          ic *= 0.35 + 0.65 * smoothstep(D * 1.1, 0.0, -h.z);
          float glow = exp(-length(vec2(h.x - lampX, h.z + D * 0.3)) * 0.9) * lit; ic += wallC * glow * 0.5;
          float k = lit > 0.5 ? mix(0.2, 1.7, uNight) : (0.03 + 0.05 * (1.0 - uNight));
          diffuseColor.rgb = vec3(0.015, 0.02, 0.035); roughnessFactor = 0.1;
          totalEmissiveRadiance = ic * k; } }`);
  };
  m.customProgramCacheKey = () => 'interior';
}
function facadeMat(era, cols, rows, wall, s) {
  const k = [era, cols, rows, wall, s].join();
  if (facadeCache[k]) return facadeCache[k];
  const [A, E] = facade(era, cols, rows, wall, s);
  const m = new THREE.MeshStandardMaterial({ map: A, emissiveMap: E, emissive: 0xffffff, emissiveIntensity: 0.1, roughness: 0.7 });
  interiorFX(m, cols, rows, s, era === 'future');
  glowMats.windows.push(m); return (facadeCache[k] = m);
}
function textTex(lines, o = {}) {
  const w = o.w || 512, h = o.h || 256;
  return ctex(w, h, (g) => {
    g.fillStyle = o.bg || 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length; lines.forEach((ln, i) => {
      const big = i === 0 ? (o.size || 64) : (o.size2 || (o.size || 64) * 0.5);
      g.font = (ln.font || (i === 0 ? '700 ' : '500 ')) + big + 'px Inter, sans-serif'; g.fillStyle = ln.color || o.color || '#fff';
      g.fillText(ln.text ?? ln, w / 2, h * (i + 1) / (n + 1) + (o.dy || 0), w - 30);
    });
  });
}
const lineObj = (l) => (typeof l === 'string' ? { text: l } : l);

