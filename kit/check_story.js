// node check_story.js <work dir>: opens the built page and runs its solidity check (window.__chkAll)
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const root = process.argv[2], types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const pg = await b.newPage({ viewport: { width: 270, height: 480 } }); pg.setDefaultTimeout(0);
  pg.on('pageerror', (e) => console.log('page error:', e.message));
  await pg.goto('http://localhost:' + srv.address().port + '/index.html'); await pg.waitForFunction(() => window.__chkAll, null, { timeout: 120000 });
  const issues = await pg.evaluate(() => window.__chkAll());
  console.log(issues.length ? issues.join('\n') : 'solidity check: no problems found'); console.log(issues.length + ' problem(s)');
  await b.close(); srv.close(); process.exit(issues.length ? 1 : 0);
});
