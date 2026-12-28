// 13. bölümün müziği: bütün gösterinin potpurisi. Her kâğıt çember yırtıldığında ezgi o numaranınkine döner ve ton yarım ses yükselir:
// 12'den 1'e kadar tam bir sekizli tırmanılır. Hepsi aynı tempoda sekiz ölçüdür; geçiş nerede olursa olsun vuruş kaymaz.
const V = 60 / 144, OLCU = 8, { sin, PI, exp, random, floor } = Math;
export const SURE13 = OLCU * 4 * V;
/** Akor: kökten yarım sesler. m minör, M majör, 7 yedili, h hicaz dominantı. */
const TUR = { m: [0, 3, 7], M: [0, 4, 7], 7: [0, 4, 10], h: [0, 4, 7] };
/** no: [ezginin kendi tonu, kaydırma sekizlisi, ezgi, akorlar (tona göre yarım ses + tür), çalgılar]. Ezgiler 4/4'e uyarlanmıştır. */
const PARCA13 = {
  12: ['D4', 0, 'D5:3 A4:1  Bb4:1.5 A4:.5 G4:2  A4:3 F4:1  E4:4  F4:1 G4:1 A4:2  Bb4:3 D5:1  C#5:3 E5:1  D5:3.5 r:.5', '0m 5m 0m 7M 8M 5m 7M 0m', ['kutu', 'yaylii']],
  11: ['D4', 0, 'A4:1 Bb4:.5 A4:.5 F#4:1 G4:.5 F#4:.5  Eb4:.5 F#4:.5 G4:1 A4:2  Bb4:1 C5:.5 Bb4:.5 A4:1 G4:1  F#4:1.5 Eb4:.5 D4:2  D5:1 C5:.5 Bb4:.5 C5:1 Bb4:.5 A4:.5  C5:1 Bb4:.5 A4:.5 Bb4:1.5 A4:.5  A4:.5 Bb4:.5 A4:1 G4:.5 F#4:.5 G4:.5 F#4:.5  Eb4:1 F#4:1 D4:2', '0M 1M 5m 0M 5m 10m 0M 0M', ['klarnet', 'kastanyet']],
  10: ['D4', 0, 'A4:1.5 C5:.5 D5:1 C5:.5 A4:.5  Bb4:1.5 A4:1.5 F4:1  F4:1.5 G4:.5 A4:1 G4:.5 F4:.5  E4:1.5 C#4:1.5 E4:1  A4:1.5 C5:.5 D5:1 C5:.5 A4:.5  Bb4:1.5 A4:1.5 D5:1  D5:1.5 C5:.5 Bb4:1 A4:.5 F4:.5  E4:2 C#4:.5 A4:1.5', '0m 8M 0m 7M 0m 5m 8M 7M', ['keman', 'pirincarka']],
  9: ['G4', 0, 'D5:1 D5:.5 Eb5:.5 D5:1 Bb4:1  C5:.5 Bb4:.5 A4:1 G4:1.5 r:.5  Eb5:1 Eb5:.5 F5:.5 Eb5:1 C5:1  D5:.5 C5:.5 Bb4:1 D5:1.5 r:.5  G5:1.5 F5:.5 Eb5:1 C5:1  F5:1.5 Eb5:.5 D5:1 Bb4:1  C5:.5 D5:.5 Eb5:.5 C5:.5 A4:1 F#4:1  G4:3 r:1', '0m 0m 5m 0m 5m 3M 77 0m', ['fagotla', 'klarnet']],
  8: ['F4', 0, 'F4:.5 G4:.5 A4:.5 C5:.5 D5:1 C5:1  A4:.5 C5:.5 A4:.5 G4:.5 F4:1.5 r:.5  A4:.5 Bb4:.5 A4:.5 G#4:.5 A4:1 D5:1  C5:.5 Bb4:.5 A4:.5 Bb4:.5 G4:1.5 r:.5  G4:.5 A4:.5 Bb4:.5 D5:.5 C5:1 Bb4:1  A4:.5 Bb4:.5 A4:.5 G4:.5 E4:1.5 r:.5  F4:.5 A4:.5 C5:.5 F5:.5 E5:.5 D5:.5 C5:.5 Bb4:.5  A4:.5 G4:.5 G4:.5 E4:.5 F4:1.5 r:.5', '0M 0M 9m 2m 77 77 0M 0M', ['klarnet', 'tren', 'pirincarka']],
  7: ['D4', 0, 'A4:1.5 Bb4:.5 C#5:1.5 D5:.5  D5:1 F5:.5 E5:.5 D5:2  E5:1.5 D5:.5 C#5:1.5 Bb4:.5  A4:1 D5:.5 C#5:.5 D5:2  G5:1.5 F5:.5 E5:.5 D5:.5 G5:1  F5:1.5 E5:.5 D5:.5 C#5:.5 D5:1  C#5:.5 D5:.5 E5:.5 D5:.5 C#5:.5 Bb4:.5 A4:.5 C#5:.5  D5:2.5 r:1.5', '77 0m 77 0m 5m 0m 77 0m', ['keman', 'arpla']],
  6: ['G4', -12, 'G4:1 Bb4:1 D5:2  G5:3 F#5:.5 G5:.5  A5:2 G5:1 F5:.5 Eb5:.5  D5:4  A4:1 C5:1 Eb5:2  A5:3 G5:.5 A5:.5  Bb5:2 A5:1 G5:.5 F#5:.5  G5:3 r:1', '0m 0m 5m 0m 5m 77 77 0m', ['keman', 'kutu', 'ksilofon']],
  5: ['A4', -12, 'E5:1 D5:.5 C5:.5 D5:2  C5:1 Bb4:1 A4:2  D5:1 C5:.5 Bb4:.5 C5:2  Bb4:1 A4:1 G4:2  A4:.5 C5:.5 D5:.5 E5:.5 F5:1.5 E5:.5  D5:1 E5:.5 D5:.5 C5:2  Bb4:1 C5:.5 D5:.5 C5:1 Bb4:.5 G4:.5  A4:3 r:1', '0m 8M 10m 10m 5m 3M 10m 0m', ['elden', 'arpla']],
  4: ['C4', 0, 'r:.5 G4:.5 C5:.5 D5:.5 Eb5:1.5 D5:.5  C5:1 D5:.5 C5:.5 G4:2  r:.5 Ab4:.5 D5:.5 Eb5:.5 F5:1.5 Eb5:.5  D5:1 Eb5:.5 D5:.5 B4:2  r:.5 C5:.5 Eb5:.5 F5:.5 G5:1.5 F5:.5  Eb5:1 F5:.5 Eb5:.5 C5:2  B4:.5 C5:.5 D5:.5 F5:.5 Eb5:.5 D5:.5 C5:.5 B4:.5  C5:3 r:1', '0m 0m 5m 77 0m 8M 77 0m', ['klarnet', 'keman', 'ksilofon']],
  3: ['G3', 0, 'G3:2 D3:2  G3:1.5 A3:.5 Bb3:2  A3:1.5 G3:.5 F#3:1.5 E3:.5  D3:3.5 r:.5  G3:2 D3:2  Eb3:1.5 F3:.5 G3:2  A3:.5 Bb3:.5 A3:1 F#3:.5 E3:.5 F#3:1  G3:3 r:1', '0m 0m 7M 7M 0m 8M 7M 0m', ['pasa', 'kanat', 'pirincarka']],
  2: ['G4', 0, 'G4:1 A4:.5 Bb4:.5 D5:1 C#5:.5 Bb4:.5  A4:1 C#5:1 Bb4:.5 A4:.5 G4:1  A4:1 Bb4:.5 C#5:.5 Eb5:1 D5:.5 C#5:.5  A4:.5 Bb4:.5 A4:.5 F#4:.5 G4:1.5 r:.5  G4:1 A4:.5 Bb4:.5 D5:.5 G5:1.5  F#5:.5 Eb5:.5 D5:.5 C#5:.5 Bb4:1 A4:1  Eb5:.5 D5:.5 C#5:.5 D5:.5 Eb5:.5 D5:.5 C#5:.5 Bb4:.5  A4:.5 C#5:.5 D5:.5 F#5:.5 G5:1.5 r:.5', '0m 7M 8M 0m 0m 7M 8M 0m', ['klarnet', 'keman', 'darbuka']],
  1: ['D4', 0, 'A4:.5 Bb4:.5 A4:.5 F#4:1 r:.5 D5:1  C5:.5 Bb4:.5 A4:.5 G4:.5 F#4:1.5 r:.5  G4:.5 A4:.5 Bb4:.5 G4:1 r:.5 Eb5:1  D5:.5 C5:.5 Bb4:.5 A4:.5 A4:1.5 r:.5  Bb4:.5 C5:.5 D5:1 Bb4:.5 G4:.5 r:1  C5:.5 Bb4:.5 A4:.5 G4:.5 Eb5:1 D5:.5 C5:.5  Bb4:.5 A4:.5 G4:.5 F#4:.5 Eb4:.5 F#4:.5 A4:1  D4:1 r:.5 A4:.5 D5:1 r:1', '0M 0M 1M 0M 5m 10m 0M 0M', ['klarnet', 'keman', 'pirinc', 'ksilofon', 'darbuka', 'pirincarka']],
};
const SIRA13 = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], KATLA = (m, a, b) => { while (m > b) m -= 12; while (m < a) m += 12; return m; };

