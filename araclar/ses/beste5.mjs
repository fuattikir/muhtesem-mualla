// 5. bölümün müziği: "Üç Bardak". La üzerinde kürdi, 7/8 (2+2+3). Ezgi iki ölçüde bir çalgı değiştirir: klarnet, keman, arp; bardaklar gibi elden ele geçer.
// Süreler sekizlik cinsindendir. 32 ölçü, dört ayrı bölüm: A B A' C. Karıştırma katmanı aynı akorlarla sakin parçanın üstüne biner.
const V = 0.2, OLCU = 32, VK = 0.134, OLCUK = 40;
export const SURE5 = OLCU * 7 * V, SURE5K = OLCUK * 7 * VK;

export function bolum5({ c, n, ezgi, el, guc }) {
  const AKOR = { Am: ['A2', 'E3', ['E3', 'A3', 'C4']], F: ['F2', 'C3', ['F3', 'A3', 'C4']], Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], C: ['C3', 'G2', ['E3', 'G3', 'C4']], Dm: ['D3', 'A2', ['F3', 'A3', 'D4']], G: ['G2', 'D3', ['G3', 'B3', 'D4']], E: ['E3', 'B2', ['E3', 'G#3', 'D4']], Bb: ['Bb2', 'F3', ['F3', 'Bb3', 'D4']] };
  const SIRA = 'Am F Gm C F Dm Gm Am  C Am Dm G C F Dm E  Am F Gm C F Dm Gm Am  E E Am Am Dm E Dm E'.split(/\s+/);
  const A = ezgi('E5:2 D5:1 C5:1 D5:3  C5:2 Bb4:2 A4:3  D5:2 C5:1 Bb4:1 C5:3  Bb4:2 A4:2 G4:3  A4:1 C5:1 D5:1 E5:1 F5:2 E5:1  D5:2 E5:1 D5:1 C5:3  Bb4:2 C5:1 D5:1 C5:1 Bb4:1 G4:1  A4:6 r:1');
  const B = ezgi('G5:2 E5:2 F5:3  E5:2 D5:2 C5:3  F5:2 D5:2 E5:3  D5:2 C5:2 B4:3  C5:1 D5:1 E5:1 F5:1 G5:3  A5:2 G5:2 E5:3  F5:1 E5:1 D5:1 C5:1 D5:3  E5:6 r:1', 56);
  const A2 = ezgi('E5:2 D5:1 C5:1 D5:3  C5:2 Bb4:2 A4:3  D5:2 C5:1 Bb4:1 C5:3  Bb4:2 A4:2 G4:3  A4:1 C5:1 D5:1 E5:1 F5:2 G5:1  A5:2 G5:1 F5:1 E5:3  D5:2 E5:1 F5:1 E5:1 D5:1 Bb4:1  A4:6 r:1', 112);
  const CC = ezgi('E4:1 F4:1 G#4:1 A4:1 B4:2 A4:1  G#4:2 F4:2 E4:3  A4:1 B4:1 C5:1 D5:1 E5:2 D5:1  C5:2 B4:2 A4:3  D5:2 C5:1 B4:1 C5:3  B4:2 A4:2 G#4:3  A4:1 B4:1 C5:1 B4:1 A4:1 G#4:1 F4:1  E4:5 r:2', 168);
  const KARSI = ezgi('A4:4 C5:3  A4:4 F4:3  Bb4:4 D5:3  G4:7  C5:4 A4:3  F4:4 A4:3  G4:4 Bb4:3  E4:6 r:1', 112);
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0), ara = (l, b0, b1) => l.filter(([t]) => t >= b0 * 7 && t < b1 * 7);
  const klar = (k, l, g, yer) => { for (const [t, m, d] of l) { const uzun = d >= 3, bas = el(t * V, 0.009) + (uzun ? 0.012 : 0), yuk = (0.78 + 0.22 * Math.sin((Math.PI * (t % 28)) / 28)) * (t % 7 === 0 ? 1.06 : 1); if (uzun) k.ekle(c.klarnet(m - 11, 0.05, 0.5), bas - 0.055, g * 0.7, yer); k.ekle(c.klarnet(m - 12, d * V * 0.97, guc(uzun ? 0.95 : 0.78) * yuk, uzun ? -0.7 : 0), bas, g, yer); } };
  const kem = (k, l, g, yer) => { for (const [t, m, d] of l) k.ekle(c.keman(m, d * V * 0.99, guc(d >= 2 ? 1 : 0.82), d >= 3 ? -0.8 : -0.2), el(t * V, 0.012), g, yer); };
  const arp = (k, l, g, yer) => { for (const [t, m, d] of l) { k.ekle(c.kanun(m, d * V * 1.4, guc(0.84)), el(t * V, 0.01), g, yer); if (d >= 3) k.ekle(c.kanun(m - 12, d * V, 0.5), el((t + 1) * V, 0.01), g * 0.7, -yer); } };
  /** Bakır bardağın uzaktan çınlaması. */
  const cin = (f, v = 1, sn = 1.1) => c.uret(sn, (t) => ([[1, 1], [2.76, 0.42], [5.4, 0.2]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (4 + i * 4)), 0)) * 0.3 * v * Math.min(1, t / 0.004));

  function sakin(k) {
    klar(k, ara(A, 0, 2), 0.8, -0.14); kem(k, ara(A, 2, 4), 0.66, 0.2); arp(k, ara(A, 4, 6), 0.8, 0.24); klar(k, ara(A, 6, 8), 0.76, -0.14); kem(k, ara(A, 6, 8), 0.36, 0.26);
    kem(k, ara(B, 8, 12), 0.68, 0.2); klar(k, ara(B, 12, 14), 0.74, -0.14); kem(k, ara(B, 14, 16), 0.66, 0.2); arp(k, ara(B, 8, 16).filter(([t]) => t % 7 === 0).map(([t, m, d]) => [t, m - 12, d + 1]), 0.4, -0.3);
    kem(k, ara(A2, 16, 18), 0.66, 0.2); arp(k, ara(A2, 18, 20), 0.8, 0.24); klar(k, ara(A2, 20, 24), 0.8, -0.14); kem(k, ara(KARSI, 20, 24), 0.4, 0.28);
    arp(k, ara(CC, 24, 26), 0.82, 0.24); klar(k, ara(CC, 26, 28), 0.76, -0.14); kem(k, ara(CC, 28, 30), 0.66, 0.2); klar(k, ara(CC, 30, 32), 0.7, -0.14); arp(k, ara(CC, 30, 32), 0.44, 0.24);
    SIRA.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], b = i * 7, B2 = i >= 8 && i < 16;
      k.ekle(c.bas(alt(kok), V * 3.4, guc(1)), el(b * V, 0.008), 0.72); k.ekle(c.bas(alt(bes), V * 2.5, guc(0.84)), el((b + 4) * V, 0.008), 0.68); if (i % 4 === 3) k.ekle(c.bas(alt(AKOR[SIRA[(i + 1) % OLCU]][0]) - 1, V * 0.8, 0.6), el((b + 6) * V, 0.008), 0.56);
      for (const [v, s] of [[2, 0.62], [5, 0.7]]) { const y = guc(s, 0.2); us.forEach((m, j) => k.ekle(c.piyano(n(m), V * 1.2, y), el((b + v) * V, 0.008) + j * 0.009, 0.3, 0.22)); }
      if (B2) us.forEach((m) => k.ekle(c.akordeon(n(m), V * 6.6, 0.5), b * V, 0.13, -0.4)); else if (i >= 24) us.forEach((m, j) => k.ekle(c.yayli(n(m), V * 7, 0.42), b * V, 0.15, j * 0.4 - 0.4));
      for (const [v, s, d] of [[0, 0.4, 0.2], [2, 0.7, 0.16], [4, 0.45, 0.12], [5, 0.75, 0.2]]) k.ekle(c.firca(d, guc(s, 0.25)), el((b + v) * V, 0.008), 0.38, -0.3);
      k.ekle(c.dum(guc(0.45)), el(b * V), 0.48); k.ekle(c.tek(guc(0.2, 0.3), 0.8), el((b + 2) * V), 0.4, 0.15); k.ekle(c.dum(guc(0.3)), el((b + 4) * V), 0.46); k.ekle(c.tek(guc(0.22, 0.3), 0.85), el((b + 5) * V), 0.4, 0.15);
      if (i % 2) k.ekle(cin([880, 988, 784][i % 3], 0.5), el((b + 4) * V), 0.16, i % 4 === 1 ? 0.5 : -0.5);
    });
    for (const [i, us] of [[7, 'E3 G3 C4 E4 G4 C5'], [15, 'E3 G#3 B3 D4 E4 G#4'], [23, 'E3 G#3 B3 D4 E4 G#4'], [31, 'E3 G3 A3 C4 E4 A4']]) us.split(' ').forEach((m, j) => k.ekle(c.kanun(n(m), 0.5, 0.44 + j * 0.05), (i * 7 + 4 + j * 0.5) * V, 0.46, 0.28));
  }

  // Bardaklar karışırken: tıkırdayan arp, titreyen yaylı, elden ele geçen çınlamalar.
  function karistir(k) {
    SIRA.forEach((a, i) => {
      const [kok, , us] = AKOR[a], b = i * 7; us.forEach((m, j) => k.ekle(c.yayli(n(m) + 12, V * 7.1, 0.5), b * V, 0.24, j * 0.45 - 0.45)); k.ekle(c.timpani(alt(kok) - 12, guc(0.5)), b * V, 0.4); k.ekle(c.timpani(alt(kok) - 12, guc(0.3)), (b + 4) * V, 0.36);
      for (let v = 0; v < 14; v++) { k.ekle(c.kanun(n(us[[0, 1, 2, 1][v % 4]]) + 12, 0.12, guc(v % 4 ? 0.46 : 0.66)), el((b + v / 2) * V, 0.005), 0.46, [-0.6, 0, 0.6][v % 3]); if (v % 2 === 0) k.ekle(c.tek(guc(0.2, 0.3), 1.2), el((b + v / 2) * V, 0.004), 0.34, [0.5, -0.5][(v / 2) % 2]); }
      for (const [v, f] of [[0, 784], [2, 988], [4, 1175]]) k.ekle(cin(f, 0.7, 0.8), (b + v) * V, 0.2, [-0.7, 0, 0.7][v / 2]);
    });
  }

  // Kaçış: mi üzerinde hicaz, aynı 7/8 ama koşar adım. Ezgi yine elden ele geçer; son sekiz ölçüde hepsi birlikte.
  function kacis(k) {
    const G = ezgi('E5:1 F5:1 G#5:1 F5:1 E5:1 D5:1 B4:1  C5:1 D5:1 E5:1 D5:1 C5:1 B4:1 A4:1  B4:1 C5:1 D5:1 C5:1 B4:1 A4:1 G#4:1  A4:1 B4:1 G#4:1 F4:1 E4:3'), K = ['E', 'Am', 'Dm', 'E'], KAY = [0, 0, 3, 0, 5], z = (b) => b * VK;
    for (let i = 0; i < OLCUK; i++) {
      const b = i * 7, p = Math.floor(i / 8), y = KAY[p] - (KAY[p] === 5 ? 0 : 0), [kok, bes, us] = AKOR[K[i % 4]], hepsi = p === 4, kim = Math.floor(i / 2) % 3, hiz = 0.92 + 0.04 * p;
      for (const [t, m, d] of G.filter(([t]) => Math.floor(t / 7) === i % 4)) { const x = el(z(b + (t % 7)), 0.004), s = guc(t % 7 === 0 || t % 7 === 4 ? 1.05 : 0.82) * hiz; if (kim === 0 || hepsi) k.ekle(c.klarnet(m - 12 + y, d * VK * 0.86, s), x, 0.62, -0.2); if (kim === 1 || hepsi) k.ekle(c.keman(m + y - (m + y > 81 ? 12 : 0), d * VK * 0.88, s), x, 0.56, 0.2); if (kim === 2) { k.ekle(c.pirinc(m - 12 + y, d * VK * 0.8, s * 0.7), x, 0.22, 0.05); k.ekle(c.kanun(m + y, d * VK, s), x, 0.6, 0.3); k.ekle(c.kanun(m - 12 + y, d * VK, s), x, 0.44, -0.2); } }
      for (const [v, m, s] of [[0, kok, 1.1], [2, bes, 0.85], [4, kok, 1], [6, bes, 0.7]]) { k.ekle(c.bas(alt(m) + y, VK * 1.5, guc(s) * hiz), z(b + v), 0.78); k.ekle(c.fagot(alt(m) + y, VK * 1.2, guc(0.8 * s)), z(b + v), 0.34, 0.1); }
      for (const v of [1, 3, 5, 6]) us.forEach((m, j) => k.ekle(c.piyano(n(m) + y, VK * 0.6, guc(0.72)), el(z(b + v), 0.003) + j * 0.004, 0.26, 0.15));
      for (const [v, s] of [[0, 1], [4, 0.8]]) { k.ekle(c.dum(guc(s)), z(b + v), 0.56); k.ekle(c.timpani(alt(kok) - 12 + y, guc(0.7 * s)), z(b + v), 0.46); } for (const v of [2, 5, 6]) k.ekle(c.tek(guc(0.42, 0.2), 0.9), z(b + v), 0.46, 0.2); for (const v of [1, 3]) k.ekle(c.firca(0.06, guc(0.7)), z(b + v), 0.42, -0.3);
      us.forEach((m, j) => k.ekle(c.yayli(n(m) + y, VK * 7.05, 0.7 * hiz), z(b), 0.28, j * 0.4 - 0.4)); k.ekle(cin([988, 1175, 784][kim], 0.8, 0.5), z(b + 4), 0.2, [-0.6, 0.6, 0][kim]);
      if (i % 4 === 3) us.forEach((m, j) => { for (const v of [4, 5, 6]) k.ekle(c.pirinc(n(m) + y, v === 6 ? 0.2 : 0.1, 0.9), z(b + v), 0.26, j * 0.3 - 0.3); });
    }
  }
  return { sakin5: [SURE5, sakin, 0.16], eldiven5: [SURE5, karistir, 0.2], kacis5: [SURE5K, kacis, 0.11] };
}

