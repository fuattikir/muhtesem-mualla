// Bir bölümü oyunun içinde otomatik oyuncuyla baştan sona oynatır: node araclar/bolum-testi.mjs [webkit|chrome] [bölüm] [klasör]
import fs from 'node:fs'; import { chromium, webkit } from 'playwright'; import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';
const [motor = 'webkit', no = '2', k] = process.argv.slice(2), v = await preview({ preview: { port: motor === 'webkit' ? 4415 : 4416, strictPort: false }, logLevel: 'error' }), t = await (motor === 'webkit' ? webkit.launch() : chromium.launch({ channel: 'chrome' })); if (k) fs.mkdirSync(k, { recursive: true });
const s = await (await t.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage(); let hata = 0;
s.on('pageerror', (e) => { hata++; console.log(motor, 'HATA', e.message); }); s.on('console', (m) => { if (m.type() === 'error') { hata++; console.log(motor, m.text().slice(0, 200)); } }); s.on('requestfailed', (r) => console.log('gelmedi', r.url().slice(-40)));
await s.addInitScript((no) => localStorage.setItem('mualla-kayit', JSON.stringify({ surum: 1, ilerleme: { bolum: no, bayrak: 0, harfler: [true], yapi: +no === 13 ? 2 : 1 }, biten: { 1: [true, true, true, true, true, true] }, acilis: true, muzik: 80, efekt: 80 })), Number(no));
await s.goto(v.resolvedUrls.local[0] + '#bot'); await perdeyiAc(s); await s.tap('#basla'); await s.waitForFunction("window.__oyun.scene.isActive('Oyun')"); const b = Date.now();
await s.evaluate(() => { const o = window.__oyun.scene.getScene('Oyun'); window.__say = {}; const e = o.olay.bind(o); o.olay = (x) => { window.__say[x] = (window.__say[x] ?? 0) + 1; e(x); }; });
let i = 0; while (Date.now() - b < (Number(no) === 13 ? 175000 : 125000) && !(await s.evaluate("!document.getElementById('bitis').hidden"))) { await s.waitForTimeout(3000); if (k) await s.screenshot({ path: `${k}/${motor}${String(i++).padStart(2, '0')}.png` }); }
await s.waitForTimeout(700); if (k) await s.screenshot({ path: `${k}/${motor}-son.png` });
const r = await s.evaluate(() => { const o = window.__oyun.scene.getScene('Oyun'); return { bitti: !document.getElementById('bitis').hidden, yakalanma: o.d.yakalanma, harf: o.d.harfler.filter(Boolean).length, sn: Math.round(o.d.t), olay: window.__say, no: o.no }; });
const iyi = r.bitti && !hata && !r.yakalanma && r.harf === 6 && r.no === Number(no); console.log(iyi ? 'GEÇTİ' : 'KALDI', motor, JSON.stringify(r)); await t.close(); process.exit(iyi ? 0 : 1);
