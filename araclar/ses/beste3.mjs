// 3. bölümün müziği: "Güvercinler". 6/8 yürük, sol üzerinde mahur, karar verirken suzinak; ortada Paşa'nın tombul fagot ezgisi. 48 ölçü: A A' Paşa B A A'.
// Süreler sekizlik cinsindendir.
const V = 0.168, OLCU = 48;
export const SURE3 = OLCU * 6 * V;

export function bolum3({ c, n, ezgi, el, guc }) {
  const AKOR = { G: ['G2', 'D3', ['G3', 'B3', 'D4']], C: ['C3', 'G2', ['G3', 'C4', 'E4']], D: ['D3', 'A2', ['F#3', 'A3', 'D4']], D7: ['D3', 'A2', ['F#3', 'C4', 'D4']], F: ['F2', 'C3', ['F3', 'A3', 'C4']], Em: ['E3', 'B2', ['G3', 'B3', 'E4']], Am: ['A2', 'E3', ['A3', 'C4', 'E4']], Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']] };
  const A_AKOR = 'G G C D D7 D7 D7 G G G F G C G D7 G'.split(' '), SIRA = [...A_AKOR, ...'Gm Gm D D Gm Eb D Gm'.split(' '), ...'G Em C G Am G D7 D7'.split(' '), ...A_AKOR];
  const A = `D5:2 B4:1 G4:2 A4:1  B4:2 C5:1 D5:3  E5:2 D5:1 C5:2 B4:1  A4:5 r:1  C5:2 A4:1 F#4:2 G4:1  A4:2 B4:1 C5:3  D5:1 Eb5:1 D5:1 C5:1 B4:1 A4:1  G4:5 r:1
    D5:2 B4:1 G4:2 A4:1  B4:2 D5:1 G5:3  F5:2 E5:1 D5:2 C5:1  B4:5 r:1  C5:2 D5:1 E5:2 C5:1  B4:1 C5:1 D5:1 B4:2 G4:1  A4:1 B4:1 A4:1 F#4:1 Eb4:1 F#4:1  G4:5 r:1`;
  const E_A = ezgi(A), E_A2 = ezgi(A, 192);
  const E_P = ezgi('G3:3 D3:3  G3:2 A3:1 Bb3:3  A3:2 G3:1 F#3:2 E3:1  D3:5 r:1  G3:3 D3:3  Eb3:2 F3:1 G3:3  A3:1 Bb3:1 A3:1 F#3:1 E3:1 F#3:1  G3:5 r:1', 96);
  const E_B = ezgi('G5:5 F#5:1  E5:3 D5:3  E5:2 F#5:1 G5:2 E5:1  D5:6  C5:3 E5:3  D5:2 C5:1 B4:3  A4:2 B4:1 C5:2 A4:1  D5:5 r:1', 144);
  const klarnetCal = (k, notalar, g, yer) => { for (const [t, m, d] of notalar) { const uzun = d >= 3, y = t % 6, bas = el(t * V, 0.009) + (uzun ? 0.012 : 0), yuk = (0.74 + 0.26 * Math.sin((Math.PI * (t % 24)) / 24)) * (y === 0 ? 1.08 : y === 3 ? 1 : 0.92); if (uzun) k.ekle(c.klarnet(m - 11, 0.05, 0.5), bas - 0.055, g * 0.7, yer); k.ekle(c.klarnet(m - 12, d * V * (uzun ? 0.94 : 0.9), guc(uzun ? 0.95 : 0.78) * yuk, uzun ? -0.7 : 0), bas, g, yer); } };
  const kemanCal = (k, notalar, g, yer) => { for (const [t, m, d] of notalar) k.ekle(c.keman(m, d * V * 0.98, guc(d >= 3 ? 1 : 0.8), d >= 3 ? -0.9 : -0.2), el(t * V, 0.012), g, yer); };
  /** Kanat çırpışı: arp hızla yukarı süpürür. */
  const kanat = (k, b, us, g = 0.5) => us.flatMap((m) => [n(m), n(m) + 12]).sort((a, b2) => a - b2).forEach((m, j) => k.ekle(c.kanun(m, 0.4, 0.42 + j * 0.05), (b + j * 0.5) * V, g, 0.3));
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0);

  function sakin(k) {
    klarnetCal(k, E_A, 0.78, -0.12); klarnetCal(k, E_A2, 0.72, -0.12); kemanCal(k, E_A2.filter(([t]) => t >= 240), 0.42, 0.3);
    for (const [t, m, d] of E_P) { k.ekle(c.fagot(m, d * V * 0.72, guc(1), d >= 3 ? -1.4 : 0), el(t * V, 0.01), 0.74, 0.08); if (d >= 3) k.ekle(c.fagot(m + 1, 0.05, 0.6), el(t * V) - 0.055, 0.5, 0.08); }
    for (const b of [111, 135]) for (const [q, m] of [[0, 'D5'], [1, 'Bb4'], [2, 'G4']]) k.ekle(c.klarnet(n(m) - 12, V * 0.8, 0.6), el((b + q) * V), 0.5, -0.25); // klarnet Paşa'ya güler
    kemanCal(k, E_B, 0.64, 0.2); for (const [t, m, d] of E_B) k.ekle(c.kanun(m - 12, d * V, guc(0.7)), el(t * V, 0.012), 0.5, -0.3);
    SIRA.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], b = i * 6, pasa = i >= 16 && i < 24;
      k.ekle(c.bas(alt(kok), V * 2.5, guc(1)), el(b * V, 0.008), 0.7); k.ekle(c.bas(alt(bes), V * 1.9, guc(0.82)), el((b + 3) * V, 0.008), 0.66);
      if (i % 4 === 3) k.ekle(c.bas(alt(AKOR[SIRA[(i + 1) % OLCU]][0]) - 1, V * 0.8, 0.6), el((b + 5) * V, 0.008), 0.56);
      for (const [v, s] of [[2, 0.62], [5, 0.7]]) { const y = guc(s, 0.2); us.forEach((m, j) => k.ekle(c.piyano(n(m), V * 0.9, y), el((b + v) * V, 0.008) + j * 0.009, 0.3, 0.22)); }
      for (const [v, s, d] of [[0, 0.4, 0.18], [2, 0.5, 0.09], [3, 0.85, 0.24], [5, 0.55, 0.09]]) k.ekle(c.firca(d, guc(s, 0.25)), el((b + v) * V, 0.008), 0.4, -0.3);
      k.ekle(c.dum(guc(pasa ? 0.7 : 0.42)), el(b * V), 0.5); if (i % 2) k.ekle(c.tek(guc(0.24, 0.3), 0.85), el((b + 3) * V), 0.42, 0.15); if (i % 4 === 3) k.ekle(c.tek(guc(0.18, 0.3), 1), el((b + 4.5) * V), 0.42, 0.15);
      if (i >= 24 && i < 32) us.forEach((m) => k.ekle(c.akordeon(n(m), V * 5.7, 0.55), b * V, 0.14, -0.4));
    });
    for (const i of [3, 11, 23, 35, 43]) kanat(k, i * 6 + 2, AKOR[SIRA[i]][2]); kanat(k, 31 * 6 + 2, ['D4', 'F#4', 'A4'], 0.56); kanat(k, 47 * 6 + 2, ['D4', 'F#4', 'A4'], 0.56);
  }
  const SINSI = ezgi('G3:2 r:1 G3:2 Ab3:1  Bb3:2 A3:1 Ab3:3  G3:2 r:1 G3:2 Ab3:1  C#4:3 C4:2 B3:1  Bb3:2 A3:1 Ab3:2 G3:1  F#3:3 G3:3');
  function eldiven(k) {
    for (let p = 0; p < 8; p++) {
      const b0 = p * 36, g = 0.84 + 0.18 * (p % 2);
      for (const [t, m, d] of SINSI) k.ekle(c.fagot(m, d * V * 0.66, guc(0.95) * g, d >= 3 ? -1.2 : 0), el((t + b0) * V, 0.01), 0.64, 0.1);
      if (p % 2) for (const [t, m, d] of ezgi('D5:1 Eb5:1 F#5:4 r:6  D5:1 Eb5:1 G5:4 r:6  Eb5:1 F#5:1 A5:1 Ab5:1 G5:1 F#5:1 r:6')) k.ekle(c.keman(m - 12, d * V * 0.96, guc(0.92), -0.6), el((t + b0) * V, 0.012), 0.5, 0.3);
      [['G3', 'C#4', 'F4'], ['Ab3', 'D4', 'F4'], ['F#3', 'C4', 'Eb4']].forEach((us, i) => us.forEach((m, j) => k.ekle(c.yayli(n(m) - (j ? 0 : 12), V * 12.2, 0.62 + 0.12 * i + 0.25 * (p % 2)), (b0 + i * 12) * V, 0.38, j * 0.45 - 0.45)));
      for (let i = 0; i < 6; i++) { const b = b0 + i * 6; k.ekle(c.bas(alt('G2'), V * 1.6, guc(1)), el(b * V), 0.62); k.ekle(c.bas(alt('D3'), V * 1.2, guc(0.7)), el((b + 3) * V), 0.56); k.ekle(c.timpani(n('G2'), guc(0.6)), el(b * V), 0.42); k.ekle(c.timpani(n('D2'), guc(0.36)), el((b + 3) * V), 0.38); for (const v of [2, 5]) k.ekle(c.tek(guc(0.2, 0.3), 0.6), el((b + v) * V), 0.4, 0.25); }
    }
  }
  // Kaçış: altında çatı yok. Kalın sesler gümler, kemanlar çırpınır.
  const GUMBUR = ezgi('G3:1 G3:1 Bb3:1 A3:1 Ab3:1 G3:1  C#4:1 C4:1 Bb3:1 A3:1 Bb3:1 F#3:1'), K_AKOR = ['Gm', 'D', 'Eb', 'D'], KAY = [0, -1, 1, -1];
  const CIRPIN = ['D5 G5 D5 Bb4 D5 G5 A5 G5 F#5 G5 D5 Bb4', 'C5 F#5 C5 A4 C5 F#5 A5 F#5 Eb5 C5 A4 F#4', 'Eb5 G5 Eb5 Bb4 Eb5 G5 Bb5 G5 Eb5 G5 Eb5 Bb4', 'D5 F#5 A5 F#5 D5 A4 C5 Eb5 D5 C5 A4 F#4'].map((s) => s.split(' ').map(n));
  function kacis(k) {
    const TIRMAN = ['D5', 'Eb5', 'E5', 'F5', 'F#5', 'G5', 'Ab5', 'A5'].map(n);
    for (let i = 0; i < OLCU; i++) {
      const b = i * 6, p = Math.floor(i / 16), hiz = 0.88 + 0.07 * p, h = Math.floor(i / 2) % 4, yuru = KAY[h], [kok, , us] = AKOR[K_AKOR[h]], dip = n(kok) > 45 ? n(kok) - 12 : n(kok);
      for (const [t, m, d] of GUMBUR.filter(([t]) => Math.floor(t / 6) === i % 2)) { const z = el((b + (t % 6)) * V, 0.004), s = guc(t % 3 === 0 ? 1.12 : 0.78) * hiz; k.ekle(c.fagot(m - 12 + yuru, d * V * 0.82, s), z, 0.72, 0.1); k.ekle(c.bas(m - 12 + yuru, d * V * 0.88, s), z, 0.8); if (t % 3 === 0) k.ekle(c.klarnet(m - 12 + yuru, V * 1.6, s * 0.8), z, 0.5, -0.24); }
      if (i % 4 > 1 || p === 2) CIRPIN[h].forEach((m, j) => k.ekle(c.keman(m - (m > 78 ? 12 : 0), V * 0.6, guc((j % 3 === 0 ? 1.05 : 0.7) * hiz)), el((b + j / 2) * V, 0.004), 0.4, 0.24));
      for (const [v, s] of [[0, 1.2], [3, 0.95]]) { k.ekle(c.timpani(dip, guc(s) * hiz), (b + v) * V, 0.6); k.ekle(c.dum(guc(1.2 * s) * hiz), (b + v) * V, 0.58); }
      for (const [v, s] of [[1, 0.3], [2, 0.5], [4, 0.34], [5, 0.55]]) k.ekle(c.tek(guc(s, 0.2), 0.85), (b + v) * V, 0.46, 0.2); k.ekle(c.firca(0.1, guc(0.9)), (b + 3) * V, 0.46, -0.3);
      if (i % 8 === 0) { k.ekle(c.supurme(110, 34, 0.42, 1.2, 0.6), b * V, 0.5); k.ekle(c.hisirti(0.5, 5200, 2200, 0.4, 0.6), b * V, 0.4); }
      us.forEach((m, j) => k.ekle(c.yayli(n(m) - 12, V * 6.1, 0.95 * hiz), b * V, 0.4, j * 0.4 - 0.4)); k.ekle(c.yayli(TIRMAN[Math.floor(i / 2) % 8], V * 6.1, (0.5 + (Math.floor(i / 2) % 8) * 0.09) * hiz), b * V, 0.3, 0.45);
      if (i % 4 === 3) us.forEach((m, j) => { for (const v of [3, 4, 5]) k.ekle(c.pirinc(n(m) - 12, v === 5 ? 0.24 : 0.12, (0.8 + (v - 3) * 0.14) * hiz), (b + v) * V, 0.34, j * 0.3 - 0.3); });
    }
  }
  return { sakin3: [SURE3, sakin, 0.16], eldiven3: [SURE3, eldiven, 0.2], kacis3: [SURE3, kacis, 0.12] };
}

