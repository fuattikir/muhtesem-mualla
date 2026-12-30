// Dokunarak oynanan bitişler (11, 12, 13): zamansız dokunuş perdeyi oynatmaz, "Geç" her anda geçirir. node araclar/bitis-testi.mjs [görüntü klasörü] [webkit]
import fs from 'node:fs'; import { chromium, webkit } from 'playwright'; import { preview } from 'vite'; import { perdeyiAc } from './perde.mjs';
const [k, motor] = process.argv.slice(2), oku = (f, r) => +fs.readFileSync(new URL(`../src/sahne/${f}.ts`, import.meta.url), 'utf8').match(r)[1], AN = { 11: oku('kilic', /igneler: ([\d.]+)/) - 0.5, 12: oku('dip', /T: \[([\d.]+)/), 13: oku('sahne13', /sok: ([\d.]+)/) }; if (k) fs.mkdirSync(k, { recursive: true });
const v = await preview({ preview: { port: 4377, strictPort: false }, logLevel: 'error' }), t = motor === 'webkit' ? await webkit.launch() : await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--mute-audio'] }); let kotu = 0; const say = (ad, ok, ek = '') => { if (!ok) kotu++; console.log(ok ? 'GEÇTİ' : 'KALDI', ad, ok ? '' : ek); };
const bir = async (no, izledi) => {
  const s = await (await t.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(), ad = `${no}. bölüm, ${izledi ? 'izlemiş oyuncu' : 'ilk izleyiş'}:`; let hata = ''; s.on('pageerror', (e) => { hata ||= e.message; });
  await s.addInitScript(([n, b]) => localStorage.setItem('mualla-kayit', JSON.stringify({ surum: 1, ilerleme: { bolum: n, bayrak: 1, harfler: [] }, biten: b ? { [n]: [true] } : {} })), [no, izledi]); await s.goto(v.resolvedUrls.local[0]); await perdeyiAc(s); await s.tap('#basla'); await s.waitForFunction("window.__oyun?.scene.isActive('Oyun')", null, { timeout: 30000 }); await s.waitForTimeout(500);
  const hal = () => s.evaluate(() => { const o = window.__oyun.scene.getScene('Oyun'), S = o.kilicC ?? o.dipC ?? o.sonC; return { q: o.kapanis, kapaniyor: o.kapanis >= o.son.perde, bekler: !!S?.siradaki, sonuc: !document.getElementById('bitis').hidden, gec: !document.getElementById('gec').hidden }; }), kadar = async (f, sn) => { const b = Date.now(); let x; do { x = await hal(); if (f(x)) return x; await s.waitForTimeout(20); } while (Date.now() - b < sn * 1000); return x; };
  await s.evaluate(() => { const o = window.__oyun.scene.getScene('Oyun'); o.d.durum = 'bitti'; o.d.durumSuresi = 0; o.olay('bitti'); });
  await kadar((x) => x.q > 1, 5); await s.touchscreen.tap(422, 120); await kadar((x) => x.q > AN[no] - 0.45, 15); await s.touchscreen.tap(300, 150); let x = await kadar((y) => y.bekler, 4); await s.waitForTimeout(500); x = await hal();
  say(`${ad} zamansız dokunuş perdeyi oynatmaz, sıra oyuncuya gelir`, x.bekler && !x.kapaniyor, JSON.stringify(x)); say(`${ad} "Geç" ${izledi ? 'görünür' : 'görünmez'}`, x.gec === izledi); if (k) await s.screenshot({ path: `${k}/${no}-${izledi ? 'izledi' : 'ilk'}.jpg`, type: 'jpeg', quality: 82 });
  if (!izledi) { await s.touchscreen.tap(300, 150); const y = await kadar((z) => z.q > x.q + 0.05 || (no === 11 && z.q >= AN[11]), 3); say(`${ad} beklenen anda ekranın her yeri dokunuştur`, y.q >= x.q && !y.kapaniyor); }
  else {
    if (no === 12) await s.keyboard.press('Escape'); else await s.tap('#gec'); x = await kadar((y) => y.sonuc, 4); say(`${ad} ${no === 12 ? 'Esc' : '"Geç"'} perdeyi kapatır, bölüm sonu gelir`, x.sonuc && !x.gec, JSON.stringify(x)); if (k) await s.screenshot({ path: `${k}/${no}-gecti.jpg`, type: 'jpeg', quality: 82 });
  }
  say(`${ad} hata yok`, !hata, hata); await s.context().close();
};
await Promise.all([bir(13, true), bir(12, true)]); await Promise.all([bir(11, true), bir(13, false)]); await Promise.all([bir(12, false), bir(11, false)]);
await t.close(); console.log(kotu ? 'KALDI' : 'hepsi geçti'); process.exit(kotu ? 1 : 0);
