// Saniyede 120 kare yenilenen telefonu taklit eder (Safari gibi 1 ms'ye yuvarlanmış saat, istenirse kaçan kareler).
// Koşarken Mualla'nın ekranda kare başına aldığı yolun ne kadar düzgün olduğunu ölçer: node araclar/hizli-ekran-testi.mjs
import { chromium } from 'playwright'; import { preview } from 'vite';
const v = await preview({ preview: { port: 4406 }, logLevel: 'error' }), t = await chromium.launch({ channel: 'chrome' }); let hata = 0;
await Promise.all([[0, false], [0.3, true]].map(async ([kacan, yariOlmali]) => {
  const s = await (await t.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage(); s.on('console', (m) => m.type() === 'error' && console.log(m.text())); s.on('pageerror', (e) => { hata++; console.log('HATA', e.message); });
  await s.addInitScript((kacan) => {
    // Sahte ekran: zaman, gerçek süreden bağımsız olarak kare kare ilerler.
    localStorage.setItem('mualla-kayit', JSON.stringify({ surum: 1, ilerleme: { bolum: 1, bayrak: 1, harfler: [true, false, false] }, biten: {}, acilis: true, muzik: 80, efekt: 80 }));
    let i = 0, sira = [], r = 11; const k = new MessageChannel(); let no = 0;
    window.requestAnimationFrame = (f) => { sira.push([++no, f]); return no; }; window.cancelAnimationFrame = (n) => { sira = sira.filter((q) => q[0] !== n); };
    setInterval(() => { for (let a = 0; a < 2; a++) { i++; const s2 = sira, o = window.__oyun, n = window.__cizilen; sira = []; if (o && n === undefined) { window.__cizilen = 0; o.events.on('poststep', () => window.__cizilen++); } for (const [, f] of s2) f(Math.floor((i * 1000) / 120)); r = (r * 16807) % 2147483647; if (window.__cizilen > n && r / 2147483647 < kacan) i++; /* ağır kare bir yenileme kaçırtır */ } }, 16);
  }, kacan);
  await s.goto(v.resolvedUrls.local[0]); await s.waitForFunction("!document.getElementById('basla').disabled", null, { polling: 100, timeout: 9000 }); await s.tap('#basla'); await s.waitForFunction("window.__oyun.scene.isActive('Oyun')", null, { polling: 100, timeout: 9000 }); await s.waitForTimeout(5000);
  await s.evaluate(() => { document.getElementById('hizAc').click(); }); await s.keyboard.down('ArrowRight');
  const r = await s.evaluate(() => new Promise((ok) => { const o = window.__oyun.scene.getScene('Oyun'), a = []; Object.assign(o.d.m, { x: 100, y: 500, vx: 0, vy: 0 }); let once = 0, n = 0; const e = window.__oyun.events, bak = () => { const x = o.d.m.x; if (++n > 25 && o.d.m.yerde && x > once + 0.01) a.push(+(x - once).toFixed(2)); once = x; if (n > 420) { e.off('poststep', bak); ok(a); } }; e.on('poststep', bak); }));
  await s.keyboard.up('ArrowRight'); await s.waitForTimeout(1500); const yazi = await s.textContent('#hiz'), say = {}; for (const y of r) say[y] = (say[y] ?? 0) + 1;
  const yari = yazi.includes('yarı hız'), enCok = Math.max(...Object.values(say)) / r.length, iyi = yari === yariOlmali && enCok > 0.95; if (!iyi) hata++;
  console.log(iyi ? 'GEÇTİ' : 'KALDI', `kaçan kare %${kacan * 100}: ${yazi}; kare başına yol ${JSON.stringify(say)}`);
}));
await t.close(); process.exit(hata ? 1 : 0);
