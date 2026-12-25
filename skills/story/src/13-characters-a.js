// ------------------------------------------------------------ characters: rounded blocky people
const FACES = {};
function faceTex(kind, blink = false, gaze = 0) {
  const fk = kind + (blink ? ':b' : '') + ':' + gaze;
  if (FACES[fk]) return FACES[fk];
  return (FACES[fk] = ctex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); const ey = h * 0.47, ex = [w * 0.3, w * 0.7], dark = '#1c1210';
    const eye = (x, rx = 21, ry = 21, pr = 10) => {
      if (blink) { g.strokeStyle = dark; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 17, ey + 4); g.lineTo(x + 17, ey + 4); g.stroke(); return; }
      g.fillStyle = '#f4f4f6'; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(28,18,16,.55)'; g.lineWidth = 3; g.stroke();
      g.fillStyle = dark; g.beginPath(); g.arc(x + gaze * 8, ey + 1, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + gaze * 8 - 3, ey - 3, 3.2, 0, 7); g.fill(); };
    const arc = (x, up) => { g.strokeStyle = dark; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(x, ey + (up ? 8 : -2), 16, up ? Math.PI : 0, up ? 0 : Math.PI, false); g.stroke(); };
    const brow = (x, dy, tilt, wd = 20) => { g.strokeStyle = dark; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - wd, ey - 40 + dy + tilt); g.lineTo(x + wd, ey - 40 + dy - tilt); g.stroke(); };
    const mouth = (type) => { g.strokeStyle = dark; g.fillStyle = '#9a3a3a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
      if (type === 'smile') g.arc(w / 2, h * 0.64, 22, 0.15 * Math.PI, 0.85 * Math.PI); else if (type === 'frown') g.arc(w / 2, h * 0.8, 20, 1.2 * Math.PI, 1.8 * Math.PI);
      else if (type === 'open') { g.ellipse(w / 2, h * 0.68, 24, 18, 0, 0, Math.PI); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(w / 2 - 20, h * 0.68, 40, 6); g.beginPath(); }
      else if (type === 'o') { g.ellipse(w / 2, h * 0.73, 10, 14, 0, 0, 7); g.fill(); g.stroke(); return; }
      else if (type === 'small') { g.moveTo(w / 2 - 9, h * 0.72); g.lineTo(w / 2 + 9, h * 0.72); } g.stroke(); };
    const cheeks = (a) => { g.fillStyle = `rgba(235,110,100,${a})`; for (const x of ex) { g.beginPath(); g.ellipse(x, h * 0.64, 20, 11, 0, 0, 7); g.fill(); } };
    const K = { neutral: () => { ex.forEach((x) => eye(x)); brow(ex[0], 0, 2); brow(ex[1], 0, -2); mouth('small'); },
      smile: () => { ex.forEach((x) => eye(x)); brow(ex[0], -2, 0); brow(ex[1], -2, 0); mouth('smile'); cheeks(0.28); },
      happy: () => { ex.forEach((x) => arc(x, true)); brow(ex[0], -4, 3); brow(ex[1], -4, -3); mouth('open'); cheeks(0.4); },
      sad: () => { ex.forEach((x) => eye(x, 21, 19, 10)); brow(ex[0], 2, -9); brow(ex[1], 2, 9); mouth('frown'); },
      worry: () => { ex.forEach((x) => eye(x, 21, 22, 9)); brow(ex[0], -3, -9); brow(ex[1], -3, 9); mouth('small'); },
      surprise: () => { ex.forEach((x) => eye(x, 25, 26, 8)); brow(ex[0], -10, 0, 18); brow(ex[1], -10, 0, 18); mouth('o'); },
      sleepy: () => { ex.forEach((x) => arc(x, false)); mouth('small'); },
      serious: () => { ex.forEach((x) => eye(x, 20, 17, 10)); brow(ex[0], 3, 7); brow(ex[1], 3, -7); mouth('small'); } };
    (K[kind] || K.neutral)();
  }));
}
