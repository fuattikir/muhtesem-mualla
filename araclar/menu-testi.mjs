// Kayıt, duraklatma ve giriş geçişini gerçek tarayıcıda sınar: node araclar/menu-testi.mjs [görüntü klasörü]
import { chromium, devices, webkit } from 'playwright';
import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';

const cikti = process.argv[2], v = await preview({ preview: { port: 4301 }, logLevel: 'error' }), U = v.resolvedUrls.local[0], O = "window.__oyun.scene.getScene('Oyun')", D = `${O}.d`;
let kotu = 0; const say = (ad, ok, ek = '') => { if (!ok) kotu++; console.log(ok ? 'GEÇTİ' : 'KALDI', ad, ek); };
const w = await webkit.launch(), c = await chromium.launch({ channel: 'chrome' }), hatalar = [];
const ac = async (t = w, boy = { width: 844, height: 390 }) => { const b = await t.newContext({ viewport: boy, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, userAgent: devices['iPhone 12'].userAgent }), s = await b.newPage(); s.on('pageerror', (e) => hatalar.push(e.message)); return s; };
const hazir = async (s) => { await s.goto(U); await perdeyiAc(s); };
const gorunur = (s, id) => s.evaluate((i) => { const e = document.getElementById(i); return !!e && !e.hidden && e.getClientRects().length > 0; }, id);
const oyunda = async (s) => { await s.waitForFunction(`window.__oyun.scene.isActive('Oyun') && document.getElementById('giris').hidden`, null, { timeout: 25000 }); if (await gorunur(s, 'arayazi')) { await s.waitForTimeout(650); await s.tap('#arayazi'); await s.waitForSelector('#arayazi', { state: 'hidden', timeout: 3000 }); } };
const olsun = (s, kosul, sn = 6) => s.waitForFunction(kosul, null, { timeout: sn * 1000, polling: 50 }).then(() => true, () => false);
const ACIK = "document.getElementById('duraklat').open";
const cek = (s, ad) => (cikti ? s.screenshot({ path: `${cikti}/${ad}.png` }) : null);
const kayit = (o) => `localStorage.setItem('mualla-kayit', ${JSON.stringify(JSON.stringify(o))})`;
const IL = { surum: 1, ilerleme: { bolum: 1, bayrak: 3, harfler: [true, true, false, false, false, false] }, biten: {}, acilis: true, muzik: 80, efekt: 80 };

