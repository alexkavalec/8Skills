// usage: node snap_shot.js <repoRoot> <glbDir> <outFramesDir> <fps> <seconds>  -> PNG frames of the baked shot played in three.js
const http = require('http'), fs = require('fs'), path = require('path');
const [root, dir, outDir, fps, secs] = [process.argv[2], process.argv[3], process.argv[4], +process.argv[5], +process.argv[6]];
let pw; for (const p of [path.join(root, 'kit/node_modules/playwright'), 'playwright', 'playwright-core']) { try { pw = require(p); break; } catch (e) {} }
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.hdr': 'application/octet-stream' };
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); s.end(d); } }); }).listen(8766, async () => {
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
  const b = await pw.chromium.launch(exe ? { executablePath: exe, args: ['--use-angle=d3d11'] } : {});
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => console.log('ERR:', e.message.slice(0, 300)));
  await pg.goto('http://localhost:8766/skills/story/blender/view_shot.html?dir=' + dir); await pg.waitForFunction('window.__ready', null, { timeout: 180000 });
  const n = Math.round(fps * secs), t0 = Date.now();
  for (let i = 0; i < n; i++) { await pg.evaluate((t) => window.__draw(t), i / fps); const buf = await pg.locator('#c').screenshot(); fs.writeFileSync(path.join(outDir, 'f' + String(i).padStart(4, '0') + '.png'), buf); }
  console.log('TIMING frames', n, ((Date.now() - t0) / 1000).toFixed(1), 's'); await b.close(); srv.close();
});
