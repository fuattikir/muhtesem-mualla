// Bölümün istenen noktalarından ekran görüntüsü alır: BOLUM=2 node araclar/gor.mjs klasör x,y,yon ...
import { webkit } from 'playwright'; import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';
const [k, ...yerler] = process.argv.slice(2), v = await preview({ preview: { port: 4321, strictPort: false }, logLevel: 'error' }), t = await webkit.launch();
await Promise.all([0, 1].map(async (is) => {
  const s = await (await t.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); s.on('pageerror', (e) => console.log('HATA', e.message));
  await s.addInitScript(`localStorage.setItem('mualla-kayit', ${JSON.stringify(JSON.stringify({ surum: 1, ilerleme: { bolum: +(process.env.BOLUM ?? 1), bayrak: 1, harfler: [true, true, false], yapi: +(process.env.BOLUM ?? 1) === 13 ? 2 : 1 }, biten: {}, acilis: true, muzik: 80, efekt: 80 }))})`);
  await s.goto(v.resolvedUrls.local[0]); await perdeyiAc(s); await s.tap('#basla'); await s.waitForFunction("window.__oyun.scene.isActive('Oyun')"); await s.waitForTimeout(900);
  for (const [i, y] of yerler.entries()) { if (i % 2 !== is) continue; const [x, yy, yon = 1] = y.split(',').map(Number); await s.evaluate(([x, y, yon]) => { const d = window.__oyun.scene.getScene('Oyun').d; Object.assign(d.m, { x, y, vx: 0, vy: 0, yon }); d.e.bekle = x >= 8050 ? 0 : 99; }, [x, yy, yon]); await s.waitForTimeout(x >= 8050 ? 750 : 3000); await s.screenshot({ path: `${k}/g${i}.png` }); }
}));
await t.close(); process.exit(0);
