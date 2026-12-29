// Gerçek çalgı kayıtlarını istenen perdede çalar. Hesapla üretilen çalgıların yerine geçer.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HZ, rasgele } from './calgi.mjs';

const klasor = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ornek'), liste = JSON.parse(fs.readFileSync(path.join(klasor, 'liste.json'), 'utf8')), depo = new Map();
const oku = (ad) => { if (!depo.has(ad)) { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(klasor, ad), '-f', 'f32le', '-ac', '1', '-ar', `${HZ}`, '-'], { maxBuffer: 1 << 26 }); depo.set(ad, new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length))); } return depo.get(ad); };
/** En yakın kaydı bulur; perdeyi okuma hızıyla ayarlar. titre: vibrato (yarım ses), kay: notaya kayarak giriş. */
function cal(calgi, midi, sure, v, { birak = 0.08, titre = 0, kay = 0, gir = 0, atla = 0 } = {}) {
  const o = liste.filter((l) => l.calgi === calgi).reduce((a, b) => (Math.abs(b.midi - midi) < Math.abs(a.midi - midi) ? b : a)), x = oku(o.ad), taban = midi - o.midi + rasgele() * 0.04, n = Math.ceil((sure + birak) * HZ), y = new Float32Array(n);
  let p = atla * HZ; // atla: kaydın üfleme başlangıcını geç, böylece nota öncekine bağlanır
  for (let i = 0; i < n; i++) {
    const t = i / HZ, a = Math.floor(p); if (a + 1 >= x.length) break;
    y[i] = (x[a] + (x[a + 1] - x[a]) * (p - a)) * v * (gir ? Math.min(1, t / gir) : 1) * (t > sure ? Math.max(0, 1 - (t - sure) / birak) ** 1.6 : 1);
    p += 2 ** ((taban + kay * Math.max(0, 1 - t / 0.08) + titre * Math.min(1, Math.max(0, (t - 0.22) / 0.25)) * Math.sin(2 * Math.PI * 5.1 * t)) / 12);
  }
  return y;
}
/** Gerçek seyirci alkışı. hangi: 1 canlı başlar, 2 kısa, 3 uzun. */
export function alkis(sn, hangi = 1) { const x = oku(`alkis_${hangi}.flac`), n = Math.min(x.length, Math.round(sn * HZ)), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / HZ, k = t / sn; y[i] = x[i] * 0.85 * Math.min(1, t / 0.04) * (k > 0.45 ? Math.cos(((k - 0.45) / 0.55) * Math.PI / 2) ** 1.5 : 1); } return y; }
/** Alkış kaydının seyrek yerlerinden alınmış tek bir el çırpışı. */
const SAK = [[3, 1.05], [3, 4.4], [3, 2.05], [1, 0.52], [3, 2.53], [1, 3.45]];
export function sak(i = 0) { const [k, t0] = SAK[i % SAK.length], x = oku(`alkis_${k}.flac`), a = Math.max(0, Math.round((t0 - 0.006) * HZ)), n = Math.round(0.17 * HZ), y = new Float32Array(n); let tepe = 0; for (let j = 0; j < n; j++) { const t = j / HZ; y[j] = (x[a + j] ?? 0) * Math.min(1, t / 0.002) * Math.exp(-Math.max(0, t - 0.03) * 26); tepe = Math.max(tepe, Math.abs(y[j])); } return y.map((q) => (q / (tepe || 1)) * 0.9); }
export const klarnet = (m, sure, v = 1, kay = 0) => (sure < 0.22 ? cal('klarnetk', m, sure, v * 0.62, { birak: 0.07 }) : cal('klarnet', m, sure, v * 0.62, { birak: 0.09, titre: 0.13, kay, gir: 0.012 }));
/** Bağlı klarnet: önceki notanın nefesiyle sürer. */
export const klarnetB = (m, sure, v = 1, kay = 0) => cal('klarnet', m, sure, v * 0.62, { birak: 0.055, titre: 0.16, kay, gir: 0.028, atla: 0.16 });
export const fagot = (m, sure, v = 1, kay = 0) => (sure < 0.4 ? cal('fagot', m, sure, v * 0.62, { birak: 0.07, kay }) : cal('fagotu', m, sure, v * 0.55, { birak: 0.12, kay }));
export const keman = (m, sure, v = 1, kay = 0) => cal('keman', m, sure, v * 0.6, { birak: 0.13, gir: 0.03, kay });
export const bas = (m, sure, v = 1) => cal('bas', m, sure, v * 0.95, { birak: 0.12 });
export const kanun = (m, sure, v = 1) => cal('arp', m, sure + 0.15, v * 0.75, { birak: 0.35 });
export const ksilofon = (m, v = 1) => cal('ksilofon', m, 0.45, v * 0.6, { birak: 0.15 });
export const kutu = (m, v = 1, sn = 1.6) => cal('celik', m, sn - 0.3, v * 0.5, { birak: 0.3 });
export const piyano = (m, sure, v = 1) => cal('piyano', m, sure, v * 0.72, { birak: 0.1 });
export const pirinc = (m, sure, v = 1) => cal('trompet', m, sure, v * 0.62, { birak: 0.08 });
export const yayli = (m, sure, v = 1) => cal('titrek', m, Math.min(2.2, sure), v * 0.5, { birak: 0.35, gir: 0.12 });
