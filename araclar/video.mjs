// Oyunun görüntüsünü sesiyle birlikte kaydeder: BOLUM=2 node araclar/video.mjs [acilis|bolum|sifir] çıktı.mp4
// Sekmenin tamamı kaydedilir; tuvalin üstündeki düğmeler ve ipucu yazıları da görünür. INSAN=3: kusursuz değil, insan gibi oynar.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';

const [kip = 'bolum', cikti = '.gecici/video.mp4'] = process.argv.slice(2), no = +(process.env.BOLUM ?? 1);
const sunucu = await preview({ preview: { port: 4201 }, logLevel: 'error' });
const tarayici = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--auto-accept-this-tab-capture'] });
const s = await (await tarayici.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true })).newPage();
await s.addInitScript(([k, no, bayrak]) => {
  if (k === 'bolum') localStorage.setItem('mualla-kayit', JSON.stringify({ surum: 1, ilerleme: { bolum: no, bayrak, harfler: [true], yapi: no === 13 ? 2 : 1 }, biten: {}, acilis: true, muzik: 80, efekt: 80 }));
  if (k === 'sifir') localStorage.setItem('mualla-kayit', JSON.stringify({ surum: 1, ilerleme: { bolum: 1, bayrak: 1, harfler: [], yapi: 1 }, biten: Object.fromEntries(Array.from({ length: 13 }, (_, i) => [i + 1, Array(6).fill(true)])), acilis: true, muzik: 80, efekt: 80 }));
  // Oyunun sesini hoparlöre giderken kayda da bağla.
  const eski = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (hedef, ...r) { if (hedef instanceof AudioDestinationNode) { window.__sesAkisi ??= this.context.createMediaStreamDestination(); eski.call(this, window.__sesAkisi); } return eski.call(this, hedef, ...r); };
  window.__kaydet = async () => {
    const akis = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 60, width: { ideal: 1688 }, height: { ideal: 780 } }, audio: false, preferCurrentTab: true }); for (const t of window.__sesAkisi.stream.getAudioTracks()) akis.addTrack(t);
    const m = new MediaRecorder(akis, { mimeType: 'video/webm;codecs=vp9,opus', videoBitsPerSecond: 7e6 }), p = []; m.ondataavailable = (e) => p.push(e.data);
    window.__durdur = () => new Promise((ok) => { m.onstop = async () => { const b = new Uint8Array(await new Blob(p).arrayBuffer()); let x = ''; for (let i = 0; i < b.length; i += 32768) x += String.fromCharCode(...b.subarray(i, i + 32768)); ok(btoa(x)); }; m.stop(); });
    m.start(500);
  };
}, [kip, no, +(process.env.BAYRAK ?? 0)]); // BAYRAK=11: bölümü o lambadan kaydeder
const cdp = await s.context().newCDPSession(s), kaydet = async () => { const r = await cdp.send('Runtime.evaluate', { expression: 'window.__kaydet()', userGesture: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'kayıt başlamadı'); };
await s.goto(`${sunucu.resolvedUrls.local[0]}#bot${process.env.INSAN ? `-${process.env.INSAN}` : ''}`);
await perdeyiAc(s); if (kip === 'sifir') { await s.tap('#programAc'); await s.waitForTimeout(300); await s.tap('#biletler li:last-child button'); } else await s.tap('#basla'); await s.waitForFunction('window.__sesAkisi');
let kes = 0;
if (kip === 'acilis') {
  await kaydet();
  await s.waitForFunction("document.querySelector('[data-dugme=sapka]').classList.contains('vurgu')", null, { timeout: 30000 }); await s.waitForTimeout(900);
  await s.tap('[data-dugme=sapka]', { force: true }); await s.waitForFunction("window.__oyun.scene.isActive('Oyun')"); await s.waitForTimeout(3200);
} else if (kip === 'sifir') { // Sıfırıncı gece: film kolunu çevirir, şapkaya atlar
  const S = "window.__oyun.scene.getScene('Sifir')"; await s.waitForFunction("window.__oyun.scene.isActive('Sifir')"); const bas = Date.now(); await kaydet(); await s.waitForTimeout(1900); await s.evaluate(`${S}.scene.restart()`); await s.waitForTimeout(150); kes = (Date.now() - bas) / 1000;
  const bekler = () => s.waitForFunction(`${S}.bekT > 0.9`, null, { timeout: 90000, polling: 50 }); await bekler(); await s.mouse.move(420, 200); await s.mouse.down(); await s.waitForTimeout(1500); await s.mouse.up(); await s.waitForFunction(`${S}.no === 1`); await bekler(); await s.touchscreen.tap(420, 200); await s.waitForSelector('#bitis:not([hidden])', { timeout: 90000 }); await s.waitForTimeout(2600);
} else {
  // Kayıt başlarken tarayıcı bir saniye kadar takılır; o kısım kesilip atılır.
  await s.waitForFunction("window.__oyun.scene.isActive('Oyun')"); await s.waitForTimeout(900); const bas = Date.now(); await kaydet(); await s.waitForTimeout(1900); await s.evaluate(`window.__oyun.events.emit('${process.env.BAYRAK ? 'sonlamba' : 'bolumbastan'}')`); await s.waitForTimeout(150); kes = (Date.now() - bas) / 1000;
  await s.waitForFunction("window.__oyun.scene.getScene('Oyun').d.durum === 'bitti'", null, { timeout: +(process.env.EN_UZUN ?? 80000), polling: 100 }); await s.waitForTimeout(+(process.env.SON ?? 4200)); // SON: bitiş sahnesinin ne kadarı kaydedilsin (ms)
}
const kare = await s.evaluate('window.__oyun.loop.actualFps.toFixed(0)'), veri = await s.evaluate('window.__durdur()');
await tarayici.close(); await new Promise((r) => sunucu.httpServer.close(r));
fs.writeFileSync(`${cikti}.webm`, Buffer.from(veri, 'base64'));
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', kes.toFixed(2), '-i', `${cikti}.webm`, '-vf', 'fps=60,scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', cikti], { encoding: 'utf8' });
fs.rmSync(`${cikti}.webm`); if (r.status) { console.error(r.stderr); process.exit(1); }
console.log(kip, `${(fs.statSync(cikti).size / 1048576).toFixed(1)} MB, kayıt sırasında ${kare} kare/sn`); process.exit(0);
