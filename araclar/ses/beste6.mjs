// 6. bölümün müziği: "Trapez Valsi". Sol nihavend, 3/4. Bir ölçü, halkanın bir savruluşu kadar sürer (yaklaşık 1 sn); ezgi de sarkaç gibi çıkıp iner.
// Süreler sekizlik cinsindendir. 48 ölçü, altı ayrı bölüm: klarnet, keman, ay (arp ve kutu), hicaz köprü, hep birlikte, sönüş.
const V = 0.163, OLCU = 48, VK = 0.108, OLCUK = 56;
export const SURE6 = OLCU * 6 * V, SURE6K = OLCUK * 6 * VK;

export function bolum6({ c, n, ezgi, el, guc }) {
  const AKOR = { Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], Bb: ['Bb2', 'F3', ['F3', 'Bb3', 'D4']], Cm: ['C3', 'G2', ['G3', 'C4', 'Eb4']], D: ['D3', 'A2', ['F#3', 'A3', 'D4']], D7: ['D3', 'A2', ['F#3', 'C4', 'D4']], F: ['F2', 'C3', ['F3', 'A3', 'Eb4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']] };
  const SIRA = 'Gm Gm Cm Gm Cm D7 D7 Gm  Bb Bb F Bb Eb Gm D7 Gm  Bb Bb F Gm Cm Cm D7 D7  D Gm D D D Gm Cm D7  Gm Gm Cm Gm Cm D7 D7 Gm  Gm Gm D7 D7 Gm Cm D7 Gm'.split(/\s+/);
  const A = 'G4:2 Bb4:2 D5:2  G5:4 F#5:1 G5:1  A5:3 G5:1 F5:1 Eb5:1  D5:6  A4:2 C5:2 Eb5:2  A5:4 G5:1 A5:1  Bb5:3 A5:1 G5:1 F#5:1  G5:5 r:1';
  const E1 = ezgi(A), E5 = ezgi('G4:2 Bb4:2 D5:2  G5:3 A5:1 G5:1 F#5:1  A5:3 G5:1 F5:1 Eb5:1  D5:4 C5:1 D5:1  A4:2 C5:2 Eb5:2  A5:3 Bb5:1 A5:1 G5:1  Bb5:2 A5:1 G5:1 F#5:1 A5:1  G5:5 r:1', 192);
  const E2 = ezgi('Bb4:2 D5:2 F5:2  Bb5:4 A5:1 Bb5:1  C6:3 Bb5:1 A5:1 G5:1  F5:6  G5:2 F5:2 Eb5:2  D5:4 Eb5:1 D5:1  C5:2 A4:2 F#4:2  G4:5 r:1', 48);
  const E3 = ezgi('D5:6  F5:4 Eb5:2  D5:4 C5:2  Bb4:6  C5:6  Eb5:4 D5:2  C5:4 Bb4:2  A4:5 r:1', 96);
  const E4 = ezgi('D4:2 Eb4:2 F#4:2  G4:2 A4:2 Bb4:2  A4:3 G4:1 F#4:1 Eb4:1  D4:5 r:1  F#4:2 G4:2 A4:2  Bb4:2 C5:2 D5:2  Eb5:3 D5:1 C5:1 Bb4:1  A4:4 r:2', 144);
  const E6 = ezgi('D5:4 C5:1 D5:1  Bb4:4 A4:1 Bb4:1  C5:4 Bb4:1 C5:1  A4:6  Bb4:2 C5:2 D5:2  G5:4 Eb5:2  D5:3 C5:1 Bb4:1 A4:1  G4:2 r:1 D4:1 F#4:1 A4:1', 240), KARSI6 = ezgi('Bb3:6  D4:6  Eb4:6  D4:4 C4:2  D4:6  C4:4 Bb3:2  A3:4 C4:2  Bb3:5 r:1', 240);
  const KARSI = ezgi('D4:6  Bb3:4 D4:2  C4:4 Eb4:2  D4:6  Eb4:6  C4:4 D4:2  D4:4 C4:2  Bb3:5 r:1', 192), KARSI2 = ezgi('D4:6  F4:6  Eb4:4 C4:2  D4:6  Bb3:6  Bb3:4 G3:2  A3:6  G3:5 r:1', 48);
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0);
  /** Cümle ortasında kabarır, sonunda çekilir. */
  const dalga = (t) => 0.76 + 0.24 * Math.sin((Math.PI * (t % 24)) / 24);
  const klar = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) { const uzun = d >= 3, bas = el(t * V, 0.009) + (uzun ? 0.012 : 0); if (uzun && ok === -12) k.ekle(c.klarnet(m + ok + 1, 0.05, 0.45), bas - 0.05, g * 0.6, yer); k.ekle(c.klarnet(m + ok, d * V * 0.97, guc(uzun ? 0.94 : 0.78) * dalga(t), uzun ? -0.6 : 0), bas, g, yer); } };
  const kem = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) k.ekle(c.keman(m + ok, d * V * 0.99, guc(d >= 2 ? 1 : 0.84) * dalga(t), d >= 3 ? -0.9 : -0.25), el(t * V, 0.012), g, yer); };
  /** Ay çınlaması: üçgen zil gibi. */
  const cin = (f, v = 1, sn = 1.4) => c.uret(sn, (t) => ([[1, 1], [2.41, 0.4], [4.2, 0.2]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (3 + i * 4)), 0)) * 0.3 * v * Math.min(1, t / 0.004));

  function sakin(k) {
    klar(k, E1, 0.82, -0.14); kem(k, E2, 0.86, 0.18); klar(k, KARSI2, 0.4, -0.3, 0);
    for (const [t, m, d] of E3) { k.ekle(c.kutu(m, 0.8, 1.9), el(t * V, 0.01), 0.42, 0.1); k.ekle(c.kanun(m - 12, d * V * 1.3, guc(0.86)), el(t * V, 0.01), 0.72, 0.22); } kem(k, E3, 0.42, -0.24);
    klar(k, E4.filter(([t]) => t < 168), 0.84, -0.14, 0); kem(k, E4.filter(([t]) => t >= 168), 0.84, 0.16); klar(k, E4.filter(([t]) => t >= 168), 0.5, -0.2); for (const [t, m, d] of E4) if (d >= 2) k.ekle(c.fagot(m - 12, d * V * 0.6, guc(0.6)), el(t * V, 0.01), 0.26, 0.2);
    klar(k, E5, 0.8, -0.16); kem(k, E5, 0.5, 0.2); kem(k, KARSI, 0.44, 0.34, 0);
    kem(k, E6, 0.82, 0.16); klar(k, KARSI6, 0.5, -0.22, 0); for (const [t, m] of E6.filter(([, , d]) => d >= 4)) k.ekle(c.kutu(m, 0.7, 1.6), el(t * V, 0.01), 0.3, 0.3);
    SIRA.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], b = i * 6, ay = (i >= 16 && i < 24) || i >= 40, hic = i >= 24 && i < 32, hep = i >= 32 && i < 40;
      k.ekle(c.bas(alt(i % 2 ? bes : kok), V * 2.6, guc(ay ? 0.92 : 1)), el(b * V, 0.008), 0.76); if (i % 4 === 3) k.ekle(c.bas(alt(AKOR[SIRA[(i + 1) % OLCU]][0]) - 1, V * 1.1, 0.55), el((b + 5) * V, 0.008), 0.5);
      // Bom, pa, pa: ikinci vuruş hafifçe öne kaçar, İstanbul valsi gibi.
      if (!ay) for (const [v, s] of [[1.92, 0.7], [4, 0.52]]) { const y = guc(s, 0.18); us.forEach((m, j) => k.ekle(c.piyano(n(m), V * (hic ? 0.8 : 1.3), y), el((b + v) * V, 0.008) + j * 0.007, 0.32, 0.22)); }
      else { [...us, ...us].forEach((m, j) => k.ekle(c.kanun(n(m) + (j > 2 ? 12 : 0), V * 1.8, guc(j % 3 ? 0.42 : 0.56)), el((b + j) * V, 0.006), 0.38, -0.3 + j * 0.1)); us.forEach((m) => k.ekle(c.akordeon(n(m), V * 5.8, 0.4), b * V, 0.1, -0.4)); }
      if (hep || (i >= 8 && i < 16)) us.forEach((m, j) => k.ekle(c.yayli(n(m), V * 6, hep ? 0.5 : 0.34), b * V, 0.17, j * 0.4 - 0.4));
      for (const [v, s] of [[2, 0.62], [4, 0.44]]) k.ekle(c.firca(0.16, guc(ay ? s * 0.95 : s, 0.25)), el((b + v) * V, 0.008), 0.36, -0.3); if (ay) for (const [v, s] of [[1.92, 0.6], [4, 0.46]]) us.slice(1).forEach((m, j) => k.ekle(c.piyano(n(m), V * 1.2, guc(s, 0.18)), el((b + v) * V, 0.008) + j * 0.007, 0.26, 0.22)); k.ekle(c.dum(guc(ay ? 0.32 : 0.38)), el(b * V), 0.46); if (hic || ay) for (const v of ay ? [2, 5] : [2, 3, 5]) k.ekle(c.tek(guc(0.24, 0.3), 0.85), el((b + v) * V), 0.42, 0.15);
      if (i % 4 === 0) k.ekle(cin(1318, 0.5), el(b * V), 0.17, i % 8 ? 0.5 : -0.5); if (ay && i % 2) k.ekle(cin(1568, 0.35), (b + 3) * V, 0.15, 0.6);
    });
    for (const [i, us] of [[7, 'G3 Bb3 D4 G4 Bb4 D5'], [15, 'D3 F3 Bb3 D4 F4 Bb4'], [23, 'D3 F#3 A3 C4 D4 F#4'], [31, 'D3 F#3 A3 D4 F#4 A4'], [47, 'G3 Bb3 D4 G4 Bb4 D5']]) us.split(' ').forEach((m, j) => k.ekle(c.kanun(n(m), 0.6, 0.42 + j * 0.05), (i * 6 + 3 + j * 0.5) * V, 0.46, 0.28));
  }

  // Eldiven geçmiş halkaların başındayken: titreyen yaylı, ince ince çınlayan arp; tehdit değil, tutulmuş nefes.
  function nefes(k) {
    SIRA.forEach((a, i) => {
      const [kok, , us] = AKOR[a], b = i * 6; us.forEach((m, j) => k.ekle(c.yayli(n(m) + 12, V * 6.1, 0.5), b * V, 0.22, j * 0.45 - 0.45)); k.ekle(c.timpani(alt(kok) - 12, guc(0.4)), b * V, 0.36);
      for (let v = 0; v < 6; v++) k.ekle(c.kanun(n(us[[0, 1, 2, 1, 2, 0][v]]) + 12, 0.16, guc(v % 3 ? 0.42 : 0.6)), el((b + v) * V, 0.005), 0.42, [-0.6, 0, 0.6][v % 3]); k.ekle(cin([1175, 1397, 1568][i % 3], 0.5, 0.9), (b + 4) * V, 0.17, i % 2 ? 0.6 : -0.6);
    });
  }

  // Kaçış: aynı vals koşar adım. Her sekiz ölçüde yarım ya da bir ses yükselir, altında viyolonsel gibi fagot ve bas yuvarlanır.
  function kacis(k) {
    const G = ezgi('G4:1 Bb4:1 D5:1 G5:1 D5:1 Bb4:1  G5:2 F#5:1 G5:1 A5:1 G5:1  F5:1 Eb5:1 D5:1 C5:1 D5:1 Eb5:1  D5:4 r:2  A4:1 C5:1 Eb5:1 A5:1 Eb5:1 C5:1  A5:2 G5:1 A5:1 Bb5:1 A5:1  G5:1 F#5:1 Eb5:1 D5:1 C5:1 A4:1  G4:4 r:2');
    const K = 'Gm Gm Cm Gm Cm D7 D7 Gm'.split(' '), KAY = [0, 0, 1, 2, 3, 5, 0], z = (b) => b * VK;
    for (let i = 0; i < OLCUK; i++) {
      const b = i * 6, p = Math.floor(i / 8), y = KAY[p], [kok, bes, us] = AKOR[K[i % 8]], hepsi = p >= 4, kem2 = p % 2 === 1, hiz = 0.9 + 0.03 * p;
      for (const [t, m, d] of G.filter(([t]) => Math.floor(t / 6) === i % 8)) { const x = el(z(b + (t % 6)), 0.004), s = guc(t % 3 === 0 ? 1.04 : 0.82) * hiz; if (!kem2 || hepsi) k.ekle(c.klarnet(m - 12 + y, d * VK * 0.88, s), x, 0.6, -0.2); if (kem2 || hepsi) k.ekle(c.keman(m - (p === 5 ? 12 : 0) + y - (m + y > 81 ? 12 : 0), d * VK * 0.9, s), x, 0.5, 0.2); if (d >= 2) k.ekle(c.kanun(m - 12 + y, d * VK, s), x, 0.4, 0.34); }
      for (const [v, m, s] of [[0, kok, 1.1], [2, bes, 0.7], [3, kok, 0.95], [5, bes, 0.7]]) { k.ekle(c.bas(alt(m) + y, VK * 1.4, guc(s) * hiz), z(b + v), 0.76); k.ekle(c.fagot(alt(m) + y, VK * 1.1, guc(0.8 * s)), z(b + v), 0.32, 0.1); }
      for (const v of [1, 2, 4, 5]) us.forEach((m, j) => k.ekle(c.piyano(n(m) + y, VK * 0.6, guc(v % 3 === 1 ? 0.74 : 0.56)), el(z(b + v), 0.003) + j * 0.004, 0.27, 0.15));
      k.ekle(c.dum(guc(1)), z(b), 0.55); k.ekle(c.dum(guc(0.6)), z(b + 3), 0.46); k.ekle(c.timpani(alt(kok) - 12 + y, guc(0.6)), z(b), 0.44); for (const v of [2, 5]) k.ekle(c.tek(guc(0.4, 0.2), 0.9), z(b + v), 0.44, 0.2); for (const v of [1, 4]) k.ekle(c.firca(0.06, guc(0.7)), z(b + v), 0.4, -0.3);
      us.forEach((m, j) => k.ekle(c.yayli(n(m) + y, VK * 6.05, 0.66 * hiz), z(b), 0.28, j * 0.4 - 0.4)); if (i % 2 === 0) k.ekle(cin(1318, 0.6, 0.6), z(b), 0.16, i % 4 ? 0.6 : -0.6);
      if (i % 8 === 7) us.forEach((m, j) => { for (const v of [3, 4, 5]) k.ekle(c.pirinc(n(m) + y, v === 5 ? 0.2 : 0.09, 0.8), z(b + v), 0.2, j * 0.3 - 0.3); });
    }
  }
  return { sakin6: [SURE6, sakin, 0.2], eldiven6: [SURE6, nefes, 0.24], kacis6: [SURE6K, kacis, 0.12] };
}

