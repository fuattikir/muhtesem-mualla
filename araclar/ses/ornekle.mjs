// CC0 çalgı kayıtlarını (VSCO 2 Community Edition) kırpar, perdesini ölçer, FLAC olarak saklar.
// node araclar/ses/ornekle.mjs <ham wav klasörü>
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HZ = 44100, ham = process.argv[2], hedef = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ornek');
const UZUN = { klarnet: 2.7, klarnetk: 0.6, fagot: 0.7, fagotu: 1.8, bas: 1.3, arp: 2.4, ksilofon: 0.7, celik: 2.2, piyano: 1.4, trompet: 1.2, titrek: 2.6, keman: 2.4, timpani: 1.6 };
const AD = { C: 0, Cs: 1, D: 2, Ds: 3, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, As: 10, B: 11 };
const liste = [];
for (const f of fs.readdirSync(ham).sort()) {
  const [, calgi, ek] = /^([a-z]+)_(.+)\.wav$/.exec(f), r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(ham, f), '-ac', '1', '-ar', `${HZ}`, '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  let x = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length)), tepe = 0; for (const y of x) tepe = Math.max(tepe, Math.abs(y));
  const esik = tepe * (calgi === 'titrek' ? 0.12 : 0.03); let b = x.findIndex((y) => Math.abs(y) > esik); b = Math.max(0, b - Math.round(0.004 * HZ)); x = x.slice(b, b + Math.round(UZUN[calgi] * HZ));
  tepe = 0; for (const y of x) tepe = Math.max(tepe, Math.abs(y)); const son = Math.round(0.08 * HZ); for (let i = 0; i < x.length; i++) x[i] = (x[i] / tepe) * 0.9 * Math.min(1, (x.length - i) / son, i / 60);
  // Perde: aday notaların periyodunda öz ilinti
  const m = /^([A-G]s?)(\d)$/.exec(ek), adaylar = calgi === 'piyano' ? [21 + 2 * +ek] : calgi === 'timpani' ? Array.from({ length: 20 }, (_, i) => 36 + i) : [0, 1, 2].map((o) => 12 * (+m[2] + 1 + o) + AD[m[1]]);
  const a0 = Math.round((x.length > HZ * 0.6 ? 0.18 : 0.06) * HZ), n = Math.min(8192, x.length - a0 - 3000), iliski = (g) => { const g0 = Math.floor(g), k = g - g0; let s = 0, p = 0, q = 0; for (let i = a0; i < a0 + n; i++) { const y = x[i + g0] * (1 - k) + x[i + g0 + 1] * k; s += x[i] * y; p += x[i] ** 2; q += y * y; } return s / Math.sqrt(p * q || 1); };
  const olc = adaylar.map((c) => { let en = -1, mi = c; for (let d = -0.6; d <= 0.6; d += 0.03) { const v = iliski(HZ / (440 * 2 ** ((c + d - 69) / 12))); if (v > en) { en = v; mi = c + d; } } return { en, mi }; });
  // Çelik çubukların üst tınısı ölçümü şaşırtır; akortları sabittir.
  if (calgi === 'celik') olc.splice(0, olc.length, { en: 1, mi: 12 * (+m[2] + 2) + AD[m[1]] });
  const enIyi = Math.max(...olc.map((o) => o.en)), sec = olc.filter((o) => o.en > enIyi * 0.9).pop(), ad = `${calgi}_${ek}.flac`;
  const pcm = Buffer.alloc(x.length * 2); x.forEach((y, i) => pcm.writeInt16LE(Math.round(y * 32000), i * 2));
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', `${HZ}`, '-ac', '1', '-i', '-', path.join(hedef, ad)], { input: pcm });
  liste.push({ calgi, ad, midi: +sec.mi.toFixed(2), guven: +sec.en.toFixed(2) });
}
fs.writeFileSync(path.join(hedef, 'liste.json'), JSON.stringify(liste, null, 1));
fs.writeFileSync(path.join(hedef, 'KAYNAK.txt'), 'Bu klasördeki çalgı kayıtları VSCO 2 Community Edition kütüphanesindendir (Versilian Studios).\nLisans: CC0 1.0. https://github.com/sgossner/VSCO-2-CE\nKayıtlar kırpılmış ve düzeyleri eşitlenmiştir.\n\nalkis_*.flac: BigSoundBank, "Applause from 40 People" (3522, 3518, 3521).\nLisans: CC0 1.0. https://bigsoundbank.com\n');
for (const c of Object.keys(UZUN)) console.log(c.padEnd(9), liste.filter((l) => l.calgi === c).map((l) => `${l.ad.split('_')[1].replace('.flac', '')}=${l.midi}${l.guven < 0.7 ? '?' : ''}`).join(' '));
