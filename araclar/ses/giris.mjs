// Ana ekranın müziği. Dönen dört nota tek bir formülden çıkar; akor değişince yalnızca katsayılar değişir:
//   n(k) = a - p·cos(πk/2) - q·sin(πk/2) - r·cos(πk)
// Re hicaz. 24 ölçü, kesintisiz döner: önce yalnız arp, sonra bas ve vurmalılar, klarnet, en son keman.
const V = 0.25, OLCU = 24;
export const SUREG = OLCU * 8 * V;

export function giris({ c, n, ezgi, el, guc }) {
  const { cos, sin, PI, min } = Math;
  const hucre = (...ad) => { const [n0, n1, n2, n3] = ad.map(n), a = (n0 + n1 + n2 + n3) / 4, p = (n2 - n0) / 2, q = (n3 - n1) / 2, r = (n1 + n3 - n0 - n2) / 4; return (k) => a - p * cos((PI * k) / 2) - q * sin((PI * k) / 2) - r * cos(PI * k); };
  const AKOR = {
    D: [hucre('D4', 'F#4', 'A4', 'G4'), ['D2', 'A2'], ['F#3', 'A3', 'D4']], Gm: [hucre('G4', 'Bb4', 'D5', 'Bb4'), ['G2', 'D2'], ['G3', 'Bb3', 'D4']],
    Cm: [hucre('Eb4', 'G4', 'C5', 'Bb4'), ['C2', 'G2'], ['G3', 'C4', 'Eb4']], A: [hucre('C#4', 'E4', 'A4', 'G4'), ['A2', 'E2'], ['A3', 'C#4', 'E4']],
  };
  const SIRA = 'D D Gm Gm Cm D A D'.split(' ');
  const E1 = ezgi('A4:3 Bb4:1 A4:2 G4:2  F#4:6 r:2  Bb4:3 C5:1 D5:2 C5:2  Bb4:6 A4:2  G4:2 A4:2 Bb4:2 G4:2  A4:4 F#4:2 Eb4:2  E4:2 G4:2 Bb4:2 A4:2  D4:6 r:2', 64);
  const E2 = ezgi('D5:3 Eb5:1 D5:2 C5:2  D5:4 A4:2 r:2  G5:3 F#5:1 G5:2 Eb5:2  D5:6 C5:2  Eb5:2 D5:2 C5:2 Bb4:2  A4:4 Bb4:2 A4:2  C#5:2 Bb4:2 A4:2 G4:2  F#4:3 Eb4:1 D4:4', 128);
  const cal = (k) => {
    for (let i = 0; i < OLCU; i++) {
      const [f, [b1, b2], ust] = AKOR[SIRA[i % 8]], z = i * 8 * V, son = i === OLCU - 1, ac = min(1, 0.5 + i * 0.06);
      for (let j = 0; j < 8; j++) k.ekle(c.kanun(Math.round(f(j)), 0.34, guc(j % 4 ? 0.5 : 0.72, 0.12) * ac), el(z + j * V, 0.006), 0.62, j % 2 ? 0.34 : -0.34);
      if (i >= 2) for (const [v, m, s, d] of [[0, b1, 1, 0.7], [3, b1, 0.7, 0.4], [5, b2, 0.8, 0.6]]) k.ekle(c.bas(n(m), d, guc(s, 0.12)), el(z + v * V, 0.006), 0.8); // 3+2+3
      if (i >= 4) {
        for (const [v, s] of son ? [[0, 0.8]] : [[0, 0.8], [3, 0.5], [5, 0.6]]) k.ekle(c.dum(guc(s, 0.12)), el(z + v * V, 0.006), 0.5);
        for (const [v, s] of son ? [[2, 0.3]] : [[2, 0.34], [4, 0.5], [7, 0.3]]) k.ekle(c.tek(guc(s, 0.12), 0.9), el(z + v * V, 0.006), 0.44, 0.2);
        for (let j = 0; j < (son ? 4 : 8); j++) k.ekle(c.firca(0.07, guc(j % 2 ? 0.5 : 0.3, 0.12)), el(z + j * V, 0.006), 0.3, -0.35);
      }
      if (i >= 8) ust.forEach((m, j) => k.ekle(c.yayli(n(m), son ? 1.4 : 2.05, 0.42), z, 0.2, j * 0.4 - 0.4));
    }
    for (const [t, m, d] of E1) k.ekle(c.klarnet(m - 12, d * V * 0.97, guc(0.86, 0.12), d >= 3 ? -0.6 : 0), el(t * V, 0.01), 0.86, -0.12);
    for (const [t, m, d] of E2) { k.ekle(c.keman(m - 12, d * V, guc(0.95, 0.12), d >= 3 ? -0.8 : -0.2), el(t * V, 0.01), 0.86, 0.2); if (d >= 3) k.ekle(c.kutu(m, 0.6, 1.5), el(t * V), 0.24, 0.4); }
    ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'].forEach((m, j) => k.ekle(c.kanun(n(m), 0.6, 0.34 + j * 0.05), (OLCU * 8 - 3 + j / 2) * V, 0.42, 0.28)); // başa dönüşü bağlayan süpürme
  };
  return { giris: [SUREG, cal, 0.2] };
}
