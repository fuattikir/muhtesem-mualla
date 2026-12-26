// 8. bölümün müziği: "Bulutların Üstünde". Fa majör, kanto havasında; ortasında re hicaza kayar. Hep aynı tempoda yürür:
// sakinken klarnet, piyano, bas ve süpürge; provada aynı yerden bütün kumpanya katılır. Işıklara dokundukça çıkan sesler bu ezginin başıdır.
// Süreler sekizlik cinsindendir.
const V = 0.226, OLCU = 32;
export const SURE8 = OLCU * 8 * V, SURE8K = SURE8;

export function bolum8({ c, n, ezgi, el, guc }) {
  const AKOR = { F: ['F2', 'C3', ['F3', 'A3', 'C4']], Dm: ['D3', 'A2', ['F3', 'A3', 'D4']], Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], C7: ['C3', 'G2', ['E3', 'Bb3', 'C4']], Bb: ['Bb2', 'F2', ['F3', 'Bb3', 'D4']], Bbm: ['Bb2', 'F2', ['F3', 'Bb3', 'C#4']], D: ['D3', 'A2', ['F#3', 'A3', 'C4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']], Cm: ['C3', 'G2', ['G3', 'C4', 'Eb4']] };
  const A = 'F4:1 G4:1 A4:1 C5:1 D5:2 C5:2  A4:1 C5:1 A4:1 G4:1 F4:3 r:1  A4:1 Bb4:1 A4:1 G#4:1 A4:2 D5:2  C5:1 Bb4:1 A4:1 Bb4:1 G4:3 r:1  G4:1 A4:1 Bb4:1 D5:1 C5:2 Bb4:2  A4:1 Bb4:1 A4:1 G4:1 E4:3 r:1  F4:1 A4:1 C5:1 F5:1 E5:1 D5:1 C5:1 Bb4:1  A4:1 G4:1 G4:1 E4:1 F4:3 r:1';
  const A2 = 'F4:1 G4:1 A4:1 C5:1 D5:2 C5:2  A4:1 C5:1 D5:1 F5:1 C5:3 r:1  D5:1 F5:1 E5:1 D5:1 F5:2 D5:2  C#5:1 F5:1 E5:1 C#5:1 C5:3 r:1  A4:1 C5:1 F5:2 A5:2 G5:1 F5:1  F#5:1 A5:1 G5:1 F#5:1 D5:3 r:1  G5:1 F5:1 E5:1 D5:1 C5:1 Bb4:1 G4:1 E4:1  F4:2 A4:1 C5:1 F5:3 r:1';
  const B = 'D5:3 Eb5:1 D5:1 C5:1 Bb4:1 A4:1  Bb4:1 A4:1 G4:1 F#4:1 A4:3 r:1  G4:1 A4:1 Bb4:1 D5:1 G5:2 F5:1 Eb5:1  D5:1 Eb5:1 D5:1 C5:1 D5:3 r:1  G5:2 F5:1 Eb5:1 D5:2 Eb5:2  C5:1 D5:1 Eb5:1 G5:1 F5:1 Eb5:1 D5:1 C5:1  Bb4:1 A4:1 F#4:1 G4:1 A4:1 Bb4:1 C5:1 A4:1  G4:1 Bb4:1 C5:1 E5:1 G5:2 r:2';
  const SIRA = 'F F Dm Gm C7 C7 F F  F F Bb Bbm F D C7 F  D D Gm D Eb Cm D C7  F F Bb Bbm F D C7 F'.split(/\s+/), L = [ezgi(A), ezgi(A2, 64), ezgi(B, 128), ezgi(A2, 192)], HEP = L.flat();
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0), dalga = (t) => 0.8 + 0.2 * Math.sin((Math.PI * (t % 32)) / 32);
  const klar = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) { const uzun = d >= 3, z = el(t * V, 0.008) + (uzun ? 0.012 : 0); if (uzun && ok === -12) k.ekle(c.klarnet(m + ok + 1, 0.05, 0.45), z - 0.05, g * 0.6, yer); k.ekle(c.klarnet(m + ok, d * V * 0.97, guc(uzun ? 0.95 : t % 2 ? 0.74 : 0.86) * dalga(t), uzun ? -0.6 : 0), z, g, yer); } };
  const kem = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) k.ekle(c.keman(m + ok, d * V * 1.03, guc(d >= 2 ? 1 : 0.84) * dalga(t), d >= 3 ? -0.9 : -0.25), el(t * V, 0.011), g, yer); };

  function sakin(k) {
    klar(k, [...L[0], ...L[1], ...L[3]], 0.84, -0.15); kem(k, L[1], 0.42, 0.2); kem(k, L[3], 0.46, 0.2); kem(k, L[2], 0.72, 0.16); klar(k, L[2].filter(([t, , d]) => d >= 2 || t % 4 === 0), 0.42, -0.2); for (const [t, m, d] of L[2]) if (d >= 2 || t % 4 === 0) k.ekle(c.kanun(m - 12, d * V * 1.6, guc(0.7)), el(t * V, 0.009), 0.44, 0.3); // hicaz köprüyü bağlı keman söyler
    SIRA.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], z = i * 8 * V, sonra = AKOR[SIRA[(i + 1) % OLCU]][0];
      for (const [v, m, s] of [[0, kok, 1], [4, bes, 0.78]]) k.ekle(c.bas(alt(m), V * 2.6, guc(s)), el(z + v * V, 0.007), 0.76); if (i % 2) k.ekle(c.bas(alt(sonra) - 1, V * 0.9, 0.52), el(z + 7 * V, 0.007), 0.52);
      for (const [v, s] of [[2, 0.62], [6, 0.56]]) { const y = guc(s, 0.18); us.forEach((m, j) => k.ekle(c.piyano(n(m), V * 1.1, y), el(z + v * V, 0.008) + j * 0.007, 0.32, 0.22)); }
      for (const [v, s] of [[2, 0.62], [6, 0.5]]) k.ekle(c.firca(0.16, guc(s, 0.25)), el(z + v * V, 0.008), 0.36, -0.3); k.ekle(c.dum(guc(0.38)), el(z), 0.46); for (const v of i % 4 === 3 ? [3, 5, 7] : [3, 7]) k.ekle(c.tek(guc(0.24, 0.3), 0.85), el(z + v * V), 0.42, 0.15);
      if (i >= 8) us.forEach((m, j) => k.ekle(c.yayli(n(m), 8 * V, i >= 24 ? 0.36 : 0.28), z, 0.17, j * 0.4 - 0.4));
      if (i % 8 === 7) us.concat(us).forEach((m, j) => k.ekle(c.kanun(n(m) + (j > 2 ? 24 : 12), 0.5, 0.36 + j * 0.03), z + (5 + j * 0.5) * V, 0.4, 0.3));
    });
  }
  // Vagonun içi: çocuk resminin yanında ezginin yalnız vuruş sesleri kalır; arpla keman mırıldanır.
  function vagon(k) {
    for (const [t, m, d] of HEP) if (t % 2 === 0) { k.ekle(c.kanun(m - 12, Math.max(2, d) * V * 1.5, guc(0.86)), el(t * V, 0.012), 0.74, -0.12); if (t % 4 === 0 && !(t >= 128 && t < 192)) k.ekle(c.kutu(m, guc(0.5), 1.8), el(t * V, 0.012), 0.26, 0.2); if (d >= 2) k.ekle(c.keman(m - 12, d * V * 1.2, 0.6, -0.3), el(t * V, 0.014), 0.34, 0.3); }
    SIRA.forEach((a, i) => { const [kok, , us] = AKOR[a], z = i * 8 * V; k.ekle(c.bas(alt(kok), V * 6, 0.7), z, 0.6); for (const [j, w] of [[0, 2], [1, 4], [2, 6]]) k.ekle(c.piyano(n(us[j]) + 12, V * 1.8, guc(0.32)), el(z + w * V, 0.01), 0.3, j * 0.3 - 0.3); us.forEach((m, j) => k.ekle(c.yayli(n(m), 8 * V, 0.34), z, 0.18, j * 0.5 - 0.5)); });
  }
  // Prova: sakin parçanın üstüne kemanlar, bakır, tef ve timpani katılır; aynı yerden sürer.
  function prova(k) {
    sakin(k); kem(k, L[0], 0.46, 0.2); for (const [t, m, d] of HEP) if (d >= 2 && !(t >= 128 && t < 192)) { k.ekle(c.pirinc(m - 12, Math.min(0.5, d * V), 0.62), el(t * V, 0.008), 0.2, 0.3); k.ekle(c.kanun(m, d * V, guc(0.6)), el(t * V, 0.008), 0.34, 0.34); }
    SIRA.forEach((a, i) => { const [kok, bes, us] = AKOR[a], z = i * 8 * V; for (const v of [0, 2, 4, 6]) k.ekle(c.bas(alt(v % 4 ? bes : kok) , V * 1.5, guc(0.6)), el(z + v * V, 0.006), 0.4); for (const v of [1, 3, 4, 5, 7]) k.ekle(c.tek(guc(v === 4 ? 0.46 : 0.3, 0.2), 0.95), el(z + v * V), 0.42, 0.2); k.ekle(c.dum(guc(0.6)), z, 0.44); k.ekle(c.dum(guc(0.5)), z + 3 * V, 0.42); k.ekle(c.timpani(alt(kok) - 12, guc(0.4)), z, 0.34);
      if (i % 4 === 3) for (const v of [4, 5, 7]) us.forEach((m, j) => k.ekle(c.pirinc(n(m), v === 7 ? 0.2 : 0.1, 0.76), z + v * V, 0.18, j * 0.3 - 0.3)); });
  }
  return { sakin8: [SURE8, sakin, 0.18], eldiven8: [SURE8, vagon, 0.28], kacis8: [SURE8K, prova, 0.13] };
}

