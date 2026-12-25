// 2. bölümün müziği: "Bitmeyen Mendil", mendille oynanan bir karşılama. 9/8 aksak (2+2+2+3), sol üzerinde nikriz-neveser.
// Süreler sekizlik cinsindendir. 28 ölçü: A A', B B', açılan mendil, A A'.
const V = 0.205, OLCU = 28;
export const SURE2 = OLCU * 9 * V;

export function bolum2({ c, n, ezgi, el, guc }) {
  const AKOR = { Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], D: ['D3', 'A2', ['F#3', 'A3', 'D4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']] };
  const A_AKOR = ['Gm', 'D', 'Eb', 'Gm', 'Gm', 'D', 'Eb', 'Gm'], SIRA = [...A_AKOR, 'Gm', 'D', 'Eb', 'D', 'Gm', 'Eb', 'D', 'Gm', 'Gm', 'Gm', 'Eb', 'D', ...A_AKOR];
  // Islıkla çalınacak kısa bir kalıp: uzun-kısa-kısa-uzun. Soru, cevap, daha yüksekten soru, cevap.
  const SORU = 'G4:2 A4:1 Bb4:1 D5:2 D5:1 C#5:1 Bb4:1  A4:2 C#5:2 Bb4:1 A4:1 G4:3', CEVAP = 'A4:2 Bb4:1 C#5:1 Eb5:2 D5:1 C#5:1 Bb4:1  A4:1 Bb4:1 A4:1 F#4:1', SORU2 = 'G4:2 A4:1 Bb4:1 D5:2 G5:3  F#5:1 Eb5:1 D5:1 C#5:1 Bb4:2 A4:3';
  const A = `${SORU} ${CEVAP} G4:5  ${SORU2} ${CEVAP} `;
  const E_A = ezgi(`${A} G4:3 r:2`), E_A2 = ezgi(`${A} G4:3 r:2`, 180);
  const E_B = ezgi(`D5:2 G5:2 F#5:1 Eb5:1 D5:3  Eb5:1 D5:1 C#5:1 D5:1 Eb5:2 D5:1 C#5:1 Bb4:1  C#5:2 Eb5:2 D5:1 C#5:1 Bb4:3  A4:1 Bb4:1 C#5:1 Bb4:1 A4:2 A4:1 Bb4:1 C#5:1
    D5:2 G5:2 A5:1 G5:1 F#5:3  G5:1 F#5:1 Eb5:1 D5:1 C#5:2 D5:1 C#5:1 Bb4:1  A4:1 C#5:1 Bb4:1 A4:1 G4:2 F#4:1 G4:1 A4:1  G4:5 r:4`, 72);
  // Açılan mendil: hep aşağı iner ama her ölçü bir öncekinden yukarıda başlar; bitmez.
  const E_C = ezgi('G5:1 F#5:1 Eb5:1 D5:1 C#5:1 Bb4:1 A4:3  A5:1 G5:1 F#5:1 Eb5:1 D5:1 C#5:1 Bb4:3  Bb5:1 A5:1 G5:1 F#5:1 Eb5:1 D5:1 C#5:3  D5:1 Eb5:1 D5:1 C#5:1 D5:2 D5:1 F#5:1 A5:1', 144);
  const nefes = (y, d) => { if (d < 2) return y; const N = y.length; return y.map((v, i) => v * (0.82 + 0.32 * Math.sin(Math.PI * Math.min(1, (i / N) * 1.15)))); };
  /** Klarnet cümlesi, birinci bölümdeki üfleyişle: kısa notalar hafif, uzun notaya yarım ses üstten süsle girilir. */
  const klarnetCal = (k, notalar, g, yer) => { for (const [t, m, d] of notalar) { const uzun = d >= 2, y = t % 9, bas = el(t * V, 0.009) + (uzun ? 0.012 : 0), yuk = (0.74 + 0.26 * Math.sin((Math.PI * (t % 18)) / 18)) * (y === 0 || y === 6 ? 1.06 : 1); if (uzun) k.ekle(c.klarnet(m - 11, 0.05, 0.5), bas - 0.055, g * 0.7, yer); k.ekle(c.klarnet(m - 12, d * V * (uzun ? 0.94 : 0.88), guc(uzun ? 0.95 : 0.74) * yuk, uzun ? -0.7 : 0), bas, g, yer); } };
  const kemanCal = (k, notalar, g, yer) => { for (const [t, m, d] of notalar) k.ekle(c.keman(m, d * V * 0.97, guc(d >= 2 ? 1 : 0.8), d >= 2 ? -0.9 : -0.2), el(t * V, 0.012), g, yer); };
  /** Kısa notalarda da bağlı çalınmış kaydı kullanır, sivri tizleri alır. */
  const klr = (m, sure, v, kay = 0, bagli = false) => c.suz(bagli ? c.klarnetB(m, sure + 0.02, v, kay) : c.klarnet(m, Math.max(sure, sure > 0.1 ? 0.232 : sure), v, kay), 2900, 0.6);
  /** Aksak darbuka: düm tek düm tek-e-tek. */
  const darbuka = (k, b, g, dolu) => { for (const [v, s] of [[0, 1], [4, 0.85]]) k.ekle(c.dum(guc(s)), el((b + v) * V, 0.005), 0.56 * g); for (const [v, s] of [[2, 0.8], [6, 0.9], [8, 0.7], [1, 0.22], [3, 0.26], [5, 0.24], [7, 0.36], ...(dolu ? [[7.5, 0.4], [8.5, 0.45]] : [])]) k.ekle(c.tek(guc(0.5 * s, 0.22), v % 2 ? 1.15 : 0.92), el((b + v) * V, 0.006), 0.6 * g, 0.18); };

  function sakin(k) {
    klarnetCal(k, E_A, 0.78, -0.12); klarnetCal(k, E_C, 0.78, -0.12); klarnetCal(k, E_A2, 0.74, -0.12);
    kemanCal(k, E_A2.filter(([q]) => q >= 216), 0.42, 0.3); // son dört ölçüde keman klarnete katılır
    kemanCal(k, E_B, 0.64, 0.2); for (const [t, m, d] of E_B) k.ekle(c.kanun(m - 12, d * V, guc(0.7)), el(t * V, 0.012), 0.5, -0.3);
    for (const [t, m, d] of E_C) if (d >= 3 || t % 3 === 0) k.ekle(c.kanun(m, d * V, guc(0.6)), el(t * V, 0.012), 0.42, 0.32);
    SIRA.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], b = i * 9;
      for (const [v, m, s, d] of [[0, kok, 1, 3.4], [4, bes, 0.8, 1.8], [6, kok, 0.9, 2.6]]) k.ekle(c.bas(n(m) + (n(m) < 40 ? 12 : 0), V * d, guc(s)), el((b + v) * V, 0.008), 0.7);
      if (i % 2) k.ekle(c.bas(n(AKOR[SIRA[(i + 1) % OLCU]][0]) + (n(AKOR[SIRA[(i + 1) % OLCU]][0]) < 40 ? 11 : -1), V * 0.8, 0.6), el((b + 8) * V, 0.008), 0.58); // sonraki ölçüye yarım ses alttan yürür
      for (const [v, s] of [[2, 0.75], [6, 0.8], ...(i % 2 ? [[8, 0.5]] : [])]) { const y = guc(s, 0.2); us.forEach((m, j) => k.ekle(c.piyano(n(m) - (j === 2 && i % 2 ? 12 : 0), V * 0.8, y), el((b + v) * V, 0.008) + j * 0.009, 0.3, 0.22)); }
      for (const [v, s, d] of [[0, 0.4, 0.2], [2, 0.85, 0.24], [4, 0.45, 0.2], [6, 0.95, 0.28], [8, 0.36, 0.08]]) k.ekle(c.firca(d, guc(s, 0.25)), el((b + v) * V, 0.008), 0.42, -0.3);
      k.ekle(c.dum(guc(0.46)), el(b * V), 0.5); if (i % 4 !== 1) k.ekle(c.dum(guc(0.3)), el((b + 4) * V), 0.5);
      k.ekle(c.tek(guc(0.22, 0.3), 0.85), el((b + 2) * V), 0.42, 0.15); k.ekle(c.tek(guc(0.25, 0.3), 0.82), el((b + 6) * V), 0.42, 0.15); if (i % 4 === 3) for (const [v, s] of [[7, 0.14], [8, 0.2]]) k.ekle(c.tek(guc(s, 0.3), 0.95), el((b + v) * V), 0.42, 0.15);
      if (i >= 8 && i < 16) us.forEach((m) => k.ekle(c.akordeon(n(m), V * 8.6, 0.55), b * V, 0.15, -0.4));
    });
    SIRA.slice(8, 16).forEach((a, i) => k.ekle(c.klarnet(n(AKOR[a][2][1]), V * 8, 0.45), el((72 + i * 9) * V), 0.4, -0.3));
    for (const i of [7, 15, 27]) ['A3', 'C#4', 'D4', 'F#4', 'A4', 'Bb4'].forEach((m, j) => k.ekle(c.kanun(n(m), 0.5, 0.5 + j * 0.05), (i * 9 + 6 + j / 2) * V, 0.5, 0.3));
  }
  // Eldiven yakında: aynı aksak ayak, sessizce sokulur.
  const SINSI = ezgi('G3:2 G3:2 Ab3:2 G3:1 F#3:1 G3:1  G3:2 Bb3:2 A3:2 Ab3:3  G3:2 G3:2 C#4:2 C4:1 Bb3:1 Ab3:1  G3:1 Ab3:1 G3:1 F#3:1 G3:2 r:3');
  function eldiven(k) {
    for (let p = 0; p < 7; p++) {
      const b0 = p * 36, g = 0.84 + 0.18 * (p % 2);
      for (const [t, m, d] of SINSI) k.ekle(c.fagot(m, d * V * 0.62, guc(0.95) * g, d >= 2 ? -1.2 : 0), el((t + b0) * V, 0.01), 0.64, 0.1);
      if (p % 2) for (const [t, m, d] of ezgi('D5:1 Eb5:1 F#5:4 r:3  D5:1 Eb5:1 G5:4 r:3  Eb5:1 F#5:1 A5:4 r:3  Bb5:1 A5:1 Ab5:1 G5:1 F#5:2 r:3')) k.ekle(nefes(c.keman(m - 12, d * V * 0.96, guc(0.92), -0.6), d), el((t + b0) * V, 0.012), 0.5, 0.3);
      [['G3', 'C#4', 'F4'], ['G3', 'C4', 'Eb4'], ['Ab3', 'D4', 'F4'], ['F#3', 'C4', 'Eb4']].forEach((us, i) => us.forEach((m, j) => k.ekle(c.yayli(n(m) - (j ? 0 : 12), V * 9.2, 0.6 + 0.1 * i + 0.25 * (p % 2)), (b0 + i * 9) * V, 0.38, j * 0.45 - 0.45)));
      for (let i = 0; i < 4; i++) { const b = b0 + i * 9; for (const [v, m, s] of [[0, 'G2', 1], [4, 'D3', 0.7], [6, 'G2', 0.8]]) k.ekle(c.bas(n(m), V * 1.4, guc(s)), el((b + v) * V), 0.62); for (const [v, s] of [[0, 0.62], [4, 0.36], [6, 0.5]]) k.ekle(c.timpani(n('G2'), guc(s)), el((b + v) * V), 0.42); for (const v of [2, 7, 8]) k.ekle(c.tek(guc(0.2, 0.3), 0.6), el((b + v) * V), 0.4, 0.25); }
    }
  }
  // Kaçış: karşılama çığırından çıkar. Ezgi onaltılıklara bölünür, dev elin ayak sesi altta gümler.
  const KOS = ['G4 A4 Bb4 C#5 D5 C#5 Bb4 A4 G4 Bb4 D5 G5 F#5 Eb5 D5 C#5 Bb4 A4', 'F#4 A4 C#5 D5 Eb5 D5 C#5 Bb4 A4 C#5 D5 F#5 Eb5 D5 C#5 Bb4 A4 F#4', 'Eb5 D5 Eb5 F#5 G5 F#5 Eb5 D5 C#5 D5 Eb5 D5 C#5 Bb4 A4 Bb4 C#5 D5', 'G4 Bb4 D5 Bb4 G4 A4 Bb4 C#5 D5 Eb5 D5 C#5 D5 A4 F#4 D4 F#4 A4'].map((s) => s.split(' ').map(n)), K_AKOR = ['Gm', 'D', 'Eb', 'Gm'];
  const GUMBUR = ezgi('G3:1 G3:1 Bb3:1 G3:1 C#4:1 C4:1 Bb3:1 A3:1 Ab3:1');
  function kacis(k) {
    const TIRMAN = ['D5', 'Eb5', 'E5', 'F5', 'F#5', 'G5', 'Ab5', 'A5'].map(n);
    for (let i = 0; i < OLCU; i++) {
      const b = i * 9, p = Math.floor(i / 8), hiz = 0.88 + 0.06 * p, [kok, , us] = AKOR[K_AKOR[i % 4]], alt = n(kok) > 45 ? n(kok) - 12 : n(kok), yuru = K_AKOR[i % 4] === 'Eb' ? 1 : K_AKOR[i % 4] === 'D' ? -1 : 0;
      // Dev elin yürüyüşü: fagot, bas ve kalın klarnet aynı kalıbı birlikte vurur.
      for (const [t, m, d] of GUMBUR) { const z = el((b + t) * V, 0.004), s = guc([0, 2, 4, 6].includes(t) ? 1.1 : 0.78) * hiz; k.ekle(c.fagot(m - 12 + yuru, d * V * 0.8, s), z, 0.74, 0.1); k.ekle(klr(m + yuru, d * V, s * 0.8), z, 0.5, -0.24); k.ekle(c.bas(m - 12 + yuru, d * V * 0.86, s), z, 0.8); }
      // Mualla'nın telaşı: iki ölçüde bir keman ve klarnet üstte koşar.
      if (i % 2 || p === 2) KOS[i % 4].forEach((m, j) => { const vurgu = ([0, 4, 8, 12, 15].includes(j) ? 1.06 : 0.7) * hiz, z = el((b + j / 2) * V, 0.004); k.ekle(klr(m - 12, V * 0.6, guc(vurgu)), z, 0.4, -0.18); k.ekle(c.keman(m - (m > 74 ? 12 : 0), V * 0.62, guc(vurgu)), z, 0.36, 0.22); });
      darbuka(k, b, 1.15, true);
      for (const [v, s] of [[0, 1.2], [4, 0.85], [6, 1.05]]) { k.ekle(c.timpani(alt, guc(s) * hiz), (b + v) * V, 0.62); k.ekle(c.dum(guc(1.25) * hiz), (b + v) * V, 0.6); }
      if (i % 4 === 0) { k.ekle(c.supurme(110, 34, 0.42, 1.2, 0.6), b * V, 0.5); k.ekle(c.hisirti(0.5, 5200, 2200, 0.4, 0.6), b * V, 0.4); } // yere inen el
      us.forEach((m, j) => k.ekle(c.yayli(n(m) - 12, V * 9.1, 0.95 * hiz), b * V, 0.4, j * 0.4 - 0.4));
      k.ekle(c.yayli(TIRMAN[i % 8], V * 9.1, (0.5 + (i % 8) * 0.09) * hiz), b * V, 0.3, 0.45); // sekiz ölçü boyunca yarım ses yarım ses tırmanır
      if (i % 2) us.forEach((m, j) => { for (const v of [6, 7, 8]) k.ekle(c.pirinc(n(m) - 12, v === 8 ? 0.26 : 0.13, (0.8 + (v - 6) * 0.14) * hiz), (b + v) * V, 0.34, j * 0.3 - 0.3); });
    }
  }
  return { sakin2: [SURE2, sakin, 0.16], eldiven2: [SURE2, eldiven, 0.2], kacis2: [SURE2, kacis, 0.12] };
}

