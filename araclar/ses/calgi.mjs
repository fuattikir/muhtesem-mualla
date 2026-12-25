// Çalgılar ve ses araçları. Hiçbir hazır kayıt kullanılmaz, her ses burada hesaplanır.
export const HZ = 44100;
const TAU = Math.PI * 2;
export const nota = (m) => 440 * 2 ** ((m - 69) / 12);
let tohum = 12345;
export const rasgele = () => { tohum = (tohum * 1103515245 + 12345) & 0x7fffffff; return tohum / 0x3fffffff - 1; };

export class Kayit {
  constructor(sn) { this.n = Math.ceil(sn * HZ); this.sol = new Float32Array(this.n); this.sag = new Float32Array(this.n); }
  /** Tek kanallı sesi t saniyesine ekler. yer: -1 sol, 1 sağ. */
  ekle(ses, t, guc = 1, yer = 0) {
    const b = Math.round(t * HZ), a = Math.cos(((yer + 1) * Math.PI) / 4) * guc * 1.414, c = Math.sin(((yer + 1) * Math.PI) / 4) * guc * 1.414;
    for (let i = 0; i < ses.length; i++) { const j = b + i; if (j < 0 || j >= this.n) continue; this.sol[j] += ses[i] * a; this.sag[j] += ses[i] * c; }
  }
}
const uret = (sn, fn) => { const n = Math.ceil(sn * HZ), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / HZ, i); return o; };
const zarf = (t, sure, a, r) => Math.min(1, t / a) * (t > sure ? Math.max(0, 1 - (t - sure) / r) ** 2 : 1);
export const suz = (x, kesim, q = 0.7, tur = 'alcak') => { // iki kutuplu süzgeç; kesim sayı ya da t => sayı
  let a = 0, b = 0; const o = new Float32Array(x.length), f = typeof kesim === 'number' ? () => kesim : kesim;
  for (let i = 0; i < x.length; i++) { const g = Math.tan(Math.PI * Math.min(0.45, f(i / HZ) / HZ)), k = 1 / q, h = 1 / (1 + g * (g + k)), y = (x[i] - a * (g + k) - b) * h, bp = g * y + a, lp = g * bp + b; a = g * y + bp; b = g * bp + lp; o[i] = tur === 'alcak' ? lp : tur === 'yuksek' ? y : bp; }
  return o;
};
const gurultu = (sn) => uret(sn, () => rasgele());

