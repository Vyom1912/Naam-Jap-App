// Renders the Naam Jap logo set to PNG with Chrome. Usage: node logo.js <assetsDir> <previewDir>
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const [assets, preview] = process.argv.slice(2);

const SAFFRON = `
  <radialGradient id="bg" cx="50%" cy="38%" r="70%">
    <stop offset="0%" stop-color="#FFB24D"/>
    <stop offset="55%" stop-color="#EE7A1E"/>
    <stop offset="100%" stop-color="#B5420E"/>
  </radialGradient>
  <radialGradient id="bead" cx="38%" cy="32%" r="70%">
    <stop offset="0%" stop-color="#FFFDF7"/>
    <stop offset="60%" stop-color="#FBE6C2"/>
    <stop offset="100%" stop-color="#D9AE6E"/>
  </radialGradient>
  <radialGradient id="meru" cx="38%" cy="32%" r="70%">
    <stop offset="0%" stop-color="#FFF6E0"/>
    <stop offset="55%" stop-color="#F2C46B"/>
    <stop offset="100%" stop-color="#B8801F"/>
  </radialGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#FFE2B0" stop-opacity="0.55"/>
    <stop offset="100%" stop-color="#FFE2B0" stop-opacity="0"/>
  </radialGradient>`;

/**
 * The mark: a ring of beads with a guru (meru) bead and tassel at the bottom, ॐ in the centre.
 * Drawn in a 1024 box around (512,512). `scale` shrinks it for adaptive-icon safe zones.
 * mono = flat white silhouette (Android themed icon / notification).
 */
