// Derlenmiş oyunu iPhone 12 yatay ölçüsünde açar: node araclar/dene.mjs [webkit|chrome] [bot|el] [çıktı klasörü]
import fs from 'node:fs';
import path from 'node:path';
import { chromium, webkit } from 'playwright';
import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';

// kip: acilis = yalnız açılış sahnesi, bot = açılışı geçip bölümü otomatik oynar
const [motor = 'webkit', kip = 'bot', cikti = '.gecici'] = process.argv.slice(2);
fs.mkdirSync(cikti, { recursive: true });
const sunucu = await preview({ preview: { port: 4181, strictPort: false }, logLevel: 'error' });
const adres = sunucu.resolvedUrls.local[0];
const tarayici = await (motor === 'webkit' ? webkit.launch() : chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] }));
const baglam = await tarayici.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'tr-TR' });
const s = await baglam.newPage(), hatalar = [];
s.on('pageerror', (e) => hatalar.push(e.message)); s.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
s.on('response', (r) => { if (r.status() >= 400) hatalar.push(`${r.status()} ${r.url()}`); });
const cek = (ad) => s.screenshot({ path: path.join(cikti, `${motor}-${ad}.png`) });
const oku = (kod) => s.evaluate(kod);
const bekle = (kosul, sn = 20) => s.waitForFunction(kosul, null, { timeout: sn * 1000, polling: 30 });
const D = "window.__oyun.scene.getScene('Oyun').d";
try {
  if (kip === 'bot') await s.addInitScript("localStorage.setItem('mualla-acilis', '1')");
  await s.goto(adres + (kip === 'bot' ? '#bot' : ''));
  await perdeyiAc(s); await s.waitForTimeout(300); await cek('00-giris');
  await s.tap('#basla');
  if (kip === 'acilis') {
  await s.waitForTimeout(3300); await cek('01-gece1');
  await bekle("document.querySelector('[data-dugme=sapka]').classList.contains('vurgu')", 25); await s.waitForTimeout(500); await cek('02-gece3');
  await s.tap('[data-dugme=sapka]', { force: true }); await s.waitForTimeout(520); await cek('03-kacis');
  } else { await s.waitForTimeout(700); await s.tap('#gec'); }
  await bekle("window.__oyun.scene.isActive('Oyun')"); await s.waitForTimeout(450); await cek('04-basla');
  if (kip === 'bot') {
    const durak = [[600, 'sandik'], [2100, 'yarik'], [2950, 'yukari'], [4300, 'havuz1'], [4400, 'kandir'], [5250, 'havuz3'], [6050, 'mola'], [6900, 'sinav'], [7600, 'makara'], [8700, 'kacis'], [9300, 'son']];
    for (const [i, [x, ad]] of durak.entries()) { await bekle(`${D}.m.x >= ${x}`, 30); if (ad === 'kandir') { await bekle(`${D}.e.durum === 'yoklar'`); await s.waitForTimeout(300); } await cek(`${10 + i}-${ad}`); }
    await bekle(`${D}.durum === 'bitti'`, 20); await s.waitForTimeout(900); await cek('30-bitti'); await bekle("!document.getElementById('bitis').hidden"); await s.waitForTimeout(700); await cek('31-afis');
  }
  console.log(motor, 'fps', await oku('window.__oyun.loop.actualFps.toFixed(0)'), 'yakalanma', await oku(`${D}.yakalanma`), 'harf', await oku(`${D}.harfler.filter(Boolean).length`));
} catch (e) { console.log(motor, 'DURDU:', e.message.split('\n')[0]); await cek('99-durdu').catch(() => {}); }
console.log(motor, 'hata sayısı', hatalar.length, [...new Set(hatalar)].slice(0, 6).join(' | '));
await tarayici.close(); await new Promise((r) => sunucu.httpServer.close(r)); process.exit(0);
