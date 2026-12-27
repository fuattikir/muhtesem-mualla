// 9. bölümün müziği: "Yarım Kalan". Sol nihavent kanto; ezgi baştan sona klarnetin.
// Mualla bölününce klarnet susar: ezgi, bacakların tıkırtısı gibi tahta çubuklara ve fagota geçer.
// Süreler sekizlik cinsindendir.
const V = 0.184, OLCU = 32, VK = 0.15, OLCUK = 24;
export const SURE9 = OLCU * 8 * V, SURE9K = OLCUK * 8 * VK;

export function bolum9({ c, n, ezgi, el, guc }) {
  const AKOR = { Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], D7: ['D3', 'A2', ['F#3', 'A3', 'C4']], Cm: ['C3', 'G2', ['Eb3', 'G3', 'C4']], Bb: ['Bb2', 'F3', ['F3', 'Bb3', 'D4']], F: ['F2', 'C3', ['F3', 'A3', 'C4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']] };
  const A = 'D5:2 D5:1 Eb5:1 D5:2 Bb4:2  C5:1 Bb4:1 A4:2 G4:3 r:1  Eb5:2 Eb5:1 F5:1 Eb5:2 C5:2  D5:1 C5:1 Bb4:2 D5:3 r:1  G5:3 F5:1 Eb5:2 C5:2  F5:3 Eb5:1 D5:2 Bb4:2  C5:1 D5:1 Eb5:1 C5:1 A4:2 F#4:2  G4:6 r:2';
  const A2 = 'D5:2 D5:1 Eb5:1 D5:2 Bb4:2  C5:1 Bb4:1 A4:2 G4:3 r:1  Eb5:2 Eb5:1 F5:1 Eb5:2 C5:2  D5:1 Eb5:1 F5:2 D5:3 r:1  G5:3 A5:1 Bb5:2 G5:2  F5:3 Eb5:1 D5:2 Bb4:2  A4:1 Bb4:1 C5:1 Eb5:1 D5:2 F#4:2  G4:6 r:2';
  // Orta: aynı motif, güneşli yüzüyle; si bemol majörde başlar, sola geri döner.
  const B = 'F5:2 F5:1 G5:1 F5:2 D5:2  Eb5:1 D5:1 C5:2 A4:3 r:1  G5:2 G5:1 A5:1 G5:2 Eb5:2  F5:1 Eb5:1 D5:2 Bb4:3 r:1  G5:3 F5:1 Eb5:2 G5:2  D5:3 C5:1 Bb4:2 D5:2  C5:2 Eb5:1 D5:1 C5:2 Eb5:2  D5:3 C5:1 A4:2 F#4:2';
  const A3 = 'D5:2 D5:1 Eb5:1 D5:2 Bb4:2  C5:1 D5:1 C5:1 Bb4:1 G4:3 r:1  Eb5:2 Eb5:1 F5:1 Eb5:2 C5:2  D5:1 F5:1 Eb5:1 C5:1 Bb4:3 r:1  G5:3 A5:1 Bb5:2 G5:2  F5:3 Eb5:1 D5:2 Bb4:2  C5:1 D5:1 Eb5:1 C5:1 A4:2 F#4:2  G4:2 D5:2 G5:3 r:1';
  /** Kemanın ezginin altındaki sıcak zemini. */
  const KARSI = [...ezgi('Bb4:8  G4:8  C5:8  Bb4:8  G4:8  F4:4 Bb4:4  A4:8  Bb4:6 r:2', 64), ...ezgi('D5:8  C5:6 r:2  C5:8  D5:6 r:2  Bb4:8  G4:8  G4:8  F#4:8', 128), ...ezgi('Bb4:4 D5:4  A4:4 Bb4:4  G4:4 C5:4  Bb4:8  C5:4 G4:4  D5:4 F4:4  F#4:4 A4:4  Bb4:6 r:2', 192)];
  const UST = [...ezgi(A), ...ezgi(A2, 64), ...ezgi(B, 128), ...ezgi(A3, 192)], SIRA = 'Gm Gm Cm Gm Cm Bb D7 Gm  Gm Gm Cm Bb Cm Bb D7 Gm  Bb F Cm Bb Eb Gm Cm D7  Gm Gm Cm Bb Cm Bb D7 Gm'.split(/\s+/);
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0), ara = (l, b0, b1) => l.filter(([t]) => t >= b0 * 8 && t < b1 * 8);
  const klar = (k, l, g, yer) => { for (const [t, m, d] of l) { const uzun = d >= 3, bas = el(t * V, 0.009) + (uzun ? 0.012 : 0), yuk = (0.8 + 0.2 * Math.sin((Math.PI * (t % 32)) / 32)) * (t % 8 === 0 ? 1.06 : 1); if (uzun) k.ekle(c.klarnet(m - 11, 0.05, 0.5), bas - 0.055, g * 0.7, yer); k.ekle(c.klarnet(m - 12, d * V * 0.98, guc(uzun ? 0.95 : 0.8) * yuk, uzun ? -0.7 : 0), bas, g, yer); } };
  const kem = (k, l, g, yer, okt = 0) => { for (const [t, m, d] of l) k.ekle(c.keman(m + okt, d * V * 1.02, guc(d >= 2 ? 1 : 0.84), d >= 3 ? -0.8 : -0.2), el(t * V, 0.012), g, yer); };
  const cek = (k, l, g, yer) => { for (const [t, m, d] of l) k.ekle(c.kanun(m - 12, d * V * 1.3, guc(0.8)), el(t * V, 0.01), g, yer); };
  /** Tahta çubuklu küçük çalgı: bacakların tıkırtısı ezgi olur. */
  const cubuk = (m, v = 1) => { const f = 440 * 2 ** ((m - 69) / 12); return c.uret(0.3, (t) => (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 17) + 0.34 * Math.sin(2 * Math.PI * f * 3.93 * t) * Math.exp(-t * 46) + 0.12 * Math.sin(2 * Math.PI * f * 9.2 * t) * Math.exp(-t * 90)) * 0.42 * v * Math.min(1, t / 0.0015)); };
  const ritim = (k, i, g) => { const z = i * 8 * V; k.ekle(c.dum(guc(0.5)), el(z), 0.48 * g); k.ekle(c.dum(guc(0.34)), el(z + 4 * V), 0.46 * g); for (const [v, s] of [[2, 0.24], [6, 0.28], [7, 0.13]]) k.ekle(c.tek(guc(s, 0.25), 0.8), el(z + v * V), 0.42 * g, 0.15); for (const [v, s, d] of [[0, 0.32, 0.18], [2, 0.7, 0.15], [4, 0.36, 0.14], [6, 0.74, 0.15], [7, 0.3, 0.08]]) k.ekle(c.firca(d, guc(s, 0.25)), el(z + v * V, 0.008), 0.36 * g, -0.3); };
  const zemin = (k, i, g) => { const [kok, bes, us] = AKOR[SIRA[i]], z = i * 8 * V, sonra = AKOR[SIRA[(i + 1) % OLCU]][0]; k.ekle(c.bas(alt(kok), V * 3.3, guc(1)), el(z, 0.008), 0.72 * g); k.ekle(c.bas(alt(bes), V * (i % 4 === 3 ? 1.8 : 3), guc(0.84)), el(z + 4 * V, 0.008), 0.68 * g); if (i % 4 === 3) k.ekle(c.bas(alt(sonra) - 1, V * 1.6, 0.62), el(z + 6 * V, 0.008), 0.58 * g); for (const [v, s] of [[2, 0.6], [6, 0.66]]) { const y = guc(s, 0.2); us.forEach((m, j) => k.ekle(c.piyano(n(m), V * 1.3, y), el(z + v * V, 0.008) + j * 0.009, 0.3 * g, 0.22)); } };
  /** Fagotun cümle arası şakası: ezgi durur, o iki adım atar. */
  const pom = (k, i, g) => { const [kok, bes] = AKOR[SIRA[i]]; for (const [v, m] of [[5, bes], [6, kok], [7, bes]]) k.ekle(c.fagot(alt(m), V * 0.7, guc(0.9), 0), el((i * 8 + v) * V, 0.006), g, 0.12); };

  function sakin(k) {
    // Ezgi baştan sona klarnette. Keman ikinci kıtada altına sıcak bir zemin serer, arp ortada seyrek seyrek parlar.
    klar(k, UST, 0.82, -0.12); kem(k, KARSI, 0.34, 0.26); cek(k, ara(UST, 16, 24).filter(([t]) => t % 8 === 0).map(([t, m, d]) => [t, m, d + 1]), 0.4, -0.3);
    for (const [i, us] of [[7, 'D4 G4 Bb4 D5'], [15, 'C4 Eb4 F4 A4']]) us.split(' ').forEach((m, j) => k.ekle(c.kanun(n(m), 0.5, 0.5 + j * 0.05), (i * 8 + 5.5 + j * 0.5) * V, 0.44, 0.28));
    for (let i = 0; i < OLCU; i++) { const us = AKOR[SIRA[i]][2], b = i >= 16 && i < 24; zemin(k, i, 1); ritim(k, i, 1); us.forEach((m, j) => k.ekle(c.yayli(n(m), V * 8, 0.4), i * 8 * V, b || i >= 24 ? 0.14 : 0.09, j * 0.4 - 0.4)); if ([1, 15, 23, 25].includes(i)) pom(k, i, 0.56);  }
  }
  // Bacaklar tek başına: ezgi tahta çubuklarda tıkırdar, fagot bir oktav altından paytak paytak izler, uzun notalarda ayaklar yerinde sayar.
  function yarim(k) {
    for (const [t, m, d] of UST) { const z = el(t * V, 0.006); if (t % 8 === 0) for (const [q, s] of [[-0.5, -2], [-0.25, -1]]) if (t > 0) k.ekle(cubuk(m + s, 0.6), z + q * V, 0.7, 0.05); k.ekle(cubuk(m, guc(1)), z, 0.8, 0.12); k.ekle(cubuk(m + 12, guc(0.4)), z, 0.5, 0.2); k.ekle(c.fagot(m - 24, Math.min(d, 2) * V * 0.62, guc(1), t % 4 ? 0 : 0.6), z, 0.72, -0.1); if (d >= 3) for (let q = 1; q < Math.min(d, 4) * 2; q++) k.ekle(cubuk(m + (q % 2 ? -5 : 0), guc(0.5)), el((t + q / 2) * V, 0.006), 0.6, q % 2 ? 0.3 : -0.1); }
    for (let i = 0; i < OLCU; i++) { zemin(k, i, 0.8); ritim(k, i, 0.6); for (let v = 0; v < 8; v++) k.ekle(c.tek(guc(v % 2 ? 0.2 : 0.36), v % 2 ? 1.5 : 1.2), el((i * 8 + v) * V, 0.006), 0.44, v % 2 ? 0.4 : -0.4); if (i % 2) pom(k, i, 0.9); const [kok, bes] = AKOR[SIRA[i]]; for (const [v, m] of [[0, kok], [4, bes]]) k.ekle(c.fagot(alt(m) - 12, V * 1.1, guc(1), -2), el((i * 8 + v) * V, 0.006), 0.8, -0.2); }
  }
  // Kovalamaca: aynı ezgi koşar adım. Altta hiç susmayan ağır adımlar; üçüncü bölümde yarım ses yarım ses tırmanır, sonda herkes birden, bir ton yukarıda.
  const K2 = 'G5:1 F5:1 Eb5:1 D5:1 Eb5:2 C5:2  F5:1 Eb5:1 D5:1 C5:1 D5:2 Bb4:2  Eb5:1 D5:1 C5:1 Bb4:1 C5:2 A4:2  D5:1 Eb5:1 F#5:1 A5:1 D5:4  G5:1 A5:1 Bb5:1 A5:1 G5:2 D5:2  Eb5:1 F5:1 G5:1 F5:1 Eb5:2 C5:2  A4:1 Bb4:1 C5:1 D5:1 Eb5:1 D5:1 C5:1 A4:1  G4:2 G5:2 G4:4';
  const SK = 'Gm Gm Cm Gm Cm Bb D7 Gm  Cm Bb Cm D7 Gm Cm D7 Gm'.split(/\s+/);
  function kovala(k) {
    const Z = (t) => t * VK, ses = (l, kay, kim, g = 1) => { for (const [t, m0, d] of l) { const m = m0 + kay, z = el(Z(t), 0.005), s = guc(t % 4 === 0 ? 1.05 : 0.86); if (kim.includes('k')) k.ekle(c.klarnet(m - 12, d * VK * 0.9, s), z, 0.68 * g, -0.18); if (kim.includes('s')) k.ekle(c.keman(m - (m > 81 ? 12 : 0), d * VK * 0.92, s), z, 0.5 * g, 0.22); if (kim.includes('f')) k.ekle(c.fagot(m - 24, d * VK * 0.8, s), z, 0.6 * g, 0.1); if (kim.includes('p')) k.ekle(c.pirinc(m - 12, d * VK * 0.85, s * 0.7), z, 0.2 * g, 0.05); } };
    ses(ezgi(A), 0, 'kf'); ses(ezgi(K2, 64), 0, 'ks'); ses(ezgi(A2, 128), 2, 'ksp', 1.05);
    for (let i = 0; i < OLCUK; i++) { const p = Math.floor(i / 8), y = p === 2 ? 2 : 0, [kok, bes, us] = AKOR[SK[p === 1 ? i : i % 8]], b = i * 8, g = [0.92, 0.97, 1.06][p];
      for (let v = 0; v < 4; v++) { const m = v % 2 ? alt(bes) + y : alt(kok) + y; k.ekle(c.bas(m, VK * 1.6, guc(1) * g), el(Z(b + 2 * v), 0.004), 0.74); k.ekle(c.fagot(m, VK * 1, guc(0.8) * g), Z(b + 2 * v), 0.24, 0.1); us.forEach((q, j) => k.ekle(c.piyano(n(q) + y, VK * 0.7, guc(0.68)), el(Z(b + 2 * v + 1), 0.004) + j * 0.004, 0.26, 0.2)); k.ekle(c.tek(guc(0.4, 0.2), 0.8), Z(b + 2 * v + 1), 0.42, 0.15); k.ekle(c.firca(0.07, guc(0.6)), Z(b + 2 * v + 1), 0.42, -0.3); }
      for (const [v, s] of [[0, 1.1], [3, 0.6], [4, 0.95], [7, 0.55]]) { k.ekle(c.timpani(alt(kok) - 12 + y, guc(s) * g), Z(b + v), 0.7); k.ekle(c.dum(guc(s) * g), Z(b + v), 0.56); }
      us.forEach((m, j) => k.ekle(c.yayli(n(m) + y, VK * 8.05, 0.72 * g), Z(b), 0.2, j * 0.4 - 0.4)); if (i % 4 === 0) for (const m of [31, 43]) k.ekle(c.pirinc(m + y, VK * 3.5, 0.95 * g), Z(b), 0.34); if (p === 2 || i % 4 === 3) us.forEach((m, j) => { for (const v of p === 2 && i % 4 !== 3 ? [2, 6] : [5, 6, 7]) k.ekle(c.pirinc(n(m) + y, 0.11, 0.85 * g), Z(b + v), 0.2, j * 0.3 - 0.3); }); }
  }
  return { sakin9: [SURE9, sakin, 0.2], eldiven9: [SURE9, yarim, 0.18], kacis9: [SURE9K, kovala, 0.15] };
}