export function klarnet(m, sure, v = 1, kayma = 0) {
  const f0 = nota(m), h = [1, 0.05, 0.5, 0.06, 0.26, 0.05, 0.12, 0.03, 0.05]; let faz = 0, dalga = 0;
  const parlak = 0.55 + 0.45 * v, s = uret(sure + 0.08, (t) => {
    const vib = Math.min(1, Math.max(0, (t - 0.16) / 0.2)) * 0.0065 * Math.sin(TAU * 5.4 * t);
    const f = f0 * 2 ** ((kayma * Math.max(0, 1 - t / 0.07)) / 12) * (1 + vib); faz += f / HZ;
    let y = 0; for (let k = 0; k < h.length; k++) if (f * (k + 1) < 14000) y += h[k] * (k ? parlak : 1) * Math.sin(TAU * faz * (k + 1));
    dalga += (rasgele() - dalga) * 0.0009; // nefesin küçük dalgalanması
    return y * zarf(t, sure, 0.035, 0.09) * (0.84 + 0.16 * Math.exp(-t * 4) + dalga * 2.2) * 0.42 * v;
  });
  const nefes = suz(gurultu(sure + 0.08), f0 * 3, 2, 'bant'); for (let i = 0; i < s.length; i++) s[i] += nefes[i] * 0.05 * zarf(i / HZ, sure, 0.012, 0.05) * v;
  return suz(s, (t) => Math.min(3400, f0 * (3.2 + 2.4 * v)) * (0.7 + 0.3 * Math.min(1, t / 0.06)), 0.6);
}
export function piyano(m, sure, v = 1) {
  const f = nota(m), n = Math.min(12, Math.floor(9000 / f)), son = Math.min(2.4, sure + 0.25);
  const g = Array.from({ length: n }, (_, k) => { const p = k + 1; return { f: f * p * Math.sqrt(1 + 0.0005 * p * p), a: (1 / p ** 1.15) * (p % 7 === 0 ? 0.3 : 1), d: 1.4 + p * 0.75 + f / 500 }; });
  return uret(son, (t) => { let y = 0; for (const { f: q, a, d } of g) y += a * Math.exp(-t * d) * (Math.sin(TAU * q * t) + 0.8 * Math.sin(TAU * q * 1.0021 * t + 0.6)); return (y * 0.2 + rasgele() * 0.05 * Math.exp(-t * 260)) * v * zarf(t, sure, 0.0015, 0.18); });
}
function tel(m, sn, sonum, parlak, v) { // Karplus-Strong
  const f = nota(m), n = HZ / f - 0.5, N = Math.floor(n), kes = n - N, b = new Float32Array(N + 2), c = (1 - kes) / (1 + kes);
  let e = 0; for (let i = 0; i < N; i++) { e += (rasgele() - e) * parlak; b[i] = e; }
  let j = 0, once = 0, ap = 0, apx = 0;
  return uret(sn, () => { const y = b[j], o = (y + once) * 0.5 * sonum; once = y; ap = c * (o - ap) + apx; apx = o; b[j] = ap; j = (j + 1) % N; return y * v; });
}
export function bas(m, sure, v = 1) { const s = suz(tel(m, sure + 0.25, 0.9955, 0.35, 1.5), 900); return s.map((y, i) => (y + 0.35 * Math.sin(TAU * nota(m) * (i / HZ)) * Math.exp((-i / HZ) * 5)) * v * zarf(i / HZ, sure, 0.002, 0.2)); }
export function kanun(m, sure, v = 1) { const a = suz(tel(m, sure + 0.5, 0.9958, 0.42, 1.0), 2600, 0.6), b = suz(tel(m + 0.05, sure + 0.5, 0.9954, 0.38, 0.8), 2300, 0.6); return a.map((y, i) => (y + b[i]) * v * zarf(i / HZ, sure + 0.2, 0.001, 0.3)); }
export function akordeon(m, sure, v = 1) { const f = nota(m); return uret(sure + 0.1, (t) => { let y = 0; for (let k = 1; k < 9; k++) { const a = 1 / k ** 1.1; y += a * (Math.sin(TAU * f * k * t) + Math.sin(TAU * f * 1.006 * k * t + k)); } return y * 0.13 * v * zarf(t, sure, 0.035, 0.1); }); }
export function fagot(m, sure, v = 1, kayma = 0) {
  const f0 = nota(m); let faz = 0; const guc = Array.from({ length: 16 }, (_, k) => { const f = f0 * (k + 1); return (Math.exp(-(((f - 480) / 260) ** 2)) + 0.5 * Math.exp(-(((f - 1150) / 420) ** 2)) + 0.12) / (1 + k * 0.08); });
  return uret(sure + 0.06, (t) => { faz += (f0 * 2 ** ((kayma * Math.max(0, 1 - t / 0.12)) / 12)) / HZ; let y = 0; for (let k = 0; k < 16; k++) y += guc[k] * Math.sin(TAU * faz * (k + 1) + k * 0.7); return y * 0.24 * v * zarf(t, sure, 0.018, 0.05); });
}
export function pirinc(m, sure, v = 1) { const f = nota(m); return suz(uret(sure + 0.12, (t) => { let y = 0; for (let k = 1; k < 14; k++) y += Math.sin(TAU * f * k * t + 0.004 * Math.sin(TAU * 5 * t) * k) / k; return y * 0.4 * v * zarf(t, sure, 0.02, 0.1); }), (t) => 700 + 3200 * Math.min(1, t / 0.05) * Math.exp(-t * 2.5)); }
export function yayli(m, sure, v = 1, titreme = 0) { const f = nota(m); return suz(uret(sure + 0.3, (t) => { let y = 0; for (const d of [0.996, 1, 1.0045]) y += 2 * ((f * d * t + d * 7) % 1) - 1; return y * 0.18 * v * zarf(t, sure, 0.09, 0.28) * (titreme ? 0.55 + 0.45 * Math.sin(TAU * titreme * t) : 1); }), 1500); }
export function kutu(m, v = 1, sn = 1.6) { const f = nota(m); return uret(sn, (t) => (Math.sin(TAU * f * t) * Math.exp(-t * 3.2) + 0.32 * Math.sin(TAU * f * 3.01 * t) * Math.exp(-t * 8) + 0.16 * Math.sin(TAU * f * 6.2 * t) * Math.exp(-t * 18)) * 0.42 * v * Math.min(1, t / 0.001)); }
export function dum(v = 1) { let faz = 0; return uret(0.34, (t) => { faz += (78 + 62 * Math.exp(-t * 34)) / HZ; return (Math.sin(TAU * faz) * Math.exp(-t * 11) * 0.95 + rasgele() * 0.12 * Math.exp(-t * 180)) * v; }); }
export function tek(v = 1, ton = 1) { const g = suz(gurultu(0.12), 2600 * ton, 1.2, 'bant'); return g.map((y, i) => { const t = i / HZ; return (y * 1.3 * Math.exp(-t * 62) + 0.3 * Math.sin(TAU * 760 * ton * t) * Math.exp(-t * 70) + 0.16 * Math.sin(TAU * 1310 * ton * t) * Math.exp(-t * 90)) * v; }); }
export function firca(sn = 0.16, v = 1) { return suz(gurultu(sn), 4200, 0.8, 'yuksek').map((y, i) => { const t = i / HZ; return y * 0.3 * v * Math.min(1, t / 0.012) * Math.exp(-t * (3 / sn)); }); }
export function timpani(m, v = 1) { const f = nota(m); return uret(1.1, (t) => (Math.sin(TAU * f * t * (1 + 0.02 * Math.exp(-t * 30))) * Math.exp(-t * 3.6) + 0.5 * Math.sin(TAU * f * 1.5 * t) * Math.exp(-t * 6) + rasgele() * 0.1 * Math.exp(-t * 90)) * 0.7 * v); }
export function alkis(sn, kisi = 60) {
  const o = new Float32Array(Math.ceil(sn * HZ));
  for (let k = 0; k < kisi; k++) {
    const hiz = 0.17 + 0.07 * Math.abs(rasgele()), ton = 900 + 1500 * Math.abs(rasgele()), v = 0.12 + 0.2 * Math.abs(rasgele()), vurus = suz(gurultu(0.03), ton, 1.6, 'bant');
    for (let t = Math.abs(rasgele()) * 0.35; t < sn - 0.05; t += hiz * (1 + 0.12 * rasgele())) { const b = Math.floor(t * HZ), z = Math.min(1, t / 0.25) * Math.min(1, (sn - t) / (sn * 0.55)); for (let i = 0; i < vurus.length && b + i < o.length; i++) o[b + i] += vurus[i] * Math.exp((-i / HZ) * 170) * v * z; }
  }
  return o;
}
export function supurme(f1, f2, sn, v = 1, egim = 1) { let faz = 0; return uret(sn, (t) => { const p = (t / sn) ** egim; faz += (f1 * (f2 / f1) ** p) / HZ; return Math.sin(TAU * faz) * v * Math.min(1, t / 0.004) * Math.min(1, (sn - t) / 0.03); }); }
export const hisirti = (sn, f1, f2, v = 1, q = 1.4) => suz(gurultu(sn), (t) => f1 * (f2 / f1) ** (t / sn), q, 'bant').map((y, i) => y * v * Math.sin(Math.PI * Math.min(1, i / HZ / sn)) ** 0.8);
export { uret, zarf, gurultu };

