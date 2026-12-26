// Oyunun gerçekten ses çıkardığını ölçer: node araclar/ses-testi.mjs [webkit|chrome]
import { chromium, webkit } from 'playwright';
import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';
const motor = process.argv[2] ?? 'webkit', sunucu = await preview({ preview: { port: 4211 }, logLevel: 'error' });
const t = await (motor === 'webkit' ? webkit.launch() : chromium.launch({ channel: 'chrome' }));
const s = await (await t.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage();
s.on('pageerror', (e) => console.log('HATA', e.message)); s.on('console', (m) => m.type() === 'error' && console.log('KONSOL', m.text()));
await s.addInitScript(() => {
  localStorage.setItem('mualla-acilis', '1');
  const eski = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (h, ...r) { if (h === this.context.destination && !window.__olc) { const a = this.context.createAnalyser(); a.fftSize = 32768; eski.call(this, a); window.__olc = a; window.__ctx = this.context; } return eski.call(this, h, ...r); };
});
const duzey = () => s.evaluate(() => { const a = window.__olc; if (!a) return 'ölçer yok'; const v = new Float32Array(a.fftSize); a.getFloatTimeDomainData(v); return `${window.__ctx.state} ${(20 * Math.log10(Math.sqrt(v.reduce((x, y) => x + y * y, 0) / v.length) || 1e-9)).toFixed(1)} dB`; });
await s.goto(sunucu.resolvedUrls.local[0]); await perdeyiAc(s); await s.waitForTimeout(900); console.log(motor, 'giriş müziği:', await duzey(), await s.evaluate("!document.getElementById('basla').closest('[hidden]') && 'ana ekranda'")); await s.tap('#basla'); await s.waitForTimeout(2500);
console.log(motor, 'açılış müziği:', await duzey()); await s.tap('#gec'); await s.waitForTimeout(3500); console.log(motor, 'bölüm müziği:', await duzey());
await s.tap('#durdur'); await s.evaluate(() => { for (const i of ['muzik', 'efekt']) { const g = document.getElementById(i); g.value = '0'; g.dispatchEvent(new Event('input', { bubbles: true })); } }); await s.tap('#duraklatDevam'); await s.waitForTimeout(1500); console.log(motor, 'ses kapalı:', await duzey());
await t.close(); await new Promise((r) => sunucu.httpServer.close(r)); process.exit(0);