export const sesler2 = ({ c, n, TEK }) => ({
  sekti: TEK(0.45, (k) => { k.ekle(c.supurme(170, 430, 0.13, 0.9, 0.7), 0); k.ekle(c.kanun(n('D4'), 0.06, 0.8), 0); k.ekle(c.kanun(n('A4'), 0.12, 0.7), 0.05); }, 0.14),
  yaySekti: TEK(0.75, (k) => { k.ekle(c.supurme(170, 820, 0.2, 1, 0.7), 0); ['D4', 'A4', 'D5', 'F#5'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.12, 0.8), i * 0.045)); k.ekle(c.kutu(n('A5'), 0.5, 0.5), 0.18, 0.5); }, 0.2),
  kayma: TEK(0.9, (k) => { k.ekle(c.hisirti(0.8, 700, 2300, 0.8, 1.1), 0); k.ekle(c.hisirti(0.5, 1500, 3200, 0.3, 1.4), 0.2); }, 0.1),
  sok: TEK(0.8, (k) => { for (let i = 0; i < 22; i++) k.ekle(c.hisirti(0.045, 2200 + i * 90, 3600 + i * 60, 0.7 + 0.5 * Math.abs(c.rasgele()), 1), i * 0.021 + 0.006 * c.rasgele()); k.ekle(c.hisirti(0.3, 900, 2600, 0.6), 0.46); }, 0.1),
  firca: TEK(0.32, (k) => { k.ekle(c.hisirti(0.24, 1500, 3400, 0.9, 1), 0); k.ekle(c.hisirti(0.12, 700, 1100, 0.4), 0); }, 0.06),
});
