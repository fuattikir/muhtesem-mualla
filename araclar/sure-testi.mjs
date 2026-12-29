// Oyunun kare başına harcadığı süreyi ölçer (bilgisayarın yoğunluğundan kare hızı kadar etkilenmez): node araclar/sure-testi.mjs
import { chromium, webkit } from 'playwright'; import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';
const v = await preview({ preview: { port: 4402 }, logLevel: 'error' });
for (const [ad, tip] of [['webkit', webkit], ['chrome', chromium]]) {
  const t = await tip.launch(tip === chromium ? { channel: 'chrome' } : {}), s = await (await t.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true })).newPage();
  await s.addInitScript((no) => localStorage.setItem('mualla-kayit', JSON.stringify({ surum: 1, ilerleme: { bolum: no, bayrak: 0, harfler: [true], yapi: no === 13 ? 2 : 1 }, biten: {}, acilis: true, muzik: 80, efekt: 80 })), +(process.env.BOLUM ?? 1)); await s.goto(v.resolvedUrls.local[0] + '#bot'); await perdeyiAc(s); await s.tap('#basla'); await s.waitForFunction("window.__oyun.scene.isActive('Oyun')"); await s.waitForTimeout(1500);
  const r = await s.evaluate(() => new Promise((ok) => { const g = window.__oyun, a = [], e = g.step.bind(g), b = performance.now(); g.loop.callback = (...x) => { const t0 = performance.now(); e(...x); a.push(performance.now() - t0); if (performance.now() - b > 10000) { g.loop.callback = e; a.sort((x, y) => x - y); ok(`ortanca ${a[a.length >> 1].toFixed(1)} ms, en yavaş %5 ${a[Math.floor(a.length * 0.95)].toFixed(1)} ms, en kötü ${a.at(-1).toFixed(0)} ms`); } }; }));
  console.log(ad, r); await t.close();
}
process.exit(0);
