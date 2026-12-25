// usage: node snap_glb.js <repoRoot> <out.png>   (serves the repo, loads view_glb.html headless, saves a screenshot and the per-frame render time)
const http = require('http'), fs = require('fs'), path = require('path');
const root = process.argv[2], outPng = process.argv[3];
let pw; for (const p of [path.join(root, 'kit/node_modules/playwright'), 'playwright', path.join(root, 'kit/node_modules/playwright-core'), 'playwright-core']) { try { pw = require(p); break; } catch (e) {} }
if (!pw) { console.log('NO PLAYWRIGHT'); process.exit(2); }
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); s.end(d); } }); }).listen(8765, async () => {
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
  const b = await pw.chromium.launch(exe ? { executablePath: exe, args: ['--use-angle=d3d11'] } : {});
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('console', (m) => console.log('C:', m.text().slice(0, 300))); pg.on('pageerror', (e) => console.log('ERR:', e.message.slice(0, 300)));
  await pg.goto('http://localhost:8765/skills/story/blender/view_glb.html'); await pg.waitForFunction('window.__done', null, { timeout: 120000 }).catch((e) => console.log('timeout'));
  console.log('TITLE', await pg.title()); await pg.locator('#c').screenshot({ path: outPng }); await b.close(); srv.close();
});