export const sesler6 = ({ c, n, TEK }) => {
  const celik = (sn, f, v, hiz = 3) => c.uret(sn, (t) => [[1, 1], [2.76, 0.42], [5.4, 0.22]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (hiz + i * 3)), 0) * 0.4 * v * Math.min(1, t / 0.002));
  return {
    tuttu: TEK(0.4, (k) => { k.ekle(c.tek(0.45, 0.8), 0); k.ekle(celik(0.3, 392, 0.4, 9), 0); k.ekle(c.hisirti(0.12, 900, 300, 0.4), 0.01); }, 0.14),
    birakti: TEK(0.4, (k) => { k.ekle(c.hisirti(0.26, 500, 1700, 0.7, 1.6), 0); k.ekle(celik(0.3, 523, 0.25, 8), 0); }, 0.16),
    savruldu: TEK(1, (k) => { k.ekle(c.hisirti(0.36, 420, 2900, 1, 1.4), 0); ['G5', 'Bb5', 'D6'].forEach((m, i) => k.ekle(c.kutu(n(m), 0.6, 0.7), 0.03 + i * 0.055, 0.5)); }, 0.26),
    telBitti: TEK(0.6, (k) => { k.ekle(celik(0.5, 330, 0.8, 6), 0); k.ekle(c.tek(0.6, 0.6), 0); k.ekle(c.hisirti(0.2, 600, 1800, 0.6), 0.04); }, 0.2),
    sapkaTakildi: TEK(0.9, (k) => { k.ekle(celik(0.8, 988, 0.7, 4), 0); k.ekle(celik(0.6, 1318, 0.5, 5), 0.09); k.ekle(c.tek(0.25, 1.2), 0); }, 0.24),
    ayrildi: TEK(1.8, (k) => { k.ekle(celik(1.6, 1175, 0.7, 2.2), 0); k.ekle(celik(1.5, 1568, 0.6, 2.4), 0.14); ['D5', 'G5', 'Bb5', 'D6'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.5, 0.6), 0.1 + i * 0.08, 0.5)); }, 0.32),
    perdeAcildi: TEK(1.1, (k) => { for (let i = 0; i < 7; i++) k.ekle(celik(0.4, [880, 1047, 784, 1175, 932, 1318, 988][i], 0.4, 8), i * 0.095, 0.7, i % 2 ? 0.4 : -0.4); k.ekle(c.hisirti(0.5, 900, 2200, 0.35), 0.05); }, 0.22),
    esner: TEK(1.1, (k) => { k.ekle(c.fagot(n('D3'), 0.62, 0.9, 7), 0); k.ekle(c.hisirti(0.5, 900, 300, 0.35), 0.35); }, 0.18),
    ayna: TEK(1.8, (k) => { ['G5', 'A5', 'D6', 'G6'].forEach((m, i) => k.ekle(celik(1.4, 440 * 2 ** ((n(m) - 69) / 12), 0.35, 2.4), i * 0.07, 0.6, i * 0.3 - 0.45)); k.ekle(c.hisirti(0.7, 3000, 6000, 0.3), 0); }, 0.34),
  };
};