await Promise.all([
  (async () => { // 0. Program ve sıradaki numara
    const s = await ac(), biten = { ...IL, ilerleme: { bolum: 1, bayrak: 0, harfler: [] }, biten: { 1: [true, true, true, true, true, false] } }; await s.addInitScript(`if(!sessionStorage.k){sessionStorage.k=1;${kayit(biten)}}`); await hazir(s);
    say('1. bölümü bitirmiş olan 2. bölümden sürer', (await s.textContent('#durum')).startsWith('2. bölüm') && (await s.textContent('#basla')) === 'Devam et');
    await s.tap('#programAc'); await s.waitForTimeout(400); say('programda 13 bilet, ikisi oynanır, gerisinin adı gizli', (await s.locator('#biletler li').count()) === 13 && (await s.locator('#biletler button').count()) === 2 && (await s.locator('.bilet.kapali').first().textContent()) === '3Yakında'); say('amacın neresinde olduğu yazar', (await s.textContent('#programDurum')) === "13 numaranın 1'i hazır");
    await s.tap('#biletler li:nth-child(2) button'); await s.waitForSelector('#arayazi:not([hidden])', { timeout: 8000 }); say('bölüm ara yazıyla açılır', (await s.textContent('#araAd')) === 'Bitmeyen Mendil'); const t0 = await s.evaluate(`${D}.t`); await s.waitForTimeout(500); say('yazı okunurken oyun bekler', (await s.evaluate(`${D}.t`)) === t0); await oyunda(s); say('2. bölüm başlar', (await s.evaluate(`${O}.no`)) === 2);
    await s.evaluate(`${D}.bayrak=6; Object.assign(${D}.m,{x:10502,y:500,vx:0,vy:0,yerde:true})`); await s.waitForSelector('#yazma:not([hidden])', { timeout: 6000 }); await s.waitForTimeout(1750); for (let i = 0; i < 7; i++) { await s.tap('#yazma'); await s.waitForTimeout(i ? 330 : 1000); } say('Mualla adını yazar', (await s.evaluate("parseFloat(document.getElementById('afisKagit').style.getPropertyValue('--ad'))")) > 85);
    await s.waitForTimeout(1900); await s.tap('#yazma'); await s.waitForSelector('#bitis:not([hidden])', { timeout: 12000 }); say('bölüm sonunda kendi afişi durur', (await s.getAttribute('#afis', 'src')).includes('afis2') && (await s.textContent('#bitisYazi')).includes("13 numaranın 2'si hazır")); await s.tap('#siradaki'); await s.waitForSelector('#arayazi:not([hidden])', { timeout: 6000 }); say('sıradaki düğmesi 3. bölümü açar', (await s.textContent('#araAd')) === 'Güvercinler'); await oyunda(s);
    await s.evaluate(`${D}.bayrak=7; Object.assign(${D}.m,{x:11881,y:330,vx:0,vy:0,yerde:true})`); await s.waitForSelector('#bitis:not([hidden])', { timeout: 22000 }); await s.tap('#siradaki'); await s.waitForSelector('#arayazi:not([hidden])', { timeout: 6000 }); say('3. bölümden 4. bölüme geçilir', (await s.textContent('#araAd')) === 'İskambil Kulesi'); await oyunda(s);
    await s.evaluate(`${D}.kule.evre='dusus'; ${D}.kule.t=1; Object.assign(${D}.m,{x:400,y:1100,vx:0,vy:300,yerde:false})`); await s.waitForSelector('#bitis:not([hidden])', { timeout: 22000 }); say('4. bölümün afişi durur', (await s.getAttribute('#afis', 'src')).includes('afis4')); await s.tap('#siradaki'); await s.waitForSelector('#arayazi:not([hidden])', { timeout: 6000 }); say('4. bölümden 5. bölüme geçilir', (await s.textContent('#araAd')) === 'Üç Bardak'); await oyunda(s);
    await s.evaluate(`(() => { const q = ${D}.bardak.oyunlar[1]; Object.assign(${D}.m, { x: 13040, y: 440, vx: 0, vy: 0, yerde: true }); q.hal = 'dogru'; q.t = 0; q.secilen = 1; })()`); await s.waitForSelector('#bitis:not([hidden])', { timeout: 24000 }); say('5. bölümün afişi durur', (await s.getAttribute('#afis', 'src')).includes('afis5')); await s.tap('#siradaki'); await s.waitForSelector('#arayazi:not([hidden])', { timeout: 6000 }); say('5. bölümden 6. bölüme geçilir', (await s.textContent('#araAd')) === 'Halkalar'); await oyunda(s);
    await s.evaluate(`Object.assign(${D}.m, { x: 16210, y: 400, vx: 0, vy: 0, yerde: true })`); await s.waitForSelector('#bitis:not([hidden])', { timeout: 24000 }); say('6. bölümün afişi durur', (await s.getAttribute('#afis', 'src')).includes('afis6')); await s.tap('#siradaki'); await s.waitForSelector('#arayazi:not([hidden])', { timeout: 6000 }); say('6. bölümden 7. bölüme geçilir', (await s.textContent('#araAd')) === 'Aynalı Dolap'); await oyunda(s);
    await s.evaluate(`Object.assign(${D}.m, { x: 17400, y: 440, vx: 0, vy: 0, yerde: true }); ${D}.e.durum = 'yok'`); await s.keyboard.down('KeyD'); await s.waitForSelector('#bitis:not([hidden])', { timeout: 24000 }); await s.keyboard.up('KeyD'); say('7. bölümün afişi durur, ekran düz döner', (await s.getAttribute('#afis', 'src')).includes('afis7') && !(await s.evaluate("document.getElementById('oyun').classList.contains('ters')"))); await s.tap('#siradaki'); await s.waitForTimeout(400); say('sıradaki yoksa program açılır, kumpanya yazar', (await gorunur(s, 'program')) && (await s.textContent('#programDurum')) === "13 numaranın 7'si hazır. Kumpanya: Mualla, Paşa, Karo Kızı"); await s.tap('#programGeri'); await s.waitForTimeout(200); say('programdan ana ekrana dönülür', await gorunur(s, 'giris'));
  })(),
  (async () => { // 1. Başlık ve gece tabelası üst üste binmez
    const s = await ac(); await s.goto(U); await s.waitForFunction("!document.getElementById('kapi').disabled"); say('kapalı perdeyle açılır, ipi çekmeden düğme görünmez', !(await s.locator('#basla').isVisible()) && (await s.textContent('#kapiYazi')) === 'İpi çek'); await hazir(s); say('ip çekilince başlık ve düğme gelir', (await s.locator('#basla').isVisible()) && !(await gorunur(s, 'kapi'))); say('ilk açılışta "Devam et" ve "Baştan başla" yok', (await s.textContent('#basla')) === 'Başla' && !(await gorunur(s, 'bastan'))); await cek(s, 'm-giris-ilk');
    await s.evaluate(() => { window.__cakisma = 0; window.__indi = false; const f = () => { const a = window.__oyun.scene.getScene('Acilis'), g = document.getElementById('giris'), ty = a.tabela?.y ?? -330; if (ty > -300) { window.__indi = true; if (!g.hidden) window.__cakisma++; } requestAnimationFrame(f); }; f(); });
    await s.tap('#basla'); await s.waitForTimeout(330); await cek(s, 'm-gidis'); await s.waitForFunction('window.__indi'); await s.waitForTimeout(650); await cek(s, 'm-tabela');
    say('başlık çekilmeden tabela inmez', (await s.evaluate('window.__cakisma')) === 0);
    await s.tap('#durdur'); await s.waitForTimeout(150); const y = await s.evaluate("window.__oyun.scene.getScene('Acilis').t"); await s.waitForTimeout(400);
    say('açılış da duraklatılır', (await s.evaluate("window.__oyun.scene.getScene('Acilis').t")) === y && !(await gorunur(s, 'sonLamba'))); await s.tap('#duraklatDevam'); await s.waitForTimeout(300); say('açılış sürer', (await s.evaluate("window.__oyun.scene.getScene('Acilis').t")) > y);
  })(),
  (async () => { // 2. Kaydet, kapat, aç, devam et
    const s = await ac(); await s.addInitScript("if(!localStorage.getItem('mualla-kayit')) localStorage.setItem('mualla-acilis','1')"); await hazir(s); await s.tap('#basla'); await s.waitForSelector('#gec:not([hidden])'); await s.tap('#gec'); await oyunda(s); await s.waitForTimeout(1900);
    await s.evaluate(`${D}.harfler[0]=true; Object.assign(${D}.m,{x:1738,y:500,vx:200,vy:0})`); await s.waitForTimeout(350); await cek(s, 'm-kaydedildi');
    say('lambaya basınca kaydedilir', (await s.evaluate("JSON.parse(localStorage.getItem('mualla-kayit')).ilerleme.bayrak")) === 1);
    await hazir(s); say('yeniden açınca "Devam et" çıkar', (await s.textContent('#basla')) === 'Devam et' && (await gorunur(s, 'bastan')), await s.textContent('#durum')); await cek(s, 'm-giris-devam');
    await s.tap('#basla'); await oyunda(s); await s.waitForTimeout(500); say('kaldığı lambadan ve harfle sürer', await s.evaluate(`Math.abs(${D}.m.x-1740)<4 && ${D}.harfler[0] && ${D}.bayrak===1`));
  })(),
  (async () => { // 3. Duraklatma penceresi
    const s = await ac(); await s.addInitScript(`if(!sessionStorage.k){sessionStorage.k=1;${kayit(IL)}}`); await hazir(s); await s.tap('#basla'); await oyunda(s); await s.waitForTimeout(700);
    await s.evaluate(`Object.assign(${D}.m,{x:4120})`); await s.tap('#durdur'); await s.waitForTimeout(250); await cek(s, 'm-durakla'); const t1 = await s.evaluate(`${D}.t`); await s.waitForTimeout(400); say('duraklatınca oyun durur', (await s.evaluate(`${D}.t`)) === t1);
    await s.evaluate(() => { const m = document.getElementById('muzik'); m.value = '25'; m.dispatchEvent(new Event('input', { bubbles: true })); }); say('müzik düzeyi kaydedilir', (await s.evaluate("JSON.parse(localStorage.getItem('mualla-kayit')).muzik")) === 25 && (await s.textContent('#muzikDeger')) === '%25');
    await s.tap('#sonLamba'); await s.waitForTimeout(250); say('son lambaya döner ve sürer', await s.evaluate(`Math.abs(${D}.m.x-4000)<4 && ${D}.t>${t1}`));
    await s.tap('#durdur'); await s.tap('#bolumBastan'); say('baştan başlamak önce sorar', (await s.textContent('#bolumBastan')) === 'İlerleme silinsin mi?' && (await s.evaluate("JSON.parse(localStorage.getItem('mualla-kayit')).ilerleme.bayrak")) === 3); await cek(s, 'm-emin');
    await s.tap('#bolumBastan'); await s.waitForTimeout(600); say('ikinci dokunuşta bölüm baştan başlar', await s.evaluate(`${D}.m.x<200 && ${D}.bayrak===0 && !${D}.harfler.some(Boolean)`));
    await s.waitForTimeout(1500); await s.tap('#durdur'); await s.tap('#anaEkran'); await s.waitForTimeout(900); say('ana ekrana döner', (await gorunur(s, 'basla')) && (await s.textContent('#basla')) === 'Başla' && !(await gorunur(s, 'durdur')));
    await s.tap('#ayarlar'); await s.waitForTimeout(250); await cek(s, 'm-ses'); say('ana ekranda yalnız ses ayarı açılır', !(await gorunur(s, 'anaEkran')) && (await gorunur(s, 'muzik'))); await s.tap('#duraklatDevam');
    await s.tap('#basla'); await s.waitForSelector('#gec:not([hidden])'); await s.tap('#gec'); await oyunda(s); say('ana ekrandan sonra oyun yeniden açılır', true);
  })(),
  (async () => { // 4. Telefon dönünce ve klavyede
    const s = await ac(c); await s.addInitScript(kayit(IL)); await hazir(s); await s.tap('#basla'); await oyunda(s); await s.waitForTimeout(500);
    await s.setViewportSize({ width: 390, height: 844 }); await olsun(s, "window.__oyun.registry.get('durakladi')"); await s.waitForTimeout(300); say('dik tutunca pencere uyarının üstüne çıkmaz', !(await s.evaluate("document.getElementById('duraklat').open")));
    await s.setViewportSize({ width: 844, height: 390 }); const acildi = await olsun(s, ACIK), t = await s.evaluate(`${D}.t`); await s.waitForTimeout(400); say('geri çevirince oyun kendiliğinden atılmaz, pencere bekler', acildi && (await s.evaluate(`${D}.t`)) === t, `${acildi}`);
    await s.keyboard.press('Escape'); say('Esc kapatır ve oyun sürer', await olsun(s, `!${ACIK} && ${D}.t > ${t}`));
    await s.keyboard.press('Escape'); say('Esc yeniden duraklatır', await olsun(s, ACIK)); await s.focus('#efekt'); await s.keyboard.press('ArrowLeft'); say('menüde ok tuşu kaydırıcıyı oynatır, Mualla\'yı değil', (await s.inputValue('#efekt')) === '75' && (await s.evaluate(`${D}.m.vx`)) === 0);
  })(),
  ...[[870, 300], [750, 262], [667, 375], [956, 440], [1180, 820]].map(async ([en, boy]) => { // 5. Sığma
    const s = await ac(w, { width: en, height: boy }); await s.addInitScript(kayit(IL)); await hazir(s); await s.waitForTimeout(200); const ic = () => s.evaluate(() => [...document.querySelectorAll('#giris .tus:not([hidden]), #giris h1 img, #durum')].every((e) => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; }));
    say(`${en}x${boy} giriş, dört düğmeyle sığar`, await ic()); if (en === 870) await cek(s, 'm-giris-dar'); await s.tap('#basla'); await oyunda(s); await s.waitForTimeout(300); await s.tap('#durdur'); await s.waitForTimeout(300); if (en === 870) await cek(s, 'm-durakla-dar');
    const g = await s.evaluate(() => { const d = document.getElementById('duraklat'), b = d.getBoundingClientRect(); return { t: b.top, b: b.bottom, tasma: d.scrollHeight - d.clientHeight, kucuk: [...d.querySelectorAll('button,input')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().height < 40).length }; }); say(`${en}x${boy} duraklatma penceresi sığar`, g.t >= 0 && g.b <= boy && g.tasma <= 1 && !g.kucuk, `taşma ${g.tasma}`);
  }),
]);
say('sayfa hatası yok', !hatalar.length, [...new Set(hatalar)].join(' | '));
await Promise.all([w.close(), c.close()]); await new Promise((r) => v.httpServer.close(r)); console.log(kotu ? `${kotu} sorun var` : 'hepsi geçti'); process.exit(kotu ? 1 : 0);