export function bolum13({ c, n, ezgi, el, guc }) {
  const D0 = n('D4');
  const calan = (no) => (k) => {
    const [ton, okt, met, akor, ne] = PARCA13[no], z = SIRA13.indexOf(no), yuk = z === 11 ? 12 : z, kay = D0 + yuk - n(ton) + (no === 3 ? -12 : 0), E = ezgi(met).map(([t, m, d]) => [t, m + kay + okt, d]), en = Math.max(...E.map(([, m]) => m)), ind = en > 87 ? -12 : 0, g0 = z / 11, var_ = (a) => ne.includes(a);
    const M = E.map(([t, m, d]) => [t, m + ind, d]), A = akor.split(' ').map((a) => { const r = /^(\d+)([mM7h])$/.exec(a), kok = D0 + yuk + +r[1] % 12; return [KATLA(kok, 36, 47), TUR[r[2]].map((q) => KATLA(kok + q, 55, 67)), KATLA(kok + 7, 38, 49)]; });
    // Ezgi
    M.forEach(([t, m, d], i) => {
      const x = el(t * V, 0.006), uz = d >= 1, olcu = floor(t / 4);
      if (var_('kutu')) k.ekle(c.kutu(m + (no === 6 ? 0 : 12), guc(uz ? 0.7 : 0.55), 2.2), x, no === 12 ? 0.78 : 0.4, 0.3);
      if (var_('klarnet')) { if (uz) k.ekle(c.klarnet(m + 1, 0.05, 0.5), x - 0.05, 0.5, -0.2); k.ekle(c.klarnet(m, d * V * (uz ? 0.94 : 0.82), guc(uz ? 1 : 0.82), uz ? -0.6 : 0), x, var_('keman') ? 0.6 : 0.8, -0.2); }
      if (var_('keman')) k.ekle(c.keman(m, d * V * 1.02, guc(uz ? 1 : 0.84), uz ? -0.7 : -0.15), x, var_('klarnet') ? 0.56 : 0.86, 0.22);
      if (var_('fagotla')) k.ekle(c.fagot(m - 24, d * V * 0.6, guc(0.95)), x, 0.5, 0.24);
      if (var_('pasa')) { k.ekle(c.fagot(m + (m < 44 ? 12 : 0), d * V * 0.86, guc(1.1), uz ? -1 : 0), x, 0.95, -0.1); if (uz) k.ekle(c.klarnet(m + 24 + (m < 44 ? 12 : 0), d * V * 0.5, guc(0.5)), x + V / 2, 0.4, 0.4); }
      if (var_('arpla')) k.ekle(c.kanun(m, d * V, guc(0.8)), x + (no === 7 ? V / 2 : 0), 0.46, -0.4);
      if (var_('elden')) { const kim = floor(olcu / 1) % 3, f = [() => c.klarnet(m, d * V * 0.9, guc(0.95), uz ? -0.6 : 0), () => c.keman(m, d * V, guc(1), uz ? -0.7 : 0), () => c.ksilofon(m, guc(1.2))][kim]; k.ekle(f(), x, 0.8, [-0.45, 0.45, 0][kim]); if (kim === 2) k.ekle(c.kanun(m, d * V, guc(1)), x, 0.6); }
      if (var_('ksilofon') && (d <= 0.5 || no === 6)) k.ekle(c.ksilofon(m + 12 > 96 ? m : m + 12, guc(0.6)), x, 0.34, 0.45);
      if (var_('pirinc')) k.ekle(c.pirinc(m, d * V * 0.86, guc(0.95)), x, 0.34, 0.05); void i;
    });
    // Zemin: başta yalnız nefes, tırmandıkça bas, tel, galop
    A.forEach(([kok, us, bes], i) => {
      const b = i * 4, sonra = A[(i + 1) % 8][0];
      if (var_('yaylii')) { us.forEach((m, j) => k.ekle(c.yayli(m, 4 * V, 0.5), b * V, 0.3, j * 0.5 - 0.5)); k.ekle(c.kanun(kok + 12, 2 * V, 0.7), b * V, 0.6, -0.3); us.forEach((m, j) => k.ekle(c.kanun(m, V, 0.4), el((b + 1 + j) * V, 0.01), 0.5, 0.3)); k.ekle(c.bas(kok, 3 * V, 0.6), b * V, 0.5); return; }
      k.ekle(c.bas(kok, V * 0.9, guc(1)), el(b * V, 0.004), 0.76); k.ekle(c.bas(bes, V * 0.85, guc(0.88)), el((b + 2) * V, 0.004), 0.7); if (g0 > 0.35) for (const w of [1, 3]) k.ekle(c.bas(w === 3 && i % 2 ? KATLA(sonra - 1, 36, 47) : us[w === 1 ? 1 : 2] - 24 + (us[1] < 60 ? 12 : 0), V * 0.5, guc(0.6)), el((b + w) * V, 0.004), 0.5);
      for (let w = 0; w < 4; w++) { us.forEach((m, j) => k.ekle(c.piyano(m, V * 0.26, guc(0.66 + 0.2 * g0)), el((b + w + 0.5) * V, 0.004) + j * 0.004, 0.27, 0.18)); k.ekle(c.firca(0.08, guc(0.7 + 0.4 * g0)), (b + w + 0.5) * V, 0.46, -0.3); k.ekle(c.dum(guc(w % 2 ? 0.4 : 0.8)), (b + w) * V, 0.4 + 0.16 * g0); if (g0 > 0.25) k.ekle(c.tek(guc(0.24), 0.8), (b + w + 0.75) * V, 0.4, 0.25); }
      us.forEach((m, j) => k.ekle(c.yayli(m, 4 * V, 0.45 + 0.3 * g0), b * V, 0.14 + 0.08 * g0, j * 0.5 - 0.5));
      if (var_('kastanyet')) for (const t of [0, 0.5, 0.75, 1, 1.5, 2, 2.5, 2.75, 3, 3.5]) k.ekle(c.tek(guc(0.42), 2.1), (b + t) * V, 0.5, 0.4);
      if (var_('tren')) for (let t = 0; t < 4; t += 0.25) k.ekle(c.firca(0.05, guc(t % 1 ? 0.5 : 0.9)), (b + t) * V, 0.42, 0.35);
      if (var_('kanat')) for (let t = 0; t < 4; t += 0.25) k.ekle(c.keman(us[(t * 4) % 3] + 12, V * 0.2, guc(0.42)), (b + t) * V, 0.3, 0.45);
      if (var_('darbuka')) { for (const [t, a] of [[0, 1], [1.5, 0.7], [2, 1]]) k.ekle(c.dum(guc(a)), (b + t) * V, 0.6); for (const [t, a] of [[0.5, 0.3], [1, 0.5], [2.5, 0.3], [3, 0.55], [3.25, 0.3], [3.5, 0.45]]) k.ekle(c.tek(guc(a), 1.1), (b + t) * V, 0.55, -0.3); }
      if (var_('pirincarka')) { if (i % 2) for (const t of [2.5, 3.5]) us.forEach((m, j) => k.ekle(c.pirinc(m + (g0 > 0.8 ? 12 : 0), 0.13, guc(0.85)), (b + t) * V, 0.17, j * 0.35 - 0.35)); }
      if (i % 4 === 3) for (let t = 0; t < 4; t++) k.ekle(c.tek(0.3 + t * 0.14, 0.9), (b + 3 + t / 4) * V, 0.44, 0.1); if (i % 4 === 0) k.ekle(c.timpani(KATLA(kok, 36, 47) - 0, 0.5 + 0.4 * g0), b * V, 0.36);
    });
  };
  return Object.fromEntries(SIRA13.map((no) => [`z${no}`, [SURE13, calan(no), no === 12 ? 0.32 : 0.14]]));
}