export const sesler8 = ({ c, n, TEK }) => {
  const zil = (sn, f, v, hiz = 3) => c.uret(sn, (t) => [[1, 1], [2.4, 0.35], [4.1, 0.2]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (hiz + i * 3)), 0) * 0.4 * v * Math.min(1, t / 0.003));
  return {
    sapkaDurdu: TEK(0.5, (k) => { k.ekle(c.hisirti(0.2, 1500, 500, 0.5), 0); k.ekle(c.kanun(n('C5'), 0.12, 0.45), 0.02); k.ekle(c.kanun(n('F5'), 0.2, 0.5), 0.09); }, 0.24),
    sapkayaBasti: TEK(0.6, (k) => { k.ekle(c.supurme(170, 320, 0.12, 0.9), 0); k.ekle(c.tek(0.4, 0.55), 0); k.ekle(c.kanun(n('F4'), 0.14, 0.7), 0.03); k.ekle(c.kanun(n('A4'), 0.24, 0.7), 0.1); }, 0.2),
    poyrazNefes: TEK(0.7, (k) => { k.ekle(c.hisirti(0.56, 380, 2400, 0.8, 2.2), 0); k.ekle(c.supurme(140, 260, 0.5, 0.18), 0); }, 0.16),
    poyrazUfle: TEK(2.2, (k) => { k.ekle(c.hisirti(1.9, 1500, 700, 1, 1.6), 0); k.ekle(c.hisirti(1.6, 620, 980, 0.8, 3), 0.1, 0.8, -0.4); k.ekle(c.fagot(n('F2'), 0.5, 0.5, -2), 0); }, 0.22),
    isik: TEK(1.2, (k) => { k.ekle(c.kutu(n('F5'), 0.9, 1.1), 0, 0.8); k.ekle(c.kanun(n('F4'), 0.4, 0.8), 0, 0.6); k.ekle(zil(0.8, 1397, 0.3, 4), 0, 0.5); }, 0.28),
    provaBasladi: TEK(1.4, (k) => { for (let i = 0; i < 14; i++) k.ekle(c.tek(0.16 + i * 0.035, 0.9), i * 0.05, 0.6, 0.2); k.ekle(zil(1, 1568, 0.7, 3), 0.72); [['C4', 0], ['F4', 0], ['A4', 0]].forEach(([m]) => k.ekle(c.pirinc(n(m), 0.3, 0.8), 0.72, 0.3)); }, 0.24),
    numaraBitti: TEK(2.6, (k) => { [['C5', 0], ['F5', 0.11], ['A5', 0.22]].forEach(([m, t]) => { k.ekle(c.klarnet(n(m) - 12, 0.16, 0.9), t, 0.6); k.ekle(c.kanun(n(m), 0.4, 0.8), t, 0.5); }); ['F3', 'A3', 'C4', 'F4'].forEach((m, j) => k.ekle(c.pirinc(n(m), 0.3, 0.8), 0.33, 0.24, j * 0.3 - 0.4)); k.ekle(c.alkis(2.1, 2), 0.36, 0.6); }, 0.2),
    havadaDurdu: TEK(2, (k) => { k.ekle(c.firca(1.2, 1.6), 0); ['F3', 'A3', 'C4', 'F4', 'A4'].forEach((m, j) => { k.ekle(c.pirinc(n(m), 0.7, 0.9), 0, 0.24, j * 0.25 - 0.5); k.ekle(c.kanun(n(m) + 12, 0.9, 0.8), j * 0.05, 0.5); }); k.ekle(c.dum(1.2), 0); k.ekle(c.timpani(n('F2'), 0.9), 0, 0.8); }, 0.3),
    piyanoTus: TEK(1.2, (k) => { k.ekle(c.piyano(n('F4'), 0.7, 1), 0); k.ekle(c.piyano(n('F5'), 0.5, 0.4), 0.004); }, 0.26),
  };
};
