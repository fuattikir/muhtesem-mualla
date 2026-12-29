// Bir bölümü baştan sona oynatıp müziği ve efektleri AYRI kaydeder, çalan her efekti yazar.
// BOLUM=8 INSAN=9 node araclar/ses-dengesi.mjs klasör  ->  klasör/sesler.webm (sol: müzik, sağ: efekt) ve klasör/gunluk.json
import fs from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { perdeyiAc } from './perde.mjs';

const klasor = process.argv[2] ?? '.gecici/ses', no = +(process.env.BOLUM ?? 1); fs.mkdirSync(klasor, { recursive: true });
// Her efekt baytlarının özetiyle tanınır; boyları birbirine eşit çıkabiliyor.
const ozet = (b) => { let h = 7; for (let i = 0; i < b.length; i += 3) h = (h * 31 + b[i]) >>> 0; return h; };
const adlar = new Map(Object.entries(JSON.parse(fs.readFileSync('public/ses/efekt.json', 'utf8'))).map(([ad, v]) => [ozet(Buffer.from(v, 'base64')), ad]));
const sunucu = await preview({ preview: { port: 4230 + no }, logLevel: 'error' });
const tarayici = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--mute-audio'] });
const s = await (await tarayici.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
await s.addInitScript(([no]) => {
  localStorage.setItem('mualla-kayit', JSON.stringify({ surum: 1, ilerleme: { bolum: no, bayrak: 0, harfler: [true], yapi: no === 13 ? 2 : 1 }, biten: {}, acilis: true, muzik: 80, efekt: 80 }));
  const A = AudioContext.prototype, B = BaseAudioContext.prototype, boy = new Map(), kazanc = new Map(), gunluk = (window.__gunluk = []), kovalar = [];
  const coz = B.decodeAudioData; B.decodeAudioData = async function (ab, ...r) { const u = new Uint8Array(ab); let n = 7; for (let i = 0; i < u.length; i += 3) n = (n * 31 + u[i]) >>> 0; const b = await coz.call(this, ab, ...r); boy.set(b, n); return b; };
  const kur = B.createGain; B.createGain = function () { const g = kur.call(this); if (this instanceof AudioContext && kovalar.length < 3) kovalar.push(g); return g; };
  const bag = AudioNode.prototype.connect; AudioNode.prototype.connect = function (h, ...r) { if (this instanceof AudioBufferSourceNode) kazanc.set(this, h); return bag.call(this, h, ...r); };
  const bas = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...r) { if (!this.loop) gunluk.push({ t: this.context.currentTime, boy: boy.get(this.buffer), hiz: this.playbackRate.value, guc: kazanc.get(this)?.gain.value }); return bas.apply(this, r); };
  window.__kaydet = () => { const c = kovalar[0].context, m = c.createChannelMerger(2), d = c.createMediaStreamDestination(), tek = (g, i) => { const q = kur.call(c); q.channelCount = 1; q.channelCountMode = 'explicit'; bag.call(g, q); bag.call(q, m, 0, i); }; tek(kovalar[1], 0); tek(kovalar[2], 1); bag.call(m, d);
    const k = new MediaRecorder(d.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 }), p = []; k.ondataavailable = (e) => p.push(e.data); window.__bas = c.currentTime;
    window.__durdur = () => new Promise((ok) => { k.onstop = async () => { const b = new Uint8Array(await new Blob(p).arrayBuffer()); let x = ''; for (let i = 0; i < b.length; i += 32768) x += String.fromCharCode(...b.subarray(i, i + 32768)); ok(btoa(x)); }; k.stop(); }); k.start(500); };
}, [no]);
await s.goto(`${sunucu.resolvedUrls.local[0]}#bot${process.env.INSAN ? `-${process.env.INSAN}` : ''}`);
await perdeyiAc(s); await s.tap('#basla'); await s.waitForFunction("window.__oyun.scene.isActive('Oyun')"); await s.waitForTimeout(2500); await s.evaluate("window.__kaydet(); window.__oyun.events.emit('bolumbastan')");
await s.waitForFunction("window.__oyun.scene.getScene('Oyun').d.durum === 'bitti'", null, { timeout: 150000, polling: 100 }); await s.waitForTimeout(+(process.env.SON ?? 11000));
const veri = await s.evaluate('window.__durdur()'), [bas, g] = await s.evaluate('[window.__bas, window.__gunluk]'); await tarayici.close(); await new Promise((r) => sunucu.httpServer.close(r));
fs.writeFileSync(`${klasor}/sesler.webm`, Buffer.from(veri, 'base64')); fs.writeFileSync(`${klasor}/gunluk.json`, JSON.stringify(g.filter((q) => q.t >= bas).map((q) => ({ t: +(q.t - bas).toFixed(3), ad: adlar.get(q.boy) ?? `?${q.boy}`, hiz: +q.hiz.toFixed(3), guc: +q.guc.toFixed(3) }))));
console.log(`bölüm ${no}: ${g.length} efekt`); process.exit(0);
