// ------------------------------------------------------------ first-person hands and phone
const fp = new THREE.Group(); camera.add(fp); fp.visible = false;
const skinFP = mat(0xc98d66, { roughness: 0.6 });
let fpSleeve = mat(0x2f5fb0), fpPhone = null, fpScreen = null;
function buildFP() {
  const cz = (SPEC.cast || {}).you || {};
  const sleeve = mat(cz.top ?? 0x2f5fb0), skinH = mat(cz.skin ?? 0xc98d66, { roughness: 0.55 });
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.115, -0.24, -0.3); arm.rotation.set(-1.2, s * -0.32, s * 0.04); arm.scale.setScalar(0.75); fp.add(arm);
    put(arm, capsule(0.06, 0.5, sleeve), 0, -0.12, 0);
    put(arm, capsule(0.052, 0.07, skinH), 0, 0.2, 0);              // wrist
    put(arm, rb(0.12, 0.13, 0.08, 0.04, skinH), 0, 0.31, 0);            // blocky mitten hand, no fingers
  }
  fpPhone = new THREE.Group(); fpPhone.position.set(0, -0.1, -0.5); fpPhone.rotation.set(-0.25, 0, 0); fpPhone.scale.setScalar(0.72); fp.add(fpPhone);
  const frame = mat(0x2a2d36, { roughness: 0.28, metalness: 0.75 });
  put(fpPhone, rb(0.17, 0.345, 0.02, 0.034, frame), 0, 0, 0);
  put(fpPhone, rb(0.162, 0.337, 0.004, 0.03, mat(0x050608, { roughness: 0.15 })), 0, 0, 0.0095);
  put(fpPhone, rb(0.004, 0.05, 0.012, 0.002, frame), 0.0865, 0.05, 0); put(fpPhone, rb(0.004, 0.026, 0.012, 0.002, frame), 0.0865, -0.015, 0);
  fpScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.156, 0.312), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, color: 0xcfcfcf })); fpScreen.position.z = 0.0118; fpPhone.add(fpScreen);
  fp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
}
const screenCache = {};
function wrapText(g, text, maxW) { const out = []; let line = ''; for (const w of String(text).split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function phoneScreen(kind, data = {}) {
  const key = kind + JSON.stringify(data); if (screenCache[key]) return screenCache[key];
  return (screenCache[key] = ctex(512, 1024, (g, w, h) => {
    g.save(); rrect(g, 0, 0, w, h, 70); g.clip();
    const sb = (col) => { g.fillStyle = col; g.textAlign = 'left'; g.font = '600 28px Inter'; g.fillText(data.clock || data.time || '11:30', 52, 64);
      g.fillStyle = col; g.beginPath(); g.arc(w / 2, 52, 13, 0, 7); g.fill();
      if (kind !== 'noservice') { for (let i = 0; i < 4; i++) g.fillRect(366 + i * 11, 64 - 8 - i * 6, 7, 8 + i * 6); } else { g.font = '600 24px Inter'; g.textAlign = 'right'; g.fillText('No Service', 360, 62); }
      g.lineWidth = 3; g.strokeStyle = col; rrect(g, 420, 44, 44, 22, 6); g.stroke(); g.fillStyle = col; rrect(g, 424, 48, 30, 14, 3); g.fill(); };
    if (kind === 'lock') { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#26337a'); gr.addColorStop(0.55, '#5b3a96'); gr.addColorStop(1, '#c06a9a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const rg = g.createRadialGradient(w * 0.75, h * 0.25, 10, w * 0.75, h * 0.25, 340); rg.addColorStop(0, 'rgba(255,190,220,.45)'); rg.addColorStop(1, 'rgba(255,190,220,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
      sb('rgba(255,255,255,.95)'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '500 34px Inter'; g.fillText(data.date || 'Tuesday', w / 2, 190); g.font = '700 172px Inter'; g.fillText(data.time || '11:30', w / 2, 340);
      if (data.line) { g.fillStyle = 'rgba(255,255,255,.22)'; rrect(g, w / 2 - 110, 372, 220, 62, 31); g.fill(); g.fillStyle = '#fff'; g.font = '600 30px Inter'; g.fillText('\u23F0  ' + data.line, w / 2, 413); }
      if (data.charging) { g.fillStyle = '#6dffb0'; g.beginPath(); g.moveTo(w / 2 + 10, 470); g.lineTo(w / 2 - 22, 540); g.lineTo(w / 2 - 3, 540); g.lineTo(w / 2 - 12, 604); g.lineTo(w / 2 + 22, 524); g.lineTo(w / 2 + 3, 524); g.closePath(); g.fill(); }
      if (data.notif) { const n = data.notif; g.fillStyle = 'rgba(245,246,252,.92)'; rrect(g, 28, 640, w - 56, 150, 34); g.fill(); g.fillStyle = '#2f7dff'; rrect(g, 50, 662, 48, 48, 14); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(74, 686, 14, 0, 7); g.fill();
        g.textAlign = 'left'; g.fillStyle = '#6b7085'; g.font = '500 24px Inter'; g.fillText((n.app || 'Messages') + '  \u00B7  now', 112, 692); g.fillStyle = '#11131c'; g.font = '700 32px Inter'; g.fillText(n.title || '', 50, 742); g.font = '500 28px Inter'; g.fillStyle = '#3b3f52'; g.fillText(n.text || '', 50, 776, w - 110); }
      g.fillStyle = 'rgba(0,0,0,.35)'; for (const x of [70, w - 70 - 84]) { g.beginPath(); g.arc(x + 42, 940, 42, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.9)'; rrect(g, w / 2 - 80, 992, 160, 8, 4); g.fill(); }
    if (kind === 'noservice') { g.fillStyle = '#0b0d14'; g.fillRect(0, 0, w, h); sb('#fff'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 70px Inter'; g.fillText(data.title || 'No Service', w / 2, 440); g.font = '500 32px Inter'; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(data.sub || 'Searching for network...', w / 2, 496);
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, 620, 36, 0.3, 5.0); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; rrect(g, w / 2 - 80, 992, 160, 8, 4); g.fill(); }
    if (kind === 'contact') { g.fillStyle = '#10121a'; g.fillRect(0, 0, w, h); sb('#e8eaf4'); const nm = (data.name || (data.lines || [])[1] || 'Her'); g.fillStyle = '#7a6cf0'; g.beginPath(); g.arc(w / 2, 330, 112, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 110px Inter'; g.fillText(nm[0].toUpperCase(), w / 2, 368);
      g.fillStyle = '#f2f3fa'; g.font = '700 60px Inter'; g.fillText(nm, w / 2, 520); g.fillStyle = '#8a90a8'; g.font = '500 32px Inter'; g.fillText(data.sub || 'New contact saved', w / 2, 572);
      for (let i = 0; i < 3; i++) { g.fillStyle = '#252a3b'; g.beginPath(); g.arc(w / 2 + (i - 1) * 140, 690, 46, 0, 7); g.fill(); g.fillStyle = '#8fa0ff'; g.fillRect(w / 2 + (i - 1) * 140 - 14, 684, 28, 12); } }
    if (kind === 'text') { g.fillStyle = '#10121a'; g.fillRect(0, 0, w, h); sb('#e8eaf4');
      const lines = data.lines || [data.text || '']; const from = data.from || lines[0] || ''; const msgs = data.msgs || lines.slice(1).map((t) => ({ text: t }));
      g.fillStyle = '#181b27'; g.fillRect(0, 86, w, 100); g.fillStyle = '#262a3a'; g.fillRect(0, 186, w, 2);
      g.fillStyle = '#8fa0ff'; g.textAlign = 'left'; g.font = '600 44px Inter'; g.fillText('\u2039', 28, 150);
      g.fillStyle = '#7a6cf0'; g.beginPath(); g.arc(104, 136, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 30px Inter'; g.fillText((from[0] || '?').toUpperCase(), 94, 148);
      g.fillStyle = '#f2f3fa'; g.font = '700 34px Inter'; g.fillText(from, 152, 132); g.fillStyle = '#8a90a8'; g.font = '500 22px Inter'; g.fillText(data.status || 'now', 152, 164);
      let y = 240; g.font = '500 36px Inter';
      for (const m of msgs) { const ls = wrapText(g, m.text, 330), bw = Math.min(380, Math.max(...ls.map((l) => g.measureText(l).width)) + 56), bh = ls.length * 48 + 36, bx = m.me ? w - 30 - bw : 30;
        g.fillStyle = m.me ? '#4d5bd8' : '#252a3b'; rrect(g, bx, y, bw, bh, 34); g.fill();
        g.fillStyle = '#f4f5fb'; ls.forEach((l, i) => g.fillText(l, bx + 28, y + 56 + i * 48)); y += bh + 22; }
      g.fillStyle = '#1c2030'; rrect(g, 26, 900, w - 52, 74, 37); g.fill(); g.fillStyle = '#7d839c'; g.font = '500 30px Inter'; g.fillText('Message', 60, 948);
      g.fillStyle = '#e8eaf4'; rrect(g, w / 2 - 80, 992, 160, 8, 4); g.fill(); }
    g.restore();
  }));
}

