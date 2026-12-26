// 8. bölümün müziği: "Son Tramvay". Fa majör, kanto havasında; ortasında re hicaza kayar. Fırçalar tren gibi tıkırdar, bas dörtlük yürür.
// Salonda gramofon çalar: ezginin yalnız vuruş sesleri kalır. Eldiven binince aynı ezginin ritmi re minöre döner, hızlanır.
// Süreler sekizlik cinsindendir.
const V = 0.2, VK = 0.162, OLCU = 32;
export const SURE8 = OLCU * 8 * V, SURE8K = OLCU * 8 * VK;

export function bolum8({ c, n, ezgi, el, guc }) {
  const AKOR = { F: ['F2', 'C3', ['F3', 'A3', 'C4']], Dm: ['D3', 'A2', ['F3', 'A3', 'D4']], Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], C7: ['C3', 'G2', ['E3', 'Bb3', 'C4']], Bb: ['Bb2', 'F2', ['F3', 'Bb3', 'D4']], Bbm: ['Bb2', 'F2', ['F3', 'Bb3', 'C#4']], D: ['D3', 'A2', ['F#3', 'A3', 'C4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']], Cm: ['C3', 'G2', ['G3', 'C4', 'Eb4']] };
  const A = 'F4:1 G4:1 A4:1 C5:1 D5:2 C5:2  A4:1 C5:1 A4:1 G4:1 F4:3 r:1  A4:1 Bb4:1 A4:1 G#4:1 A4:2 D5:2  C5:1 Bb4:1 A4:1 Bb4:1 G4:3 r:1  G4:1 A4:1 Bb4:1 D5:1 C5:2 Bb4:2  A4:1 Bb4:1 A4:1 G4:1 E4:3 r:1  F4:1 A4:1 C5:1 F5:1 E5:1 D5:1 C5:1 Bb4:1  A4:1 G4:1 G4:1 E4:1 F4:3 r:1';
  const A2 = 'F4:1 G4:1 A4:1 C5:1 D5:2 C5:2  A4:1 C5:1 D5:1 F5:1 C5:3 r:1  D5:1 F5:1 E5:1 D5:1 F5:2 D5:2  C#5:1 F5:1 E5:1 C#5:1 C5:3 r:1  A4:1 C5:1 F5:2 A5:2 G5:1 F5:1  F#5:1 A5:1 G5:1 F#5:1 D5:3 r:1  G5:1 F5:1 E5:1 D5:1 C5:1 Bb4:1 G4:1 E4:1  F4:2 A4:1 C5:1 F5:3 r:1';
  const B = 'D5:3 Eb5:1 D5:1 C5:1 Bb4:1 A4:1  Bb4:1 A4:1 G4:1 F#4:1 A4:3 r:1  G4:1 A4:1 Bb4:1 D5:1 G5:2 F5:1 Eb5:1  D5:1 Eb5:1 D5:1 C5:1 D5:3 r:1  G5:2 F5:1 Eb5:1 D5:2 Eb5:2  C5:1 D5:1 Eb5:1 G5:1 F5:1 Eb5:1 D5:1 C5:1  Bb4:1 A4:1 F#4:1 G4:1 A4:1 Bb4:1 C5:1 A4:1  G4:1 Bb4:1 C5:1 E5:1 G5:2 r:2';
  const SIRA = 'F F Dm Gm C7 C7 F F  F F Bb Bbm F D C7 F  D D Gm D Eb Cm D C7  F F Bb Bbm F D C7 F'.split(/\s+/), L = [ezgi(A), ezgi(A2, 64), ezgi(B, 128), ezgi(A2, 192)], HEP = L.flat();
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0), dalga = (t) => 0.8 + 0.2 * Math.sin((Math.PI * (t % 32)) / 32);
  const klar = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) { const uzun = d >= 3, z = el(t * V, 0.008) + (uzun ? 0.012 : 0); if (uzun && ok === -12) k.ekle(c.klarnet(m + ok + 1, 0.05, 0.45), z - 0.05, g * 0.6, yer); k.ekle(c.klarnet(m + ok, d * V * 0.97, guc(uzun ? 0.95 : t % 2 ? 0.74 : 0.86) * dalga(t), uzun ? -0.6 : 0), z, g, yer); } };
  const kem = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) k.ekle(c.keman(m + ok, d * V * 1.03, guc(d >= 2 ? 1 : 0.84) * dalga(t), d >= 3 ? -0.9 : -0.25), el(t * V, 0.011), g, yer); };

  /** Tren vuruşu: bütün sekizlikler, ikinci ve dördüncü vuruş belirgin. */
  const tren = (k, z, v, g, i) => { for (let j = 0; j < 8; j++) { const w = [0.34, 0.22, 0.95, 0.26, 0.4, 0.24, 1, 0.42][j]; k.ekle(c.firca(j === 2 || j === 6 ? 0.13 : 0.07, guc(w, 0.12)), el(z + j * v, 0.004), g, -0.25); } if (i % 4 === 3) for (const j of [6.5, 7.5]) k.ekle(c.firca(0.05, 0.5), z + j * v, g, -0.25); };

  function sakin(k) {
    klar(k, [...L[0], ...L[1], ...L[3]], 0.84, -0.15); kem(k, L[1], 0.42, 0.2); kem(k, L[3], 0.46, 0.2); kem(k, L[2], 0.72, 0.16); klar(k, L[2].filter(([t, , d]) => d >= 2 || t % 4 === 0), 0.42, -0.2); for (const [t, m, d] of L[2]) if (d >= 2 || t % 4 === 0) k.ekle(c.kanun(m - 12, d * V * 1.6, guc(0.7)), el(t * V, 0.009), 0.44, 0.3); // hicaz köprüyü bağlı keman söyler
    SIRA.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], z = i * 8 * V, sonra = AKOR[SIRA[(i + 1) % OLCU]][0];
      for (const [v, m, s] of [[0, kok, 1], [2, us[0], 0.7], [4, bes, 0.84], [6, i % 2 ? sonra : us[1], 0.7]]) k.ekle(c.bas(alt(m) - (v === 6 && i % 2 ? 1 : 0), V * 1.7, guc(s)), el(z + v * V, 0.007), 0.7);
      for (const [v, s] of [[2, 0.62], [6, 0.56]]) { const y = guc(s, 0.18); us.forEach((m, j) => k.ekle(c.piyano(n(m), V * 1.1, y), el(z + v * V, 0.008) + j * 0.007, 0.32, 0.22)); }
      tren(k, z, V, 0.34, i); k.ekle(c.dum(guc(0.44)), el(z), 0.46); k.ekle(c.dum(guc(0.3)), el(z + 4 * V), 0.4);
      if (i >= 8) us.forEach((m, j) => k.ekle(c.yayli(n(m), 8 * V, i >= 24 ? 0.36 : 0.28), z, 0.17, j * 0.4 - 0.4));
      if (i % 8 === 7) us.concat(us).forEach((m, j) => k.ekle(c.kanun(n(m) + (j > 2 ? 24 : 12), 0.5, 0.36 + j * 0.03), z + (5 + j * 0.5) * V, 0.4, 0.3));
    });
  }
  // Vagonun içi: çocuk resminin yanında ezginin yalnız vuruş sesleri kalır; arpla keman mırıldanır.
  function vagon(k) {
    for (const [t, m, d] of HEP) if (t % 2 === 0) { k.ekle(c.kanun(m - 12, Math.max(2, d) * V * 1.5, guc(0.86)), el(t * V, 0.012), 0.74, -0.12); if (t % 4 === 0 && !(t >= 128 && t < 192)) k.ekle(c.kutu(m, guc(0.5), 1.8), el(t * V, 0.012), 0.26, 0.2); if (d >= 2) k.ekle(c.keman(m - 12, d * V * 1.2, 0.6, -0.3), el(t * V, 0.014), 0.34, 0.3); }
    SIRA.forEach((a, i) => { const [kok, , us] = AKOR[a], z = i * 8 * V; k.ekle(c.bas(alt(kok), V * 6, 0.7), z, 0.6); for (const [j, w] of [[0, 2], [1, 4], [2, 6]]) k.ekle(c.piyano(n(us[j]) + 12, V * 1.8, guc(0.32)), el(z + w * V, 0.01), 0.3, j * 0.3 - 0.3); us.forEach((m, j) => k.ekle(c.yayli(n(m), 8 * V, 0.34), z, 0.18, j * 0.5 - 0.5)); });
  }
  // Kovalamaca: re minörde, yarım seslerle sürünen bas, 3-3-2 vuran bakırlar, kalp gibi atan timpani. İkinci dönüşte bütün orkestra.
  const K1 = 'D5:1 Eb5:1 D5:1 C#5:1 D5:2 A5:2  Bb5:1 A5:1 G5:1 F5:1 E5:3 r:1  F5:1 E5:1 F5:1 G5:1 A5:2 Bb5:2  A5:1 G#5:1 A5:1 F5:1 D5:3 r:1  G5:1 F#5:1 G5:1 Bb5:1 D6:2 Bb5:2  A5:1 F5:1 E5:1 F5:1 D5:3 r:1  E5:1 G5:1 Bb5:1 G5:1 C#5:1 E5:1 G5:1 Bb5:1  A5:2 E5:1 C#5:1 A4:3 r:1';
  const K2 = 'A4:1 C#5:1 D5:1 Eb5:1 D5:2 A5:2  C6:1 Bb5:1 A5:1 F#5:1 G5:3 r:1  F5:1 G5:1 A5:1 Bb5:1 A5:2 F5:2  E5:1 F5:1 G5:1 E5:1 C#5:3 r:1  D5:1 F5:1 A5:1 D6:1 C#6:1 A5:1 F5:1 D5:1  Eb5:1 G5:1 Bb5:1 Eb6:1 D6:2 Bb5:2  A5:1 G5:1 F5:1 E5:1 D5:1 C#5:1 E5:1 G5:1  D5:1 r:1 D5:1 r:1 D5:2 r:2';
  const AK = { Dm: ['D3', 'A2', ['F3', 'A3', 'D4']], Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], A7: ['A2', 'E3', ['G3', 'C#4', 'E4']], Bb: ['Bb2', 'F2', ['F3', 'Bb3', 'D4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']] }, SK = 'Dm A7 Bb Dm Gm Dm A7 A7  Dm Gm Bb A7 Dm Eb A7 Dm'.split(/\s+/);
  function kovala(k) {
    const m1 = [...ezgi(K1), ...ezgi(K2, 64)], iki = m1.map(([t, m, d]) => [t + 128, m, d]);
    for (const liste of [m1, iki]) for (const [t, m, d] of liste) { const s = t >= 128; if (!s) { k.ekle(c.fagot(m - 24, d * VK * 0.9, guc(d >= 2 ? 1 : 0.86), 0), el(t * VK, 0.005), 0.7, -0.1); k.ekle(c.keman(m - 24, d * VK, guc(1), 0), el(t * VK, 0.006), 0.6, 0.15); if (d >= 2) for (let q = 0; q < d * 2; q++) k.ekle(c.klarnet(m - 12 + (q % 2 ? 1 : 0), VK * 0.44, 0.5 + 0.08 * q, 0), (t + q * 0.5) * VK, 0.42, 0.35); continue; } k.ekle(c.klarnet(m - 12, d * VK * 0.86, guc(d >= 2 ? 1 : t % 2 ? 0.82 : 1), d >= 3 ? -0.6 : 0), el(t * VK, 0.005), s ? 0.66 : 0.78, -0.15); k.ekle(c.keman(m - 12, d * VK * 0.96, guc(d >= 2 ? 1 : 0.8), -0.1), el(t * VK, 0.007), s ? 0.56 : 0.36, 0.22); if (s && (d >= 2 || t % 4 === 0)) k.ekle(c.pirinc(m - 24, Math.min(0.32, d * VK), 0.8), el(t * VK, 0.006), 0.24, 0.3); }
    for (let i = 0; i < 32; i++) {
      const [kok, bes, us] = AK[SK[i % 16]], z = i * 8 * VK, s = i >= 16, dip = alt(kok); tren(k, z, VK, 0.4, i);
      [0, 0, 1, 0, n(bes) - n(kok), 0, -1, 0].forEach((yarim, v) => k.ekle(c.bas(alt(kok) + (v === 4 ? (n(bes) > n(kok) ? yarim : yarim + 12) - (dip > 50 ? 12 : 0) : yarim), VK * 0.9, guc(v % 3 === 0 ? 1 : 0.7)), el(z + v * VK, 0.004), 0.66));
      for (const v of [0, 3, 6]) us.forEach((m, j) => k.ekle(c.pirinc(n(m) - (j === 2 ? 0 : 0), v === 6 ? 0.14 : 0.1, (s ? 0.86 : 0.62) * (v ? 0.86 : 1)), el(z + v * VK, 0.004), s ? 0.2 : 0.14, j * 0.35 - 0.35));
      for (let v = 0; v < 16; v++) k.ekle(c.keman(n(us[2]) + (v % 4 === 3 ? 1 : 0), VK * 0.42, 0.42 + 0.2 * (v / 16)), z + v * VK * 0.5, s ? 0.2 : 0.26, -0.35);
      for (const v of [0, 1]) k.ekle(c.timpani(n('D2') + (SK[i % 16] === 'A7' ? 7 : 0) - (SK[i % 16] === 'A7' ? 12 : 0), guc(v ? 0.6 : 0.95)), z + v * VK, 0.46); k.ekle(c.dum(guc(0.85)), z, 0.5); for (const v of [3, 6]) k.ekle(c.dum(guc(0.6)), z + v * VK, 0.44); if (s) for (const v of [1, 2, 4, 5, 7]) k.ekle(c.tek(guc(0.42, 0.2), 0.95), el(z + v * VK), 0.38, 0.2);
      if (i % 8 === 7) for (let v = 0; v < 8; v++) k.ekle(c.tek(0.3 + v * 0.09, 0.9), z + (4 + v * 0.5) * VK, 0.5, 0.15);
      if (i % 8 === 4) for (const [m, g] of [['F5', 0.5], ['G#5', 0.42], ['B5', 0.34]]) k.ekle(c.klarnet(n(m) - 12, 0.5, g, -0.5), z + 4 * VK, 0.2, 0.5); // uzaktan düdük
    }
  }
  return { sakin8: [SURE8, sakin, 0.18], eldiven8: [SURE8, vagon, 0.28], kacis8: [SURE8K, kovala, 0.15] };
}

