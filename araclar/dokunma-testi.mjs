// Gerçek parmak olaylarıyla dayanıklılık denemesi: node araclar/dokunma-testi.mjs
import { chromium } from 'playwright';
import { preview } from 'vite';

const sunucu = await preview({ preview: { port: 4191 }, logLevel: 'error' });
const tarayici = await chromium.launch({ channel: 'chrome' });
const b = await tarayici.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const s = await b.newPage(), hatalar = []; s.on('pageerror', (e) => hatalar.push(e.message));
await s.addInitScript("localStorage.setItem('mualla-acilis', '1')");
const cdp = await b.newCDPSession(s), D = "window.__oyun.scene.getScene('Oyun').d";
const dokun = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
const oku = (k) => s.evaluate(k), bekle = (ms) => s.waitForTimeout(ms);
let kotu = 0; const say = (ad, ok, ek = '') => { if (!ok) kotu++; console.log(ok ? 'GEÇTİ' : 'KALDI', ad, ek); };
const orta = (ad) => oku(`(()=>{const k=document.querySelector('[data-dugme=${ad}]').getBoundingClientRect();return [k.left+k.width/2,k.top+k.height/2]})()`);

await s.goto(sunucu.resolvedUrls.local[0]); await s.waitForFunction("!document.getElementById('basla').disabled");
await s.tap('#basla'); await bekle(500); await s.tap('#gec');
await s.waitForSelector('#arayazi:not([hidden])'); await bekle(650); await s.tap('#arayazi'); await s.waitForSelector('#arayazi', { state: 'hidden' }); await bekle(1900);
const [sol, sag, zipla, sapka] = await Promise.all(['sol', 'sag', 'zipla', 'sapka'].map(orta));

let x = await oku(`${D}.m.x`);
await dokun('touchStart', [sag]); const t0 = await oku(`${D}.t`); await s.waitForFunction(`${D}.t > ${t0} + 0.45`); let x2 = await oku(`${D}.m.x`); say('sağ düğme yürütür', x2 > x + 50, `${(x2 - x).toFixed(0)} birim`);
await dokun('touchStart', [sag, zipla]); await bekle(120); say('koşarken ikinci parmak zıplatır', (await oku(`${D}.m.vy`)) < 0 && (await oku(`${D}.m.vx`)) > 150);
await dokun('touchStart', [sag, zipla, sapka]); await bekle(80); say('üçüncü parmak havada şapkayı atar', (await oku(`${D}.s.durum`)) === 'ucuyor');
await dokun('touchMove', [sol, zipla, sapka]); await bekle(250); say('parmağı kaldırmadan sola kaydırınca yön değişir', (await oku(`${D}.m.yon`)) === -1);
await dokun('touchEnd', []); await bekle(900); x = await oku(`${D}.m.x`); await bekle(300); say('parmaklar kalkınca durur', Math.abs((await oku(`${D}.m.x`)) - x) < 1);

await dokun('touchStart', [[sag[0] + 40, sag[1] - 45]]); await bekle(250); say('düğmenin biraz dışına basmak da sayılır', (await oku(`${D}.m.vx`)) > 100); await dokun('touchEnd', []); await bekle(400);
await dokun('touchStart', [sag]); await bekle(150); await oku("window.dispatchEvent(new Event('blur'))"); await bekle(500); x = await oku(`${D}.m.x`); await bekle(300);
say('uygulama değişince Mualla kendi kendine koşmaz', Math.abs((await oku(`${D}.m.x`)) - x) < 1); await dokun('touchEnd', []);

await s.setViewportSize({ width: 390, height: 844 }); await bekle(300); const t1 = await oku(`${D}.t`); await bekle(400); const t2 = await oku(`${D}.t`);
say('dik tutunca durur ve uyarı çıkar', t1 === t2 && (await oku("getComputedStyle(document.getElementById('cevir')).display")) === 'flex');
await s.setViewportSize({ width: 844, height: 390 }); await bekle(300); await s.tap('#duraklatDevam'); await bekle(400); say('yan çevirip "Devam et" deyince sürer', (await oku(`${D}.t`)) > t2);
const k = await oku("(()=>{const c=document.querySelector('canvas');return [c.width,c.height,c.clientWidth,c.clientHeight]})()"); say('görüntü ekrana tam oturur', k[2] === 844 && k[3] === 390 && k[0] === 1688, k.join('x'));

await dokun('touchStart', [sag]); await oku('(()=>{const t=performance.now();while(performance.now()-t<700);})()'); await bekle(100); say('takılan karede zeminden düşmez', (await oku(`${D}.m.y`)) <= 500.01); await dokun('touchEnd', []);
for (const [w, h] of [[844, 340], [932, 430], [1180, 820], [667, 375]]) { await s.setViewportSize({ width: w, height: h }); await bekle(250); const q = await oku("[...document.querySelectorAll('.dugme')].every(d=>{const r=d.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})&&document.documentElement.scrollWidth<=innerWidth"); say(`${w}x${h} ekranda düğmeler sığar`, q); }
say('sayfa hatası yok', hatalar.length === 0, hatalar.join(' | '));
await tarayici.close(); await new Promise((r) => sunucu.httpServer.close(r)); console.log(kotu ? `${kotu} sorun var` : 'hepsi geçti'); process.exit(kotu ? 1 : 0);
