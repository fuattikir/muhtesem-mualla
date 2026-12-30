// Oyunu durdurup kare kare ilerletir; anlık olaylar ağır çekimde görülür.
// BOLUM=8 node araclar/adim.mjs klasör betik.js  (betik: async ({ d, sahne, ilerlet, cek }) => {...}; ilerlet(sn, girdi), cek(ad))
import fs from 'node:fs'; import { chromium } from 'playwright'; import { preview } from 'vite'; import { perdeyiAc } from './perde.mjs';
const [k, betik] = process.argv.slice(2); fs.mkdirSync(k, { recursive: true });
const v = await preview({ build: { outDir: process.env.DIST ?? 'dist' }, preview: { port: 4340, strictPort: false }, logLevel: 'error' }), t = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--mute-audio'] });
const s = await (await t.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: +(process.env.KAT ?? 1.5), isMobile: true, hasTouch: true })).newPage(); s.on('pageerror', (e) => console.log('HATA', e.message)); s.on('console', (m) => m.type() === 'error' && console.log('KONSOL', m.text().slice(0, 200)));
await s.exposeFunction('__cek', (ad) => s.screenshot({ path: `${k}/${ad}.jpg`, quality: 82, type: 'jpeg' })); await s.exposeFunction('__yaz', (...a) => console.log(...a));
await s.addInitScript(`localStorage.setItem('mualla-kayit', ${JSON.stringify(JSON.stringify({ surum: 1, ilerleme: { bolum: +(process.env.BOLUM ?? 1), bayrak: +(process.env.BAYRAK ?? 1), harfler: [true, true, true], yapi: +(process.env.BOLUM ?? 1) === 13 ? 2 : 1 }, biten: {}, acilis: true, muzik: 80, efekt: 80 }))})`);
await s.goto(v.resolvedUrls.local[0] + (process.env.HASH ?? '')); await perdeyiAc(s); await s.tap('#basla'); await s.waitForFunction("window.__oyun.scene.isActive('Oyun')"); await s.waitForTimeout(1200);
await s.evaluate(`(async () => {
  const oyun = window.__oyun, sahne = oyun.scene.getScene('Oyun'), d = sahne.d, eski = d.adim.bind(d); let girdi = null, zaman = performance.now(); d.adim = (g) => eski(girdi ? { ...g, ...girdi } : g); oyun.loop.sleep();
  const kare = () => new Promise((r) => requestAnimationFrame(r)), ilerlet = async (sn, g = {}) => { for (let i = 0; i < Math.round(sn * 60); i++) { girdi = typeof g === 'function' ? g(d) : g; if (typeof g !== 'function' && girdi.sapka && i) girdi = { ...girdi, sapka: false }; zaman += 1000 / 60; oyun.step(zaman, 1000 / 60); if (i % 6 === 5) await kare(); } await kare(); };
  const cek = async (ad) => { zaman += 1; oyun.step(zaman, 0.01); await kare(); await window.__cek(ad); };
  await (${fs.readFileSync(betik, 'utf8').replace(/;\s*$/, '')})({ d, sahne, ilerlet, cek, yaz: window.__yaz });
})()`);
await t.close(); process.exit(0);
