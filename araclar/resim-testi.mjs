// Resimlerin bölüm bölüm yüklendiğini, eskilerin bırakıldığını ve bağlantı sorunlarını sınar: node araclar/resim-testi.mjs [webkit|chrome] [görüntü klasörü]
import { chromium, webkit } from 'playwright'; import { preview } from 'vite'; import { perdeyiAc, biletAc } from './perde.mjs';
const [motor = 'webkit', cikti] = process.argv.slice(2), v = await preview({ preview: { port: motor === 'webkit' ? 4571 : 4572, strictPort: false }, logLevel: 'error' }), U = v.resolvedUrls.local[0], t = await (motor === 'webkit' ? webkit.launch() : chromium.launch({ channel: 'chrome' }));
let kotu = 0; const say = (ad, ok, ek = '') => { if (!ok) kotu++; console.log(ok ? 'GEÇTİ' : 'KALDI', ad, ek); }, hatalar = [];
const kayit = (no) => JSON.stringify({ surum: 1, ilerleme: { bolum: no, bayrak: 1, harfler: [true], yapi: no === 13 ? 2 : 1 }, biten: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, [true]])), acilis: true, muzik: 0, efekt: 0 });
const ac = async (no) => { const b = await t.newContext({ serviceWorkers: 'block', viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }), s = await b.newPage(); s.on('pageerror', (e) => hatalar.push(e.message)); await s.addInitScript((k) => { if (!sessionStorage.k) { sessionStorage.k = 1; localStorage.setItem('mualla-kayit', k); } }, kayit(no)); return s; };
/** Ekran kartındaki resimler ve tuttukları yer. */
const kart = (s) => s.evaluate(() => { const L = Object.values(window.__oyun.textures.list).filter((d) => !d.key.startsWith('__') && !/^(kukla|el[A-Z])/.test(d.key)); return { ad: L.map((d) => d.key), mb: Math.round(L.reduce((n, d) => n + d.source.reduce((a, q) => a + q.width * q.height * 4, 0), 0) / 1048576) }; });
const oyunda = (s, no) => s.waitForFunction((no) => { const o = window.__oyun.scene.getScene('Oyun'); return window.__oyun.scene.isActive('Oyun') && o.no === no && document.getElementById('hazirlik').hidden; }, no, { timeout: 20000, polling: 50 });
const programdan = async (s, no) => { await s.tap('#programAc'); await s.waitForSelector('#program:not([hidden])'); await biletAc(s, no); };
/** Ara yazı açıksa dokunup geçer. */
const yaziyiGec = async (s) => { if (await s.evaluate("document.getElementById('arayazi').hidden")) return; await s.waitForTimeout(600); await s.tap('#arayazi').catch(() => {}); await s.waitForSelector('#arayazi', { state: 'hidden', timeout: 6000 }); };
const anaEkran = async (s) => { await s.evaluate("document.getElementById('anaEkran').click()"); await s.waitForSelector('#giris:not([hidden]):not(.gidiyor)'); await s.waitForTimeout(900); };

