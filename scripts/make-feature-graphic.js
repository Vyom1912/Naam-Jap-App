// Renders the 1024x500 Play Store feature graphic from assets/logo.png with Chrome.
// Usage: npm i -D puppeteer-core && node scripts/make-feature-graphic.js store/feature-graphic.png
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const out = process.argv[2] || 'store/feature-graphic.png';
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', 'assets', 'logo.png')).toString('base64');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:1024px;height:500px;overflow:hidden}
  body{background:radial-gradient(circle at 30% 50%,#FFB24D 0%,#EE7A1E 45%,#9E3A0C 100%);
       font-family:'Segoe UI','Nirmala UI',sans-serif;display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box}
  img{width:300px;height:300px;filter:drop-shadow(0 12px 30px rgba(80,20,0,.45))}
  h1{margin:0;color:#FFF6E6;font-size:72px;font-weight:700;letter-spacing:1px;text-shadow:0 4px 18px rgba(80,20,0,.35)}
  p{margin:14px 0 0;color:#FFE9CF;font-size:30px;line-height:1.35}
  .dev{margin-top:26px;color:#FFF6E6;font-family:'Nirmala UI',sans-serif;font-size:30px;opacity:.9}
</style></head><body>
  <img src="${logo}">
  <div><h1>Naam Jap</h1><p>Tap anywhere to count your jaap.<br>Malas, goals and streaks — offline.</p>
  <div class="dev">हरे कृष्ण · ॐ नमः शिवाय · राधे राधे</div></div>
</body></html>`;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out });
  await browser.close();
  console.log('wrote', out);
})();
