// node check_story.js <work dir> [first shot] [end shot]: opens the built page and runs its solidity check (window.__chkAll), a few shots per browser tab, side by side
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'); const { chromium } = require('playwright');
const root = process.argv[2], types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
srv.listen(0, '127.0.0.1', async () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), n = JSON.parse(/const SPEC = (\{.*\});/.exec(html)[1].replace(/<\\\//g, '</')).shots.length;
  const lo = +(process.argv[3] || 0), hi = Math.min(n, +(process.argv[4] || n)), K = Math.max(1, Math.min(4, os.cpus().length, hi - lo)), t0 = Date.now(); let bad = false;
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const run = async (k) => { const pg = await b.newPage({ viewport: { width: 270, height: 480 } }); pg.setDefaultTimeout(0); pg.on('pageerror', (e) => { bad = true; console.log('page error:', e.message); });
    await pg.addInitScript(() => { window.__noRender = true; }); await pg.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await pg.waitForFunction(() => window.__chkAll, null, { timeout: 120000 }); const a = lo + Math.round((hi - lo) * k / K), e = lo + Math.round((hi - lo) * (k + 1) / K);
    return pg.evaluate(([x, y]) => [window.__chkAll(x, y), window.__chkStat], [a, e]); };
  const R = await Promise.all([...Array(K).keys()].map(run)), issues = R.flatMap((r) => r[0]), sum = (f) => R.reduce((s, r) => s + r[1][f], 0);
  console.log(issues.length ? issues.join('\n') : 'solidity check: no problems found'); console.log(`${issues.length} problem(s); ${sum('frames')} moments, ${sum('pairs')} box pairs, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await b.close(); srv.close(); process.exit(issues.length || bad ? 1 : 0);
});