function mark({ scale = 1, mono = false, glow = true, om = true, beads = true }) {
  const R = 300;
  const n = 32;
  const fillBead = mono ? '#FFFFFF' : 'url(#bead)';
  const fillMeru = mono ? '#FFFFFF' : 'url(#meru)';
  const thread = mono ? '#FFFFFF' : '#FBE6C2';
  let out = '';
  if (beads) {
    // Thread
    out += `<circle cx="512" cy="512" r="${R}" fill="none" stroke="${thread}" stroke-width="5" opacity="${mono ? 1 : 0.55}"/>`;
    // Beads (skip the ones near the bottom where the meru sits)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 2; // start at bottom
      if (i === 0 || i === 1 || i === n - 1) continue;
      const x = 512 + R * Math.cos(a);
      const y = 512 + R * Math.sin(a);
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="25" fill="${fillBead}"/>`;
    }
    // Meru bead + tassel
    const my = 512 + R;
    out += `<circle cx="512" cy="${my}" r="40" fill="${fillMeru}"/>`;
    out += `<path d="M512 ${my + 34} L488 ${my + 118} Q512 ${my + 128} 536 ${my + 118} Z" fill="${fillMeru}"/>`;
    out += `<rect x="496" y="${my + 34}" width="32" height="14" rx="5" fill="${fillMeru}"/>`;
  }
  if (glow && !mono) out += `<circle cx="512" cy="500" r="230" fill="url(#glow)"/>`;
  if (om) {
    out += `<text x="512" y="512" text-anchor="middle" dominant-baseline="central"
      font-family="Nirmala UI, Mangal, Noto Sans Devanagari, sans-serif" font-size="330" font-weight="700"
      fill="${mono ? '#FFFFFF' : '#FFF6E6'}" ${mono ? '' : 'filter="url(#shadow)"'}>ॐ</text>`;
  }
  const s = scale;
  return `<g transform="translate(${512 - 512 * s} ${512 - 512 * s - (beads ? 40 * s : 0)}) scale(${s})">${out}</g>`;
}

const SHADOW = `<filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
  <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#7A2A05" flood-opacity="0.45"/></filter>`;

function svg(size, body, { bg = false, circle = false } = {}) {
  const background = bg
    ? circle
      ? `<circle cx="512" cy="512" r="512" fill="url(#bg)"/>`
      : `<rect width="1024" height="1024" fill="url(#bg)"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
    <defs>${SAFFRON}${SHADOW}</defs>${background}${body}</svg>`;
}

const files = [
  // iOS + default icon: full-bleed square (stores round the corners themselves).
  { file: 'icon.png', size: 1024, svg: svg(1024, mark({ scale: 0.92 }), { bg: true }) },
  // Android adaptive icon layers. Masks can crop to the inner ~66%, so the mark is smaller.
  { file: 'android-icon-background.png', size: 1024, svg: svg(1024, '', { bg: true }) },
  { file: 'android-icon-foreground.png', size: 1024, svg: svg(1024, mark({ scale: 0.6 })) },
  // Android 13+ themed icon: white silhouette, system tints it.
  { file: 'android-icon-monochrome.png', size: 1024, svg: svg(1024, mark({ scale: 0.6, mono: true })) },
  // Splash + in-app logo: round badge with transparent corners.
  { file: 'splash-icon.png', size: 1024, svg: svg(1024, mark({ scale: 0.9 }), { bg: true, circle: true }) },
  { file: 'logo.png', size: 512, svg: svg(512, mark({ scale: 0.9 }), { bg: true, circle: true }) },
  // Status-bar notification icon: must be white on transparent; ॐ alone reads best at 24dp.
  { file: 'notification-icon.png', size: 96, svg: svg(96, mark({ scale: 1.25, mono: true, beads: false })) },
  { file: 'favicon.png', size: 48, svg: svg(48, mark({ scale: 0.95, glow: false }), { bg: true, circle: true }) },
];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
  });
  const page = await browser.newPage();
  for (const f of files) {
    await page.setViewport({ width: f.size, height: f.size, deviceScaleFactor: 1 });
    await page.setContent(
      `<html><body style="margin:0;background:transparent">${f.svg}</body></html>`,
      { waitUntil: 'load' },
    );
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(assets, f.file);
    await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: f.size, height: f.size } });
    console.log('wrote', f.file, fs.statSync(out).size, 'bytes');
  }

  // Preview sheet: how the icons look in common launcher masks, on light and dark.
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(assets, f)).toString('base64');
  const adaptive = (mask) =>
    `<div style="width:160px;height:160px;border-radius:${mask};overflow:hidden;position:relative">
      <img src="${img('android-icon-background.png')}" style="position:absolute;inset:-26px;width:212px"/>
      <img src="${img('android-icon-foreground.png')}" style="position:absolute;inset:-26px;width:212px"/></div>`;
  const themed = `<div style="width:160px;height:160px;border-radius:50%;overflow:hidden;background:#DCE4F5;position:relative">
      <img src="${img('android-icon-monochrome.png')}" style="position:absolute;inset:-26px;width:212px;filter:brightness(0) saturate(100%) invert(22%) sepia(30%) saturate(900%) hue-rotate(190deg)"/></div>`;
  const html = `<html><body style="margin:0;font-family:sans-serif;background:#222;color:#ddd">
    <div style="display:flex;gap:28px;padding:28px;align-items:center;flex-wrap:wrap">
      <div><img src="${img('icon.png')}" style="width:160px;border-radius:36px"/><div>iOS</div></div>
      <div>${adaptive('50%')}<div>Android circle</div></div>
      <div>${adaptive('36px')}<div>Android squircle</div></div>
      <div>${themed}<div>Android 13 themed</div></div>
      <div style="background:#000;padding:20px"><img src="${img('splash-icon.png')}" style="width:120px"/><div>splash</div></div>
      <div style="background:#333;padding:20px"><img src="${img('notification-icon.png')}" style="width:48px"/><div>notif</div></div>
      <div><img src="${img('favicon.png')}" style="width:48px"/><div>favicon</div></div>
    </div></body></html>`;
  await page.setViewport({ width: 1240, height: 300, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(preview, 'icons-preview.png') });
  console.log('preview written');
  await browser.close();
})().catch((e) => {
  console.error('FAILED', e.message);
  process.exit(1);
});