/** Hicaz ezginin majöre dönmüş hali: mi bemol mi, si bemol si, do diyez olur. */
const MAJ13 = `A4:.5 B4:.5 A4:.5 F#4:1 r:.5 D5:1  C#5:.5 B4:.5 A4:.5 G4:.5 F#4:1.5 r:.5  G4:.5 A4:.5 B4:.5 G4:1 r:.5 E5:1  D5:.5 C#5:.5 B4:.5 A4:.5 A4:1.5 r:.5
  B4:.5 C#5:.5 D5:1 B4:.5 G4:.5 r:1  C#5:.5 B4:.5 A4:.5 G4:.5 E5:1 D5:.5 C#5:.5  B4:.5 A4:.5 G4:.5 F#4:.5 E4:.5 F#4:.5 A4:1  D4:1 r:.5 A4:.5 D5:1 r:1`;
const MAJ13B = `F#5:1.5 E5:.5 D5:1 A4:1  B4:.5 D5:.5 G5:1 F#5:1 r:1  E5:1.5 D5:.5 C#5:1 A4:1  B4:.5 C#5:.5 D5:.5 E5:.5 F#5:2  G5:1.5 F#5:.5 E5:1 B4:1  C#5:.5 E5:.5 A5:1 G5:1 F#5:1  E5:.5 F#5:.5 G5:.5 E5:.5 C#5:.5 A4:.5 B4:.5 C#5:.5  D5:2 r:2`;
export const sesler13 = ({ c, n, TEK, ezgi }) => {
  const S = sin, tahta = (k, z, g = 1, t = 0.6) => { k.ekle(c.tek(g, t), z); k.ekle(c.supurme(240, 120, 0.04, 0.7 * g), z); }, kagit = (k, z, g = 1) => { for (let i = 0; i < 7; i++) k.ekle(c.hisirti(0.05, 2200 + 1800 * random(), 5200, g * (1 - i * 0.09), 0.8), z + i * 0.022); }, boink = (k, z, f, g = 1) => k.ekle(c.uret(0.5, (t) => S(2 * PI * (f + f * 0.5 * S(t * 36) * exp(-t * 7)) * t) * 0.5 * exp(-t * 7) * g), z), arp = (k, notlar, z, ara, g = 0.8, sn = 0.5) => notlar.forEach((m, i) => k.ekle(c.kanun(n(m), sn, g), z + i * ara, 0.7, i * 0.12 - 0.3));
  const duduk = (k, z, sn, f, g = 1) => k.ekle(c.uret(sn, (t) => { let y = 0; for (const [q, a] of [[1, 1], [1.5, 0.8], [2, 0.5], [3, 0.3], [4.02, 0.16]]) y += a * S(2 * PI * f * q * t + 0.6 * S(2 * PI * 5 * t)); return y * 0.24 * g * Math.min(1, t / 0.07) * Math.min(1, (sn - t) / 0.18); }), z), akor = (k, z, l, sn, g = 1) => l.forEach((m, j) => { k.ekle(c.yayli(n(m), sn, g), z, 0.34, j * 0.3 - 0.75); if (j > 1) k.ekle(c.pirinc(n(m), sn * 0.7, 0.9 * g), z + 0.01, 0.22, j * 0.2 - 0.6); });
  return {
    /** Kâğıt çember yırtılır: davul, yırtık, yukarı akan arp. Oyun her çemberde perdesini yükseltir. */
    cember: TEK(1.3, (k) => { kagit(k, 0, 1.3); k.ekle(c.dum(1.4), 0); k.ekle(c.firca(0.5, 1.6), 0, 0.8); arp(k, ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'], 0.02, 0.035, 0.9); k.ekle(c.pirinc(n('D4'), 0.16, 0.9), 0.02, 0.34); k.ekle(c.pirinc(n('A4'), 0.22, 0.9), 0.02, 0.3); }, 0.2),
    avucGeldi: TEK(0.5, (k) => { k.ekle(c.hisirti(0.36, 300, 1500, 0.6, 1.2), 0); }, 0.12),
    avucTuttu: TEK(0.6, (k) => { k.ekle(c.supurme(200, 90, 0.1, 0.9), 0); k.ekle(c.hisirti(0.1, 900, 300, 0.7), 0); k.ekle(c.fagot(n('D3'), 0.12, 0.9), 0.05, 0.6); k.ekle(c.fagot(n('A3'), 0.16, 0.9), 0.16, 0.6); }, 0.16),
    avucAtti: TEK(1.1, (k) => { k.ekle(c.supurme(140, 920, 0.34, 0.8, 0.6), 0); k.ekle(c.hisirti(0.4, 400, 3600, 0.9, 1.1), 0); k.ekle(c.dum(1.3), 0); arp(k, ['A4', 'D5', 'F#5', 'A5', 'D6'], 0.04, 0.04, 0.8, 0.3); }, 0.2),
    avucKurtardi: TEK(0.9, (k) => { k.ekle(c.supurme(190, 80, 0.13, 1), 0); k.ekle(c.hisirti(0.14, 700, 260, 0.9), 0); [['D4', 0.12], ['F#4', 0.22], ['A4', 0.32]].forEach(([m, z]) => k.ekle(c.klarnet(n(m), 0.1, 0.8), z, 0.5)); }, 0.18),
    kapanAcildi: TEK(0.5, (k) => { k.ekle(c.uret(0.4, (t) => (S(2 * PI * 2300 * t) + 0.6 * S(2 * PI * 3470 * t)) * 0.16 * exp(-t * 11)), 0); k.ekle(c.hisirti(0.18, 1800, 4200, 0.4), 0); }, 0.2),
    kapanKapandi: TEK(0.6, (k) => { k.ekle(c.uret(0.5, (t) => (S(2 * PI * 1900 * t) + 0.7 * S(2 * PI * 2810 * t) + 0.4 * S(2 * PI * 4400 * t)) * 0.24 * exp(-t * 9)), 0.01); k.ekle(c.tek(0.8, 2.4), 0); }, 0.2),
    vapurCikti: TEK(1.4, (k) => { k.ekle(c.hisirti(1.1, 260, 2600, 1.1, 0.8), 0); k.ekle(c.supurme(60, 150, 0.7, 0.8), 0); for (let i = 0; i < 9; i++) k.ekle(c.supurme(300 + random() * 500, 700 + random() * 700, 0.05, 0.3), 0.1 + random() * 0.6); }, 0.22),
    vapurAldi: TEK(0.5, (k) => { tahta(k, 0, 0.9, 0.7); k.ekle(c.hisirti(0.3, 1200, 3000, 0.7), 0); }, 0.16),
    vapurTepede: TEK(1.7, (k) => { duduk(k, 0, 0.34, 146.8, 0.9); duduk(k, 0.42, 1, 146.8, 1.1); k.ekle(c.hisirti(1.1, 1500, 700, 0.4, 0.8), 0.4); }, 0.26),
    vapurAtti: TEK(0.9, (k) => { k.ekle(c.hisirti(0.5, 500, 4200, 1.2, 0.9), 0); k.ekle(c.supurme(160, 860, 0.3, 0.7, 0.6), 0); arp(k, ['A4', 'D5', 'F#5', 'A5'], 0.05, 0.05, 0.7, 0.3); }, 0.2),
    vapurDaldi: TEK(1.3, (k) => { k.ekle(c.hisirti(1, 2600, 240, 1.2, 0.8), 0); k.ekle(c.supurme(130, 45, 0.5, 1), 0); }, 0.24),
    tramKalkti: TEK(1.5, (k) => { for (const z of [0, 0.2]) k.ekle(c.uret(1.1, (t) => (S(2 * PI * 1318 * t) + 0.5 * S(2 * PI * 2650 * t) + 0.25 * S(2 * PI * 3980 * t)) * 0.4 * exp(-t * 4.4)), z); k.ekle(c.hisirti(0.8, 200, 900, 0.7), 0.1); k.ekle(c.supurme(70, 150, 0.8, 0.6), 0.1); }, 0.22),
    tramDurdu: TEK(0.9, (k) => { k.ekle(c.uret(0.5, (t) => S(2 * PI * (2100 - 700 * t) * t) * 0.12 * exp(-t * 3)), 0); k.ekle(c.hisirti(0.5, 1800, 400, 0.7), 0); tahta(k, 0.42, 0.8); }, 0.16),
    topGeldi: TEK(0.4, (k) => { boink(k, 0, 190, 0.7); }, 0.12), topAtladi: TEK(0.5, (k) => { [['A5', 0], ['D6', 0.06]].forEach(([m, z]) => k.ekle(c.ksilofon(n(m), 0.9), z, 0.7)); }, 0.18),
    topCarpti: TEK(0.6, (k) => { boink(k, 0, 280, 1.2); k.ekle(c.dum(1.1), 0); tahta(k, 0.02, 0.8); }, 0.16),
    dostTuttu: TEK(0.5, (k) => { k.ekle(c.kanun(n('D4'), 0.2, 0.9), 0, 0.8); k.ekle(c.ksilofon(n('D5'), 0.9), 0, 0.6); k.ekle(c.supurme(220, 110, 0.06, 0.7), 0); }, 0.16),
    dostAtti: TEK(0.7, (k) => { k.ekle(c.hisirti(0.24, 600, 3400, 0.7, 1), 0); k.ekle(c.pirinc(n('D4'), 0.1, 0.9), 0, 0.4); k.ekle(c.pirinc(n('A4'), 0.16, 0.95), 0.07, 0.44); k.ekle(c.kanun(n('D5'), 0.3, 0.9), 0.07, 0.7); }, 0.18),
    /** Tepede müzik susar; tek bir ışık sesi. */
    tepede: TEK(3.4, (k) => { ['D4', 'A4', 'D5', 'F#5'].forEach((m, j) => k.ekle(c.yayli(n(m), 2.2, 0.6), j * 0.14, 0.34, j * 0.4 - 0.6)); arp(k, ['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.1, 0.1, 0.5, 1); }, 0.46),
    mendilCozuldu: TEK(1.6, (k) => { k.ekle(c.hisirti(0.3, 700, 3000, 0.8, 1), 0); k.ekle(c.kutu(n('A5'), 0.9, 1.3), 0.1, 0.8); k.ekle(c.kutu(n('D6'), 0.9, 1.4), 0.22, 0.8); k.ekle(c.kanun(n('D4'), 0.8, 0.7), 0.1, 0.6); }, 0.36),
    isigaVardi: TEK(2.6, (k) => { ['D6', 'F#6', 'A6'].forEach((m, i) => k.ekle(c.kutu(n(m), 0.8, 2), i * 0.09, 0.7)); ['D3', 'A3', 'D4', 'F#4', 'A4'].forEach((m, j) => k.ekle(c.yayli(n(m), 1.9, 0.5 + j * 0.06), 0, 0.3, j * 0.35 - 0.7)); }, 0.5),
    // --- Salon ---
    oksuruk13: TEK(0.7, (k) => { for (const [z, g] of [[0, 1], [0.24, 0.8]]) { k.ekle(c.hisirti(0.12, 900, 420, 1.1 * g, 1.6), z); k.ekle(c.uret(0.13, (t) => S(2 * PI * (190 - 420 * t) * t) * 0.4 * g * exp(-t * 18)), z); } }, 0.42),
    gicirti13: TEK(0.6, (k) => k.ekle(c.uret(0.42, (t) => S(2 * PI * (520 + 260 * S(t * 9)) * t) * 0.14 * (0.5 + 0.5 * S(2 * PI * 46 * t)) * Math.min(1, t / 0.03) * exp(-t * 3)), 0), 0.4),
    tekAlkis13: TEK(1.2, (k) => { for (const z of [0, 0.3, 0.56]) { k.ekle(c.hisirti(0.05, 1500, 900, 1.3, 1.2), z); k.ekle(c.tek(0.5, 0.7), z); } }, 0.4),
    alkis13: TEK(2.6, (k) => { k.ekle(c.alkis(2.5, 1), 0, 0.8, -0.2); k.ekle(c.alkis(2.3, 2), 0.12, 0.6, 0.3); }, 0.2),
    cek13: TEK(0.4, (k) => { k.ekle(c.hisirti(0.18, 500, 1700, 0.9, 1.4), 0); k.ekle(c.kanun(n('D4') + 3, 0.1, 0.8), 0, 0.7); k.ekle(c.kanun(n('A4') + 1, 0.12, 0.7), 0.06, 0.6); }, 0.14),
    karo13: TEK(1.2, (k) => { for (let i = 0; i < 9; i++) k.ekle(c.hisirti(0.03, 2000, 3800, 0.7), i * 0.035); arp(k, ['C5', 'Eb5', 'G5', 'C6'], 0.05, 0.06, 0.8, 0.3); k.ekle(c.klarnet(n('G5'), 0.3, 0.8, -2), 0.34, 0.6); }, 0.22),
    tokmak13: TEK(1.4, (k) => { for (const z of [0, 0.16, 0.42]) k.ekle(c.uret(0.8, (t) => (S(2 * PI * 420 * t) + 0.6 * S(2 * PI * 1130 * t) + 0.3 * S(2 * PI * 1910 * t)) * 0.36 * exp(-t * 8)), z); }, 0.26),
    dev13: TEK(1.4, (k) => { k.ekle(c.supurme(110, 32, 0.6, 1.4, 0.7), 0); k.ekle(c.timpani(n('D2'), 1.2), 0); k.ekle(c.hisirti(0.7, 500, 160, 1), 0); for (let i = 0; i < 4; i++) tahta(k, 0.1 + i * 0.09, 0.5); }, 0.24),
    asil13: TEK(0.9, (k) => { k.ekle(c.uret(0.7, (t) => S(2 * PI * (110 + 190 * t) * t) * 0.3 * (0.6 + 0.4 * S(2 * PI * 23 * t)) * Math.min(1, t / 0.05) * Math.min(1, (0.7 - t) / 0.1)), 0); k.ekle(c.fagot(n('A2'), 0.3, 1, 3), 0, 0.7); k.ekle(c.fagot(n('D3'), 0.36, 1, 4), 0.3, 0.7); }, 0.16),
    trampet13: TEK(3, (k) => { for (let i = 0; i < 62; i++) k.ekle(c.firca(0.06, 0.4 + 0.5 * (i / 62)), i * 0.045, 0.5, 0.1); k.ekle(c.timpani(n('D2'), 0.4), 0); }, 0.2),
    pat13: TEK(1.8, (k) => { k.ekle(c.supurme(400, 1500, 0.07, 1.2, 0.6), 0); k.ekle(c.dum(1.8), 0.04); k.ekle(c.timpani(n('D2'), 1.4), 0.04); k.ekle(c.hisirti(1.1, 5200, 900, 1.2, 0.7), 0.04); akor(k, 0.05, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 1.1, 1); }, 0.3),
  };
};

/** Bitişin iki parçası: sihirbaz çıkınca başlayan zafer yürüyüşü ve şapka oyuncuya uçarken gelen kapanış. */
export function bitis13({ c, n, ezgi }) {
  const kos = (k, met, v, z0, g = 1) => { for (const [t, m, d] of ezgi(met)) { const x = z0 + t * v, u = d >= 1; k.ekle(c.keman(m, d * v * 1.02, g, u ? -0.7 : -0.1), x, 0.7, 0.18); k.ekle(c.klarnet(m, d * v * 0.9, 0.9 * g), x, 0.5, -0.24); k.ekle(c.pirinc(m, d * v * 0.84, 0.95 * g), x, 0.32, 0.05); if (d <= 0.5) k.ekle(c.ksilofon(m + 12, 0.5 * g), x, 0.34, 0.45); } };
  const akor = (k, z, l, sn, g = 1) => l.forEach((m, j) => { k.ekle(c.yayli(n(m), sn, g), z, 0.34, j * 0.3 - 0.75); if (j > 1) k.ekle(c.pirinc(n(m), sn * 0.7, 0.9 * g), z + 0.01, 0.22, j * 0.2 - 0.6); });
  return {
    zafer13: [33, (k) => {
      const v = 60 / 126, bar = [['D', [0, 4, 7]], ['D', [0, 4, 7]], ['G', [0, 4, 7]], ['D', [0, 4, 7]], ['G', [0, 4, 7]], ['A', [0, 4, 10]], ['A', [0, 4, 10]], ['D', [0, 4, 7]], ['D', [0, 4, 7]], ['G', [0, 4, 7]], ['A', [0, 4, 10]], ['D', [0, 4, 7]], ['E', [0, 3, 7]], ['A', [0, 4, 10]], ['A', [0, 4, 10]], ['D', [0, 4, 7]]], z0 = 0.5;
      kos(k, MAJ13, v, z0); kos(k, MAJ13B, v, z0 + 32 * v, 1.04);
      bar.forEach(([a, q], i) => { const kok = KATLA(n(`${a}2`), 36, 47), us = q.map((x) => KATLA(kok + x, 55, 67)), b = i * 4; k.ekle(c.bas(kok, v * 0.9, 1), z0 + b * v, 0.8); k.ekle(c.bas(KATLA(kok + 7, 38, 49), v * 0.85, 0.9), z0 + (b + 2) * v, 0.74); for (const w of [1, 3]) k.ekle(c.bas(KATLA(kok + q[1], 38, 50), v * 0.5, 0.6), z0 + (b + w) * v, 0.5); for (let w = 0; w < 4; w++) { us.forEach((m, j) => k.ekle(c.piyano(m, v * 0.26, 0.82), z0 + (b + w + 0.5) * v + j * 0.004, 0.27, 0.18)); k.ekle(c.firca(0.09, 1), z0 + (b + w + 0.5) * v, 0.46, -0.3); k.ekle(c.dum(w % 2 ? 0.45 : 0.9), z0 + (b + w) * v, 0.54); k.ekle(c.tek(0.26, 0.8), z0 + (b + w + 0.75) * v, 0.4, 0.25); } us.forEach((m, j) => { k.ekle(c.yayli(m, 4 * v, 0.8), z0 + b * v, 0.24, j * 0.5 - 0.5); if (i % 2) for (const t of [2.5, 3.5]) k.ekle(c.pirinc(m + 12, 0.13, 0.8), z0 + (b + t) * v, 0.16, j * 0.35 - 0.35); }); if (i % 4 === 0) { k.ekle(c.timpani(n('D2'), 0.9), z0 + b * v, 0.4); k.ekle(c.firca(0.9, 1.4), z0 + b * v, 0.5, 0.2); } });
    }, 0.18],
    son13: [8, (k) => {
      for (let i = 0; i < 24; i++) k.ekle(c.firca(0.06, 0.4 + i * 0.03), i * 0.036, 0.6); k.ekle(c.supurme(180, 900, 0.86, 0.5, 1.4), 0); ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'].forEach((m, i) => { k.ekle(c.kanun(n(m), 0.2, 0.7), i * 0.072, 0.6); k.ekle(c.keman(n(m), 0.1, 0.7), i * 0.072, 0.4); });
      akor(k, 0.9, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5'], 1.9, 1.1); k.ekle(c.dum(1.8), 0.9); k.ekle(c.timpani(n('D2'), 1.4), 0.9); k.ekle(c.firca(1.6, 1.8), 0.9, 0.8); k.ekle(c.bas(n('D2'), 1.8, 1.1), 0.9, 0.9);
      [['A5', 2.7, 0.8], ['B5', 3, 0.7], ['A5', 3.3, 0.75], ['F#5', 3.6, 0.7], ['D6', 4.15, 0.9]].forEach(([m, z, g]) => k.ekle(c.kutu(n(m), g, 2.2), z, 0.8, 0.1)); ['D4', 'F#4', 'A4'].forEach((m, i) => k.ekle(c.kanun(n(m), 1.4, 0.5), 4.2 + i * 0.12, 0.6)); k.ekle(c.tek(0.5, 1.4), 5.3, 0.6); k.ekle(c.kutu(n('D7') - 12, 0.6, 2), 5.3, 0.6);
    }, 0.34],
  };
}