export const sesler5 = ({ c, n, TEK }) => {
  const bakir = (sn, f, v, hiz = 3) => c.uret(sn, (t) => [[1, 1], [2.76, 0.5], [5.4, 0.28], [8.9, 0.14]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (hiz + i * 3)), 0) * 0.4 * v * Math.min(1, t / 0.002));
  return {
    bardagaGirdi: TEK(0.6, (k) => { k.ekle(c.supurme(720, 150, 0.16, 0.8, 0.8), 0); k.ekle(bakir(0.55, 330, 0.6, 6), 0.02); k.ekle(c.hisirti(0.12, 1800, 500, 0.6), 0); }, 0.2),
    bardaktanCikti: TEK(0.8, (k) => { k.ekle(c.supurme(190, 980, 0.12, 1, 0.7), 0); k.ekle(bakir(0.75, 440, 0.8, 4), 0.01); k.ekle(c.hisirti(0.2, 700, 3000, 0.8), 0.02); k.ekle(c.kanun(n('E5'), 0.2, 0.6), 0.05); k.ekle(c.kanun(n('A5'), 0.3, 0.6), 0.1); }, 0.2),
    sapkaGecti: TEK(0.7, (k) => { k.ekle(bakir(0.4, 880, 0.5, 8), 0); k.ekle(bakir(0.6, 1175, 0.6, 6), 0.13); k.ekle(c.hisirti(0.16, 900, 2800, 0.5), 0.08); }, 0.2),
    yildizGirdi: TEK(0.8, (k) => { ['E5', 'A5', 'C6'].forEach((m, i) => k.ekle(c.kutu(n(m), 0.7, 0.6), i * 0.09, 0.7)); k.ekle(bakir(0.6, 262, 0.4, 5), 0.02); }, 0.22),
    bardakKaydi: TEK(0.5, (k) => { k.ekle(c.hisirti(0.34, 500, 1400, 0.8, 1.2), 0); k.ekle(bakir(0.4, 294, 0.3, 7), 0.02); k.ekle(c.tek(0.35, 0.6), 0.34); }, 0.14),
    bildi: TEK(1.1, (k) => { ['A4', 'C5', 'E5', 'A5'].forEach((m, i) => { k.ekle(c.kanun(n(m), 0.4, 0.8), i * 0.07, 0.7); k.ekle(c.kutu(n(m) + 12, 0.6, 0.8), i * 0.07, 0.5); }); k.ekle(bakir(1, 440, 0.6), 0.02); }, 0.25),
    bilemedi: TEK(0.8, (k) => { k.ekle(bakir(0.5, 196, 0.8, 7), 0); k.ekle(c.fagot(n('E3'), 0.14, 1, 2), 0.14); k.ekle(c.fagot(n('Bb2'), 0.28, 1, -3), 0.31); }, 0.16),
    puf: TEK(0.4, (k) => { k.ekle(c.hisirti(0.3, 1500, 300, 1, 0.8), 0); k.ekle(c.supurme(260, 110, 0.16, 0.4), 0); }, 0.12),
    hatira: TEK(2.2, (k) => { [['A5', 0], ['C6', 0.22], ['E6', 0.44], ['D6', 0.8], ['C6', 1.02]].forEach(([m, t]) => k.ekle(c.kutu(n(m), 0.75, 1.2), t, 0.7)); k.ekle(c.keman(n('A4'), 1.3, 0.5, -0.5), 0.4, 0.4); }, 0.34),
    halka: TEK(1.6, (k) => { k.ekle(bakir(1.5, 1318, 0.7, 2.4), 0); k.ekle(bakir(1.4, 1760, 0.4, 3), 0.035); k.ekle(c.tek(0.3, 1.6), 0); }, 0.3),
  };
};