/** Küçük salon yankısı. */
export function yanki(k, oran = 0.2, sonum = 0.76) {
  const isle = (x, kay) => { const c = [1557, 1617, 1491, 1422].map((n) => ({ b: new Float32Array(n + kay), i: 0, y: 0 })), a = [225, 556].map((n) => ({ b: new Float32Array(n + kay), i: 0 })), o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { let y = 0; for (const q of c) { const d = q.b[q.i]; q.y = d * 0.72 + q.y * 0.28; q.b[q.i] = x[i] * 0.25 + q.y * sonum; q.i = (q.i + 1) % q.b.length; y += d; } for (const q of a) { const d = q.b[q.i], v = y + d * 0.5; q.b[q.i] = v; q.i = (q.i + 1) % q.b.length; y = d - v * 0.5; } o[i] = x[i] + y * oran; } return o; };
  k.sol = isle(k.sol, 0); k.sag = isle(k.sag, 23); return k;
}

export function ksilofon(m, v = 1) { const f = nota(m); return uret(0.4, (t) => (Math.sin(TAU * f * t) * Math.exp(-t * 13) + 0.28 * Math.sin(TAU * f * 3 * t) * Math.exp(-t * 34) + rasgele() * 0.08 * Math.exp(-t * 400)) * 0.5 * v * Math.min(1, t / 0.0012)); }
/** Eski plak: dar ses aralığı, hafif doyma, çok hafif dalgalanma ve çıtırtı. Döngüde dikiş bırakmaz. */
export function plak(k, dongu = 0) {
  const isle = (x, kay) => {
    let y = suz(suz(x, 80, 0.7, 'yuksek'), 7200, 0.65);
    const orta = suz(y, 1100, 0.6, 'bant'); const sert = suz(y, 4000, 0.9, 'bant'), camur = suz(y, 240, 0.9, 'bant'); // kulak tırmalayan ve boğan bölgeleri yumuşat
    y = y.map((q, i) => Math.tanh((q + orta[i] * 0.22 - sert[i] * 0.42 - camur[i] * 0.24) * 1.25) / 1.1);
    if (!dongu) return y;
    const N = Math.round(dongu * HZ), o = new Float32Array(x.length);
    for (let i = 0; i < o.length; i++) { const p = Math.max(0, i + 9 * Math.sin((TAU * 23 * i) / N) + 3 * Math.sin((TAU * 71 * i) / N) + 12), a = Math.floor(p); o[i] = (y[a] ?? 0) + ((y[a + 1] ?? 0) - (y[a] ?? 0)) * (p - a); }
    for (let j = 0; j < dongu * 7; j++) { const b = Math.floor(Math.abs(rasgele()) * (N - 200)), g = 0.012 + 0.03 * Math.abs(rasgele()) ** 3; for (let i = 0; i < 60; i++) o[b + i + kay] += rasgele() * g * Math.exp(-i / 11); }
    const h = suz(gurultu(x.length / HZ), 2400, 0.5, 'bant'); for (let i = 0; i < N; i++) o[i] += h[i] * 0.004;
    return o;
  };
  k.sol = isle(k.sol, 0); k.sag = isle(k.sag, 7); return k;
}
