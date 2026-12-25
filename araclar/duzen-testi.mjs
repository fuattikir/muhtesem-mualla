// Giriş, rehber ve bitiş ekranlarının her boyutta sığdığını sınar: node araclar/duzen-testi.mjs [ekran görüntüsü klasörü]
import { chromium, devices, webkit } from 'playwright';
import { preview } from 'vite';

const cikti = process.argv[2], v = await preview({ preview: { port: 4251 }, logLevel: 'error' }), U = v.resolvedUrls.local[0];
const boylar = [[870, 300], [844, 390], [750, 262], [667, 300], [956, 440], [1180, 820], [1920, 1080]];
let kotu = 0; const say = (ad, ok, ek = '') => { if (!ok) kotu++; console.log(ok ? 'GEÇTİ' : 'KALDI', ad, ek); };
const [w, c] = await Promise.all([webkit.launch(), chromium.launch({ channel: 'chrome' })]);
await Promise.all([...boylar.map(async ([en, boy]) => {
  const s = await (await w.newContext({ viewport: { width: en, height: boy }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, userAgent: devices['iPhone 12'].userAgent })).newPage();
  await s.goto(U); await s.waitForFunction("!document.getElementById('basla').disabled"); await s.waitForTimeout(250);
  const k = await s.evaluate(() => { const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; }; return { kapak: r('.kapak'), baslik: r('#giris h1 img'), basla: r('#basla'), tam: r('#tamekran') }; });
  const ic = (b) => b.l >= 0 && b.t >= 0 && b.r <= en && b.b <= boy;
  say(`${en}x${boy} giriş sığar, üst üste binmez`, ic(k.baslik) && ic(k.basla) && ic(k.tam) && k.kapak.t >= -1 && k.kapak.r <= k.baslik.l + 2 && k.baslik.b <= k.basla.t, `kulak ${k.kapak.t.toFixed(0)}, ara ${(k.baslik.l - k.kapak.r).toFixed(0)}`);
  if (cikti) await s.screenshot({ path: `${cikti}/giris-${en}.png` });
  await s.tap('#tamekran'); await s.waitForTimeout(150); const g = await s.evaluate(() => { const d = document.getElementById('rehber'), b = d.getBoundingClientRect(); return { acik: d.open, t: b.top, b: b.bottom, tasma: d.scrollHeight - d.clientHeight }; });
  say(`${en}x${boy} iPhone rehberi açılır ve sığar`, g.acik && g.t >= 0 && g.b <= boy && g.tasma <= 1, `taşma ${g.tasma}`); if (cikti && en === 870) await s.screenshot({ path: `${cikti}/rehber.png` });
  await s.tap('#rehber button'); say(`${en}x${boy} rehber kapanır`, !(await s.evaluate("document.getElementById('rehber').open")));
  await s.evaluate(() => { document.getElementById('giris').hidden = true; document.getElementById('bitis').hidden = false; }); await s.waitForTimeout(600);
  say(`${en}x${boy} bitiş ekranı sığar`, await s.evaluate(() => ['#afis', '#bitisBaslik', '#tekrar'].every((q) => { const b = document.querySelector(q).getBoundingClientRect(); return b.left >= -2 && b.top >= -2 && b.right <= innerWidth + 2 && b.bottom <= innerHeight + 2; })));
}), (async () => {
  const s = await (await c.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await s.goto(U); await s.waitForFunction("!document.getElementById('basla').disabled");
  await s.click('#tamekran'); await s.waitForTimeout(500); say('bilgisayarda düğme gerçekten tam ekran yapar', await s.evaluate('!!document.fullscreenElement')); say('düğme yazısı değişir', (await s.textContent('#tamekran')) === 'Tam ekrandan çık');
  await s.click('#tamekran'); await s.waitForTimeout(400); say('aynı düğme tam ekrandan çıkarır', !(await s.evaluate('!!document.fullscreenElement')));
})()]);
await Promise.all([w.close(), c.close()]); await new Promise((r) => v.httpServer.close(r)); console.log(kotu ? `${kotu} sorun var` : 'hepsi geçti'); process.exit(kotu ? 1 : 0);
