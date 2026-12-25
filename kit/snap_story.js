// node snap_story.js <work dir> <out dir> <t1,t2,...>: frames of a built story at those times, several browser tabs side by side (much faster than a render; build.py --frames)
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'); const { chromium } = require('playwright');
const [, , root, out, list] = process.argv, times = list.split(',').map(Number), types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png' };
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const K = Math.min(+(process.env.TABS || 3), os.cpus().length, times.length, Math.max(1, Math.floor(os.freemem() / 4.5e9)));   // a tab that has shown a whole story holds about 4 GB; too many tabs give black frames
  let next = 0;
  await Promise.all([...Array(K)].map(async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.setDefaultTimeout(0); let up = false; pg.on('pageerror', (e) => { console.log('page error:', e.message, (e.stack || '').split('\n')[1] || ''); if (!up) process.exit(1); });
    await pg.addInitScript(() => { window.__noRender = true; }); await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await pg.waitForFunction(() => window.__chkAll); up = true;
    while (next < times.length) { const n = next++, t = times[n]; await pg.evaluate((q) => { window.__noRender = false; window.dispatchEvent(new CustomEvent('hf-seek', { detail: { time: q } })); }, t);
      await pg.screenshot({ path: path.join(out, `f${String(n).padStart(3, '0')}_${t.toFixed(1)}.jpg`), type: 'jpeg', quality: 88 }); } }));
  await b.close(); srv.close(); console.log(`wrote ${times.length} frames to ${out}`); process.exit(0);
});