export const sesler8 = ({ c, n, TEK }) => {
  const zil = (sn, f, v, hiz = 3) => c.uret(sn, (t) => [[1, 1], [2.4, 0.35], [4.1, 0.2]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (hiz + i * 3)), 0) * 0.4 * v * Math.min(1, t / 0.003));
  return {
    kalkti: TEK(1.8, (k) => { k.ekle(zil(1.1, 1318, 0.9, 3.2), 0); k.ekle(zil(1.3, 1318, 0.8, 3), 0.2); for (let i = 0; i < 9; i++) { const z = 0.5 + i * (0.17 - i * 0.006); k.ekle(c.hisirti(0.09, 500, 300, 0.6, 1.4), z); k.ekle(c.tek(0.34 + i * 0.03, 0.6), z, 0.6); } }, 0.3),
    // Ray eki: iki teker üst üste. Pes vuruş kulaklıkta, tahta tınısı telefon hoparlöründe duyulur.
    tikir: TEK(0.3, (k) => { k.ekle(c.dum(0.26), 0, 0.7); k.ekle(c.tek(0.5, 0.42), 0, 0.85); k.ekle(zil(0.07, 940, 0.16, 38), 0); k.ekle(c.dum(0.18), 0.1, 0.6); k.ekle(c.tek(0.36, 0.38), 0.1, 0.8); k.ekle(zil(0.06, 860, 0.11, 42), 0.1); }, 0.16),
    kapiGeliyor: TEK(0.9, (k) => { for (const [z, sn] of [[0, 0.16], [0.24, 0.42]]) for (const [m, g] of [['F5', 0.8], ['A5', 0.55]]) k.ekle(c.klarnet(n(m) - 12, sn, g, -0.4), z, 0.7); k.ekle(c.hisirti(0.6, 1800, 1400, 0.25, 2), 0); }, 0.2),
    makasGeliyor: TEK(1, (k) => { for (const z of [0, 0.16, 0.32]) k.ekle(zil(0.5, 1760, 0.55, 7), z); }, 0.2),
    // Pencereden içeri: kepenk çarpar, raftaki tabaklar şıngırdar, kedi ürker.
    eveGirdi: TEK(1, (k) => { k.ekle(c.tek(0.8, 0.4), 0, 0.8); k.ekle(c.dum(0.5), 0, 0.6); [2093, 2637, 1865, 2349, 3136].forEach((f, i) => k.ekle(zil(0.22, f, 0.26, 16), 0.07 + i * 0.055 + (i % 2) * 0.02)); k.ekle(c.uret(0.46, (t) => { const u = t / 0.46, f = 560 + 520 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7, faz = 2 * Math.PI * f * t; return (Math.sin(faz) + 0.7 * Math.sin(2 * faz) + 0.42 * Math.sin(3 * faz) * (1 - u) + 0.2 * Math.sin(4 * faz)) * 0.13 * Math.sin(Math.PI * u) ** 0.6; }), 0.16); }, 0.24),
    evdenCikti: TEK(0.6, (k) => { k.ekle(c.supurme(240, 620, 0.07, 0.6), 0); [['F5', 0.04], ['A5', 0.1], ['C6', 0.16]].forEach(([m, z]) => k.ekle(c.kutu(n(m), 0.5, 0.5), z, 0.6)); k.ekle(c.hisirti(0.28, 2400, 1200, 0.3), 0.03); }, 0.24),
    terlik: TEK(0.5, (k) => { k.ekle(c.hisirti(0.05, 1500, 500, 1), 0); k.ekle(c.tek(0.6, 0.3), 0, 0.7); k.ekle(c.kutu(n('G5'), 0.35, 0.5), 0.02, 0.6); k.ekle(c.kutu(n('D5'), 0.35, 0.4), 0.09, 0.6); }, 0.2),
    kolTutuk: TEK(0.6, (k) => { for (const [z, a] of [[0, 0.8], [0.1, 0.5], [0.19, 0.6]]) { k.ekle(zil(0.16, 410, 0.7 * a, 20), z); k.ekle(c.tek(a * 0.6, 0.35), z, 0.7); } }, 0.2),
    // Eldiven çatıda parmak uçlarıyla yürür: kısa, pes, kuyruksuz.
    elAdim: TEK(0.4, (k) => { k.ekle(c.supurme(190, 74, 0.13, 0.9, 0.7), 0); k.ekle(c.dum(0.7), 0, 0.8); k.ekle(c.tek(0.42, 0.24), 0, 0.7); k.ekle(c.hisirti(0.07, 1000, 380, 0.6), 0); }, 0.14),
    tokat: TEK(0.5, (k) => { k.ekle(c.hisirti(0.09, 2400, 700, 1.1), 0); k.ekle(c.dum(0.9), 0.01, 0.8); k.ekle(c.supurme(260, 520, 0.2, 0.4), 0.06); }, 0.26),
    bariyereCarpti: TEK(0.7, (k) => { k.ekle(c.tek(1, 0.35), 0, 1); k.ekle(c.dum(0.7), 0, 0.7); for (let i = 0; i < 4; i++) k.ekle(c.kutu(n('C5') + i * 2, 0.5 - i * 0.08, 0.5), 0.08 + i * 0.07, 0.5); }, 0.26),
    fren: TEK(1.3, (k) => { k.ekle(c.uret(1.2, (t) => Math.sin(2 * Math.PI * (1500 - 420 * t) * t + 3 * Math.sin(2 * Math.PI * 31 * t)) * 0.3 * Math.min(1, t / 0.05) * Math.exp(-t * 2)), 0); k.ekle(c.hisirti(1.1, 3200, 1500, 0.6, 2.4), 0); }, 0.2),
    makasDondu: TEK(1, (k) => { k.ekle(c.tek(1, 0.3), 0); k.ekle(c.dum(0.9), 0.02, 0.9); k.ekle(zil(0.8, 1046, 0.7, 4), 0.09); k.ekle(zil(0.8, 1568, 0.6, 4), 0.2); }, 0.28),
    kancaAldi: TEK(1.7, (k) => { k.ekle(zil(0.3, 620, 0.9, 12), 0); k.ekle(c.tek(1, 0.3), 0.02); for (let i = 0; i < 5; i++) k.ekle(zil(0.12, 900 + (i % 3) * 210, 0.22, 26), 0.08 + i * 0.045); k.ekle(c.dum(1), 0.05, 0.8); [['F4', 0.3], ['A4', 0.42], ['C5', 0.54], ['F5', 0.66]].forEach(([m, z], i) => { k.ekle(c.klarnet(n(m), i === 3 ? 0.5 : 0.12, 0.8), z, 0.6); k.ekle(c.pirinc(n(m) - 12, i === 3 ? 0.4 : 0.1, 0.6), z, 0.26); }); k.ekle(c.firca(0.7, 0.8), 0.66, 0.5); }, 0.27),
    sokuldu: TEK(0.8, (k) => { k.ekle(c.dum(1.1), 0, 1); k.ekle(c.hisirti(0.34, 900, 200, 1, 1.2), 0); for (const [z, a] of [[0.02, 0.9], [0.1, 0.6], [0.17, 0.7], [0.27, 0.4]]) k.ekle(c.tek(a, 0.25), z, 0.8); }, 0.24),
    yel: TEK(2.4, (k) => { k.ekle(c.uret(2.3, (t) => (Math.random() * 2 - 1) * 0.0001), 0); k.ekle(c.hisirti(2.3, 700, 760, 0.7, 1.2), 0, 0.8, -0.3); k.ekle(c.hisirti(2.3, 240, 200, 1, 1), 0, 0.9, 0.3); }, 0.14),
    kirildi: TEK(0.6, (k) => { k.ekle(c.tek(1, 0.3), 0); k.ekle(c.hisirti(0.18, 2200, 500, 0.9), 0.01); for (const [z, a] of [[0.05, 0.8], [0.12, 0.6], [0.2, 0.5]]) k.ekle(c.tek(a, 0.35), z, 0.7); }, 0.2),
    dusecek: TEK(1.1, (k) => { k.ekle(c.supurme(620, 150, 0.85, 0.6), 0); for (let i = 0; i < 8; i++) k.ekle(c.timpani(n('D2'), 0.5 + i * 0.05), i * 0.09, 0.5); }, 0.24),
    rayBitti: TEK(1.9, (k) => { k.ekle(c.supurme(120, 640, 1.5, 0.45), 0); k.ekle(c.hisirti(1.7, 400, 2600, 0.6, 1.6), 0); for (let i = 0; i < 16; i++) k.ekle(c.tek(0.2 + i * 0.045, 0.8), i * i * 0.0052, 0.6); }, 0.24),
    asili: TEK(4.6, (k) => { k.ekle(c.firca(1.4, 1.2), 0, 0.7); ['F3', 'C4', 'F4', 'A4'].forEach((m, j) => k.ekle(c.yayli(n(m), 4.2, 0.5), 0.1, 0.34, j * 0.4 - 0.6)); ['F4', 'A4', 'C5', 'E5', 'G5', 'A5', 'C6', 'A5', 'G5', 'E5', 'C5', 'A4', 'C5', 'E5', 'G5', 'C6'].forEach((m, i) => { k.ekle(c.kanun(n(m), 1.1, 0.62), 0.35 + i * 0.2, 0.6, Math.sin(i) * 0.5); if (i % 2 === 0) k.ekle(c.kutu(n(m) + 12, 0.4, 1.2), 0.35 + i * 0.2, 0.3, -Math.sin(i) * 0.5); }); k.ekle(c.keman(n('C5'), 2.6, 0.6, -0.4), 1.1, 0.34); }, 0.27),
    kondu: TEK(1.1, (k) => { k.ekle(c.dum(1.4), 0, 1); k.ekle(c.timpani(n('F2'), 1), 0, 0.9); k.ekle(c.hisirti(0.5, 700, 160, 1.1, 1.1), 0); for (let i = 0; i < 6; i++) k.ekle(c.tek(0.8 - i * 0.11, 0.3), 0.04 + i * 0.06, 0.8); }, 0.32),
    tunel: TEK(1.6, (k) => { k.ekle(c.hisirti(1.5, 260, 900, 1, 1.1), 0); k.ekle(c.dum(0.8), 0.1, 0.8); k.ekle(c.klarnet(n('F4'), 0.6, 0.6, -0.4), 0.1, 0.4); k.ekle(c.klarnet(n('A4'), 0.6, 0.5, -0.4), 0.1, 0.35); }, 0.2),
    piyanoTus: TEK(1.2, (k) => { k.ekle(c.piyano(n('F4'), 0.7, 1), 0); k.ekle(c.piyano(n('F5'), 0.5, 0.4), 0.004); }, 0.26),
  };
};