export const sesler9 = ({ c, n, TEK }) => {
  const zil = (sn, f, v, hiz = 3) => c.uret(sn, (t) => [[1, 1], [2.4, 0.35], [4.1, 0.2]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (hiz + i * 3)), 0) * 0.4 * v * Math.min(1, t / 0.003));
  return {
    kutuyaGirdi: TEK(0.6, (k) => { k.ekle(c.tek(1, 0.3), 0.02); k.ekle(c.dum(0.9), 0.02, 0.8); k.ekle(c.tek(0.8, 0.36), 0.16); }, 0.3),
    testere9: TEK(0.36, (k) => { k.ekle(c.hisirti(0.28, 900, 2600, 1, 2.2), 0); for (let i = 0; i < 9; i++) k.ekle(c.tek(0.16, 0.55), 0.01 + i * 0.028, 0.6); }, 0.16),
    kutudanCikti: TEK(1, (k) => { k.ekle(c.tek(1, 0.32), 0); k.ekle(c.supurme(260, 980, 0.09, 1), 0.02); [['G4', 0.08], ['Bb4', 0.14], ['D5', 0.2], ['G5', 0.28]].forEach(([m, z]) => k.ekle(c.kutu(n(m), 0.7, 0.6), z, 0.6)); k.ekle(c.fagot(n('G3'), 0.12, 0.9), 0.36, 0.6); k.ekle(c.fagot(n('G2') + 12, 0.18, 0.9), 0.5, 0.6); }, 0.24),
    kesildi: TEK(0.8, (k) => { k.ekle(c.hisirti(0.2, 1100, 3200, 1.1, 2), 0); k.ekle(c.tek(0.8, 0.4), 0.03); k.ekle(c.supurme(820, 210, 0.34, 0.6, 1.2), 0.12); k.ekle(c.kutu(n('D5'), 0.4, 0.4), 0.14, 0.5); k.ekle(c.kutu(n('G#4'), 0.4, 0.4), 0.24, 0.5); }, 0.2),
    bolundu: TEK(0.6, (k) => { k.ekle(c.supurme(240, 900, 0.05, 1.1, 0.7), 0); k.ekle(c.hisirti(0.05, 1300, 500, 0.9), 0.02); k.ekle(c.kutu(n('B4'), 0.6, 0.5), 0.05, 0.6); k.ekle(c.kutu(n('F5'), 0.6, 0.5), 0.13, 0.6); }, 0.24),
    birlesti: TEK(0.7, (k) => { k.ekle(c.tek(1, 0.42), 0); k.ekle(c.tek(0.8, 0.6), 0.055); k.ekle(c.dum(0.6), 0.05, 0.7); ['G4', 'D5', 'G5'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.3, 0.8), 0.07 + i * 0.035, 0.6)); }, 0.24),
    sigmadi: TEK(0.4, (k) => { k.ekle(c.tek(1, 0.26), 0); k.ekle(c.supurme(230, 120, 0.12, 0.9), 0.01); k.ekle(c.kutu(n('D4'), 0.4, 0.4), 0.02, 0.6); }, 0.2),
    yapisik: TEK(0.4, (k) => { k.ekle(c.supurme(140, 330, 0.16, 0.9, 1.4), 0); k.ekle(c.hisirti(0.12, 500, 240, 0.6), 0.02); }, 0.14),
    asildi: TEK(0.7, (k) => { k.ekle(c.uret(0.34, (t) => Math.sin(2 * Math.PI * (300 + 90 * Math.sin(t * 60)) * t) * 0.16 * Math.exp(-t * 7)), 0); k.ekle(zil(0.5, 1174, 0.7, 5), 0.05); k.ekle(zil(0.5, 1567, 0.5, 5), 0.13); }, 0.24),
    ustIndi: TEK(0.24, (k) => { k.ekle(c.supurme(210, 110, 0.06, 0.8), 0); k.ekle(c.tek(0.4, 0.45), 0); }, 0.12),
    kapiAcildi: TEK(0.8, (k) => { for (let i = 0; i < 7; i++) k.ekle(c.tek(0.5 - i * 0.04, 0.3 + i * 0.05), i * 0.045, 0.8); k.ekle(c.supurme(160, 420, 0.3, 0.45, 1.2), 0); }, 0.24),
    kapiKapandi: TEK(0.5, (k) => { k.ekle(c.dum(1.1), 0); k.ekle(c.tek(1, 0.24), 0); k.ekle(c.tek(0.4, 0.3), 0.09); }, 0.28),
    bantDurdu: TEK(1.8, (k) => { k.ekle(c.tek(1, 0.4), 0); k.ekle(c.dum(0.8), 0); k.ekle(c.supurme(420, 60, 0.7, 0.5, 1.2), 0.03); [['G4', 0.5], ['Bb4', 0.62], ['D5', 0.74], ['G5', 0.88]].forEach(([m, z], i) => { k.ekle(c.klarnet(n(m), i === 3 ? 0.46 : 0.11, 0.9), z, 0.6); k.ekle(c.fagot(n(m) - 24, i === 3 ? 0.36 : 0.1, 0.9), z, 0.5); }); k.ekle(c.firca(0.7, 0.9), 0.88, 0.6); }, 0.26),
    firladi: TEK(1, (k) => { k.ekle(c.tek(1, 0.28), 0); k.ekle(c.dum(1), 0, 0.8); k.ekle(c.uret(0.5, (t) => Math.sin(2 * Math.PI * (150 + 60 * Math.sin(t * 95) * Math.exp(-t * 6)) * t) * 0.4 * Math.exp(-t * 7)), 0.01); k.ekle(c.supurme(260, 1500, 0.62, 0.5, 0.8), 0.05); }, 0.24),
    kalpAti: TEK(0.6, (k) => { for (const [z, g] of [[0, 1], [0.17, 0.72]]) { k.ekle(c.dum(1.1 * g), z); k.ekle(c.supurme(130, 70, 0.1, 0.7 * g), z); } }, 0.3),
    nazik9: TEK(2.6, (k) => { ['D4', 'G4', 'B4', 'D5', 'A5'].forEach((m, i) => k.ekle(c.kanun(n(m), 1.6, 0.8), 0.1 + i * 0.16, 0.7, i * 0.2 - 0.4)); ['G3', 'D4', 'B4'].forEach((m, j) => k.ekle(c.yayli(n(m), 2, 0.4), 0.1, 0.3, j * 0.4 - 0.4)); }, 0.36),
    kimi9: TEK(5.4, (k) => { [['D5', 0, 0.5], ['B4', 0.5, 0.5], ['C5', 1, 0.5], ['E5', 1.5, 1.1], ['D5', 2.7, 0.4], ['C5', 3.1, 0.4], ['F#4', 3.5, 1.5]].forEach(([m, z, d]) => k.ekle(c.keman(n(m) - 12, d * 1.05, 0.9, d > 1 ? -0.8 : -0.2), z, 0.8, 0.1)); [['G3', 'B3', 0], ['E3', 'C4', 1.5], ['D3', 'A3', 2.9]].forEach(([a, b, z]) => { for (const m of [a, b]) k.ekle(c.yayli(n(m), 1.7, 0.4), z, 0.32); k.ekle(c.kanun(n(a), 1.6, 0.8), z, 0.5); }); }, 0.36),
    // Fotoğraf: müzik kutusunda çocukluktan kalma bir ezgi
    foto9: TEK(4.2, (k) => { [[74, 0, 1], [77, 0.78, 0.7], [79, 1.04, 1], [77, 1.56, 0.7], [74, 1.82, 0.7], [75, 2.1, 1]].forEach(([m, z, g]) => { k.ekle(c.kanun(m + 12, 1.5, 0.6 * g), z, 0.62, 0.12); k.ekle(c.kanun(m, 1.2, 0.34 * g), z + 0.012, 0.4, -0.12); }); [[55, 0], [62, 0.52], [58, 1.04], [62, 1.56], [51, 2.1], [58, 2.5], [63, 2.9]].forEach(([m, z]) => k.ekle(c.kanun(m + 12, 1.4, 0.36), z, 0.4, -0.3)); }, 0.4),
    iplik9: TEK(1.6, (k) => { ['D6', 'B5', 'A5', 'F#5', 'D5', 'C5', 'A4'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.8, 0.6 - i * 0.03), i * 0.13, 0.6, i * 0.14 - 0.4)); }, 0.3),
    dalis9: TEK(1.3, (k) => { k.ekle(c.dum(1), 0, 0.8); k.ekle(c.hisirti(0.6, 2600, 420, 1.1, 1.1), 0.01); k.ekle(c.supurme(420, 90, 0.34, 0.8, 1.2), 0.02); for (let i = 0; i < 7; i++) k.ekle(c.supurme(260 + i * 70, 620 + i * 90, 0.07, 0.4), 0.36 + i * 0.09 + (i % 2) * 0.03, 0.6); }, 0.3),
    duduk9: TEK(2.8, (k) => { for (const [z, d] of [[0, 0.7], [0.95, 1.4]]) { for (const [m, g] of [['F3', 1], ['A3', 0.6], ['F2', 0.8]]) k.ekle(c.fagot(n(m), d, g, -0.4), z, 0.7); k.ekle(c.pirinc(n('F3'), d, 0.7), z, 0.4); k.ekle(c.hisirti(d, 420, 360, 0.5, 1), z, 0.5); } }, 0.42),
  };
};