export const sesler3 = ({ c, n, TEK }) => {
  /** Tek kanat vuruşu ve güvercinin guruldaması. */
  const cirp = (k, t, g = 1) => { k.ekle(c.hisirti(0.075, 900, 420, 1.1 * g, 0.9), t); k.ekle(c.hisirti(0.05, 2600, 1500, 0.35 * g, 1.2), t + 0.012); };
  const gu = (sn, f, v = 1) => { let faz = 0; return c.uret(sn, (t) => { const q = t / sn; faz += (f * (1 + 0.16 * Math.sin(Math.PI * q)) * (1 + 0.035 * Math.sin(2 * Math.PI * 24 * t))) / 44100; return (Math.sin(2 * Math.PI * faz) + 0.22 * Math.sin(4 * Math.PI * faz)) * 0.5 * v * Math.sin(Math.PI * Math.min(1, q)) ** 0.7 * (0.72 + 0.28 * Math.sin(2 * Math.PI * 24 * t)); }); };
  return {
    kanat: TEK(0.6, (k) => { for (let i = 0; i < 5; i++) cirp(k, i * 0.095, 1 - i * 0.12); }, 0.12),
    kusKapti: TEK(0.75, (k) => { k.ekle(gu(0.2, 440, 0.8), 0); k.ekle(c.kanun(n('G4'), 0.08, 0.6), 0.02); k.ekle(c.kanun(n('D5'), 0.14, 0.7), 0.09); for (let i = 0; i < 6; i++) cirp(k, 0.12 + i * 0.085, 0.9 - i * 0.09); }, 0.15),
    kusUrktu: TEK(0.7, (k) => { k.ekle(c.supurme(700, 1250, 0.09, 0.45), 0); k.ekle(gu(0.16, 620, 0.7), 0.05); for (let i = 0; i < 8; i++) cirp(k, 0.05 + i * 0.058, 1 - i * 0.09); }, 0.15),
    pasaKapti: TEK(1.0, (k) => { for (let i = 0; i < 5; i++) cirp(k, i * 0.09, 1.1 - i * 0.1); k.ekle(c.fagot(n('G2'), 0.14, 1.1), 0.12); k.ekle(c.fagot(n('D3'), 0.14, 1.1), 0.27); k.ekle(c.fagot(n('G3'), 0.3, 1.1, -2), 0.42); k.ekle(gu(0.3, 330, 0.8), 0.5); }, 0.16),
    pasaUrktu: TEK(1.1, (k) => { k.ekle(c.fagot(n('B3'), 0.22, 1.2, -9), 0); k.ekle(c.supurme(480, 1150, 0.16, 0.5), 0.02); for (let i = 0; i < 10; i++) cirp(k, 0.12 + i * 0.055, 1.1 - i * 0.07); k.ekle(gu(0.22, 520, 0.7), 0.6); }, 0.18),
    kart: TEK(0.2, (k) => { k.ekle(c.hisirti(0.05, 1500, 3600, 0.7, 1), 0); k.ekle(c.tek(0.5, 1.25), 0.045); }, 0.06),
    kartlar: TEK(1.0, (k) => { for (let i = 0; i < 13; i++) { const t = i * 0.045 + 0.02 * c.rasgele(); k.ekle(c.hisirti(0.05, 1800, 900, 0.6 - i * 0.03, 1), Math.max(0, t)); k.ekle(c.tek(0.42 - i * 0.02, 1.1 - i * 0.03), Math.max(0, t + 0.02)); } }, 0.1),
    susam: TEK(0.4, (k) => { k.ekle(c.kutu(n('D5'), 0.8, 0.35), 0); k.ekle(c.ksilofon(n('D6'), 0.35), 0, 0.5); }, 0.1),
    bindi: TEK(1.2, (k) => { k.ekle(c.supurme(260, 900, 0.09, 0.9, 0.7), 0); k.ekle(c.fagot(n('A3'), 0.16, 1.1, -7), 0.06); k.ekle(c.fagot(n('E3'), 0.2, 1, 3), 0.24); for (let i = 0; i < 9; i++) cirp(k, 0.14 + i * 0.085, 1.1 - i * 0.07); ['D5', 'G5', 'B5'].forEach((m, i) => k.ekle(c.kutu(n(m), 0.6, 0.5), 0.06 + i * 0.06, 0.5)); }, 0.18),
    atladi: TEK(0.5, (k) => { k.ekle(c.supurme(240, 520, 0.12, 0.6), 0); for (let i = 0; i < 4; i++) cirp(k, 0.05 + i * 0.08, 0.8); }, 0.12),
    carpti: TEK(0.9, (k) => { k.ekle(c.dum(1.2), 0); k.ekle(c.tek(0.8, 0.6), 0.01); k.ekle(c.supurme(420, 110, 0.22, 0.9, 1.2), 0.01); k.ekle(c.fagot(n('F#3'), 0.12, 1.2, -5), 0.1); k.ekle(c.fagot(n('D3'), 0.2, 1.1, -3), 0.24); for (let i = 0; i < 6; i++) cirp(k, 0.16 + i * 0.07, 0.9 - i * 0.1); }, 0.16),
    hamle: TEK(0.8, (k) => { k.ekle(c.yayli(n('D3'), 0.5, 1.1, 13), 0, 0.9); k.ekle(c.yayli(n('Ab3'), 0.5, 0.9, 14), 0.02, 0.7); k.ekle(c.hisirti(0.42, 400, 1900, 0.9, 1.1), 0.22); }, 0.18),
    simit: TEK(0.9, (k) => { ['G5', 'B5', 'D6'].forEach((m, i) => k.ekle(c.ksilofon(n(m), 0.9), i * 0.06, 0.7)); k.ekle(c.supurme(300, 900, 0.3, 0.35), 0.1); k.ekle(c.kutu(n('G6'), 0.5, 0.6), 0.2, 0.4); }, 0.2),
  };
};