await Promise.all([
  ...[[8, 10, 1, 4, 5], [10, 6, 7, 9, 2, 3]].map(async ([ilk, ...tur]) => { // 1. Yalnız oynanan bölümün resimleri durur
    const s = await ac(ilk); await s.goto(U); await perdeyiAc(s); const k = await kart(s); say('açılışta yalnız kalınan bölüm yüklenir', k.ad.includes(ilk === 8 ? 'tren' : 'vapur') && !k.ad.includes(ilk === 8 ? 'vapur' : 'tren') && !k.ad.includes('kule'), `${k.mb} MB`);
    await s.tap('#basla'); await oyunda(s, ilk); say('kalınan bölüm bekletmeden açılır', true); const boy = [`${ilk}: ${k.mb}`];
    let bos = true; for (const no of tur) { await yaziyiGec(s); await s.evaluate(() => { window.__eski = ['vapur', 'kule', 'bardak', 'halka', 'ayna', 'tren', 'kutu', 'kilic', 'ortu1', 'cati1', 'dalga1'].filter((a) => window.__oyun.textures.exists(a)).map((a) => [a, window.__oyun.textures.get(a).source[0].image]); }); await anaEkran(s); await programdan(s, no); const t0 = Date.now(); await oyunda(s, no); bos &&= await s.evaluate(() => window.__eski.length > 0 && window.__eski.every(([a, r]) => window.__oyun.textures.exists(a) || !r.getAttribute('src'))); const y = await kart(s), f = ['vapur', 'kule', 'bardak', 'halka', 'ayna', 'tren', 'kutu'].filter((a) => y.ad.includes(a)); boy.push(`${no}: ${y.mb} (${((Date.now() - t0) / 1000).toFixed(1)} sn)`); if (f.length > 1 || (no > 3) !== (f.length === 1)) say(`${no}. bölümde fazladan atlas`, false, f.join(' ')); }
    say('eski bölümün resmi bellekten de boşaltılır', bos); say('bölüm değişince eskisi silinir', true, `MB → ${boy.join(', ')}`);
  }),
  (async () => { // 2. Yavaş internet: bekleme yazısı çıkar; yüklenirken ana ekrana dönülürse sonradan bölüm açılmaz
    const s = await ac(1); let ms = 0; await s.route(/resim\/.*/, async (r) => { if (ms) await new Promise((y) => setTimeout(y, ms)); await r.continue().catch(() => {}); }); await s.goto(U); await perdeyiAc(s); ms = 3500;
    await programdan(s, 9); await s.waitForFunction("/kuruluyor/.test(document.getElementById('hazirlikYazi').textContent)", null, { timeout: 8000 }); say('yavaş internette bekleme yazısı çıkar', true, await s.textContent('#hazirlikYazi')); if (cikti) await s.screenshot({ path: `${cikti}/yavas.png` });
    await anaEkran(s); await s.waitForTimeout(4500); say('yüklenirken ana ekrana dönen orada kalır', !(await s.evaluate("window.__oyun.scene.isActive('Oyun')")) && (await s.evaluate("document.getElementById('hazirlik').hidden && !document.getElementById('giris').hidden")));
    ms = 0; await programdan(s, 3); await oyunda(s, 3); say('ardından başka bölüm açılır', true, `${(await kart(s)).mb} MB`);
  })(),
  (async () => { // 3. Bağlantı kopar
    const s = await ac(1); let kopuk = false; await s.route(/resim\/.*/, (r) => (kopuk ? r.abort() : r.continue())); await s.goto(U); await perdeyiAc(s); kopuk = true;
    await programdan(s, 6); await s.waitForSelector('#hazirlikDene:not([hidden])', { timeout: 15000 }); say('bağlantı kopunca yeniden deneme düğmesi çıkar', true, await s.textContent('#hazirlikYazi')); if (cikti) await s.screenshot({ path: `${cikti}/kopuk.png` });
    kopuk = false; await s.tap('#hazirlikDene'); await oyunda(s, 6); say('yeniden deneyince bölüm açılır', true);
  })(),
  (async () => { // 4. Sıradaki bölüm oynarken arkada iner, geçiş internet istemez
    const s = await ac(4); const inen = []; s.on('requestfinished', (r) => inen.push(r.url())); let kopuk = false; await s.route(/resim\/(?!afis).*/, (r) => (kopuk ? r.abort() : r.continue())); await s.goto(U); await perdeyiAc(s); await s.tap('#basla'); await oyunda(s, 4);
    for (let i = 0; i < 60 && !inen.some((u) => u.includes('raf5')); i++) await s.waitForTimeout(250); await s.waitForTimeout(1200); say('sıradaki bölüm arkada iner', inen.some((u) => u.includes('bardak.webp')) && !(await kart(s)).ad.includes('bardak')); kopuk = true;
    const t0 = Date.now(); await s.evaluate("window.__oyun.events.emit('siradaki')"); await oyunda(s, 5); say('internet kopsa da sıradaki bölüme geçilir', true, `${((Date.now() - t0) / 1000).toFixed(1)} sn`);
  })(),
]).catch((e) => say('deneme yarıda kaldı', false, e.message.slice(0, 300)));
say('sayfa hatası yok', !hatalar.length, [...new Set(hatalar)].join(' | ')); await t.close(); console.log(kotu ? `${kotu} sorun var` : 'hepsi geçti'); process.exit(kotu ? 1 : 0);
