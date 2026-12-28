// 12. bölümün müziği: re nihavent bir vals. Şapkanın dibinde müzik kutusu ezginin yalnızca kalan notalarını çalar; eksik notalar ancak sonda geri gelir.
const V = 0.6, VK = 0.31, { sin, PI, exp } = Math;
export const SURE12 = 32 * 3 * V, SURE12K = 32 * 3 * VK;
/** [vuruş, süre, re'den yarım ses, müzik kutusunda çalınır mı] */
const EZGI12 = [
  [[0, 2, 12, 1], [2, 1, 7, 1]], [[0, 1, 8, 1], [1, 1, 7], [2, 1, 5]], [[0, 2, 7, 1], [2, 1, 3]], [[0, 3, 2, 1]], [[0, 1, 3, 1], [1, 1, 5, 1], [2, 1, 7, 1]], [[0, 2, 8], [2, 1, 12]], [[0, 2, 11, 1], [2, 1, 14]], [[0, 3, 12, 1]],
  [[0, 2, 12, 1], [2, 1, 7]], [[0, 1, 8], [1, 1, 10], [2, 1, 12, 1]], [[0, 2, 15, 1], [2, 1, 12]], [[0, 3, 10, 1]], [[0, 1, 8, 1], [1, 1, 7, 1], [2, 1, 8]], [[0, 2, 12, 1], [2, 1, 8]], [[0, 1, 7], [1, 1, 5], [2, 1, 2]], [[0, 3, 0, 1]],
  [[0, 2, 15, 1], [2, 1, 14, 1]], [[0, 1, 12, 1], [1, 1, 10], [2, 1, 7]], [[0, 2, 8, 1], [2, 1, 12]], [[0, 3, 10]], [[0, 2, 12, 1], [2, 1, 14, 1]], [[0, 1, 15, 1], [1, 1, 17], [2, 1, 19]], [[0, 2, 17, 1], [2, 1, 14]], [[0, 3, 19, 1]],
  [[0, 2, 19], [2, 1, 15, 1]], [[0, 1, 17, 1], [1, 1, 15, 1], [2, 1, 14, 1]], [[0, 2, 15], [2, 1, 12]], [[0, 1, 14, 1], [1, 1, 11], [2, 1, 7]], [[0, 1, 8, 1], [1, 1, 12, 1], [2, 1, 17, 1]], [[0, 2, 15], [2, 1, 14]], [[0, 2, 11, 1], [2, 1, 14]], [[0, 3, 12, 1]],
];
const A12 = { D: [38, 45, [57, 62, 65]], G: [43, 50, [58, 62, 67]], A: [45, 52, [57, 61, 67]], Bb: [46, 53, [58, 62, 65]], F: [41, 48, [57, 60, 65]], C: [48, 55, [58, 60, 64]] };
const AKOR12 = ['D', 'G', 'D', 'A', 'Bb', 'G', 'A', 'D', 'D', 'Bb', 'Bb', 'F', 'G', 'G', 'A', 'D', 'F', 'F', 'Bb', 'C', 'G', 'D', 'C', 'A', 'D', 'G', 'Bb', 'A', 'G', 'D', 'A', 'D'];

export function bolum12({ c, el, guc }) {
  const gez = (f) => EZGI12.forEach((olcu, i) => f({ i, olcu, z: i * 3, a: A12[AKOR12[i]], son: i % 8 === 7 }));
  /** Sakin: notaları eksik müzik kutusu, altında nefes gibi yaylılar; uzakta tek bir klarnet arada bir cevap verir. */
  function sakin(k) {
    gez(({ i, olcu, z, a: [kok, bes, us], son }) => {
      for (const [t, d, n, var_] of olcu) if (var_) { k.ekle(c.kutu(74 + n, guc(d > 1 ? 0.62 : 0.5), 2.6), el((z + t) * V, 0.014), 0.72, 0.14); if (d >= 2) k.ekle(c.kutu(86 + n, 0.14, 1.8), (z + t) * V + 0.02, 0.4, 0.4); }
      k.ekle(c.kanun(kok < 40 ? kok + 12 : kok, 2 * V, guc(0.5)), el(z * V, 0.01), 0.5, -0.3); if (i % 2 === 0) k.ekle(c.kanun(us[1], V, guc(0.34)), el((z + 1) * V, 0.012), 0.42, -0.42); if (i % 4 === 1) k.ekle(c.kanun(us[2], V, guc(0.34)), el((z + 2) * V, 0.012), 0.42, 0.42);
      us.forEach((m, j) => k.ekle(c.yayli(m - (j === 2 ? 12 : 0), 3 * V, 0.36), z * V, 0.2, j * 0.5 - 0.5)); if (i % 8 === 0) k.ekle(c.yayli(kok, 5.6 * V, 0.6), z * V, 0.3);
      if (i === 3 || i === 11 || i === 19 || i === 23) { const [p, q] = i > 16 ? [us[2] + 12, us[1] + 12] : [us[1] + 12, us[2]]; k.ekle(c.klarnet(p, 1.1 * V, 0.44, -0.6), (z + 1) * V, 0.4, -0.5); k.ekle(c.klarnet(q, 1.6 * V, 0.38, -0.4), (z + 2.1) * V, 0.36, -0.5); } if (son) k.ekle(c.kutu(98, 0.1, 1.4), (z + 2.5) * V, 0.4, 0.5); void bes;
    });
  }
  /** Nöbetçilerin yanında: parmak ucunda yürüyen teller ve fagot. Sakin ezginin üstüne eklenir. */
  function parmak(k) {
    gez(({ i, olcu, z, a: [kok, bes, us], son }) => {
      const B = kok < 40 ? kok + 12 : kok; for (const [t, m, s] of [[0, B, 1], [1, us[0], 0.6], [1.5, us[1], 0.5], [2, bes, 0.8], [2.5, us[2], 0.5]]) k.ekle(c.kanun(m, V * 0.22, guc(s * 0.9)), el((z + t) * V, 0.006), 0.8, t % 1 ? 0.3 : -0.2);
      if (i % 2 === 0) for (const [j, m] of [us[0], us[1], us[2]].entries()) k.ekle(c.fagot(m - 12, V * 0.2, guc(0.8)), el((z + j) * V, 0.006), 0.42, 0.22); else k.ekle(c.fagot(olcu[0][2] + 50, V * 0.34, guc(0.9), -1), z * V, 0.44, 0.22);
      k.ekle(c.firca(0.08, 0.5), (z + 1) * V, 0.36, 0.4); k.ekle(c.firca(0.08, 0.42), (z + 2) * V, 0.36, 0.4); if (son) k.ekle(c.tek(0.5, 1.5), (z + 2) * V, 0.4, -0.3); if (i % 4 === 2) k.ekle(c.ksilofon(us[2] + 24, 0.5), (z + 2.5) * V, 0.4, 0.5);
    });
  }
  /** Pervanelerin peşinde: tam ezgi, uçarı bir vals; kemanlar kanat gibi titrer. */
  function kosu(k) {
    gez(({ i, olcu, z, a: [kok, bes, us], son }) => {
      const B = kok < 40 ? kok + 12 : kok, guclu = i >= 16 ? 1.06 : 0.96; for (const [t, d, n] of olcu) { const x = el((z + t) * VK, 0.004), uz = d * VK * (d > 1 ? 0.94 : 0.8), g = guc(d > 1 ? 1 : 0.84) * guclu; k.ekle(c.klarnet(74 + n - (n > 14 ? 12 : 0), uz, g), x, 0.62, -0.2); k.ekle(c.keman(74 + n - (i >= 16 ? 0 : 12), uz * 1.04, g * 0.94, d > 1 ? -0.7 : -0.1), x, 0.62, 0.24); if (i >= 24) k.ekle(c.kutu(86 + n, 0.36, 0.7), x, 0.44, 0.4); }
      k.ekle(c.bas(i % 2 ? (bes > 50 ? bes - 12 : bes) : B, VK * 0.85, guc(1)), z * VK, 0.84); for (const w of [1, 2]) us.forEach((m, j) => k.ekle(c.piyano(m, VK * 0.4, guc(0.66)), el((z + w) * VK, 0.004) + j * 0.003, 0.32, 0.2)); k.ekle(c.dum(guc(0.8)), z * VK, 0.46);
      for (const w of [1, 2]) k.ekle(c.firca(0.1, guc(0.9)), (z + w) * VK, 0.44, 0.3); for (let j = 0; j < 6; j++) k.ekle(c.keman(us[[0, 2, 1, 2, 1, 2][j]] + 12, VK * 0.4, guc(j % 2 ? 0.34 : 0.46)), (z + j / 2) * VK, 0.2, 0.5); us.forEach((m, j) => k.ekle(c.yayli(m, 3 * VK, 0.42), z * VK, 0.18, j * 0.4 - 0.4));
      if (son) [0, 1, 2, 3, 4, 5].forEach((j) => k.ekle(c.tek(guc(0.26 + j * 0.07), 0.9), (z + j / 2) * VK, 0.4, -0.2)); if (i % 8 === 0) k.ekle(c.timpani(B - 12, 0.7), z * VK, 0.5);
    });
  }
  return { sakin12: [SURE12, sakin, 0.34], eldiven12: [SURE12, parmak, 0.24], kacis12: [SURE12K, kosu, 0.15] };
}

export const sesler12 = ({ c, n, TEK }) => {
  const S = sin, cam = (m, sn, v, h = 3.4) => { const f = 440 * 2 ** ((m - 69) / 12); return c.uret(sn, (t) => ((S(2 * PI * f * t) + 0.36 * S(2 * PI * f * 2.76 * t) * exp(-t * 6) + 0.16 * S(2 * PI * f * 5.4 * t) * exp(-t * 14)) * exp(-t * h) * 0.36 * v) * Math.min(1, t / 0.0015)); };
  const tahta = (k, z, g = 1, t = 0.6) => { k.ekle(c.tek(g, t), z); k.ekle(c.supurme(240, 120, 0.04, 0.7 * g), z); }, kanat = (k, z, sn, g = 1) => { for (let q = 0; q < sn; q += 0.042) k.ekle(c.hisirti(0.034, 900, 1700, g * (0.55 + 0.45 * S(q * 9) ** 2)), z + q); };
  /** Re nihavent ezginin re majöre dönmüş hali. */
  const MAJ = { 0: 0, 2: 2, 3: 4, 5: 5, 7: 7, 8: 9, 10: 11, 11: 11, 12: 12, 14: 14, 15: 16, 17: 17, 19: 19 }, AM = { D: [38, [57, 62, 66]], G: [43, [59, 62, 67]], A: [45, [57, 61, 64]], Bb: [47, [59, 62, 66]], F: [42, [57, 61, 66]], C: [45, [57, 61, 64]] };
  return {
    /** Eşya belirir: açılan kapak, üstünde tek bir cam nota. Oyun her seferinde perdesini değiştirir. */
    esyaGeldi: TEK(0.9, (k) => { tahta(k, 0, 0.5, 0.8); k.ekle(cam(n('D5'), 0.8, 0.9, 4.4), 0.012); k.ekle(c.kanun(n('D4'), 0.3, 0.5), 0.012, 0.6); }, 0.3),
    esyaGitti: TEK(0.6, (k) => { k.ekle(c.hisirti(0.4, 2600, 500, 0.5, 1.2), 0); k.ekle(c.supurme(620, 240, 0.3, 0.22), 0); }, 0.26),
    nobetciUyandi: TEK(0.8, (k) => { for (let i = 0; i < 5; i++) k.ekle(c.tek(0.7, 2.2), i * 0.022, 0.6); [['D5', 0.05, 0.09], ['D5', 0.16, 0.09], ['A5', 0.27, 0.26]].forEach(([m, z, d]) => { k.ekle(c.pirinc(n(m), d, 0.9), z, 0.6); }); k.ekle(c.tek(0.8, 1.1), 0.27); }, 0.2),
    nobetciUyudu: TEK(1.2, (k) => { k.ekle(c.fagot(n('A2'), 0.42, 0.7, 2), 0, 0.7); k.ekle(c.hisirti(0.5, 700, 260, 0.5, 1.6), 0.45); for (let i = 0; i < 6; i++) k.ekle(c.tek(0.4 - i * 0.05, 2), 0.06 + i * i * 0.014, 0.6); }, 0.22),
    /** Mızrağını uzatır: tak, dur! */
    nobetciDur: TEK(0.5, (k) => { tahta(k, 0, 1, 1.4); k.ekle(c.tek(0.8, 2.2), 0.01, 0.7); [['A4', 0.02, 0.07], ['D4', 0.11, 0.16]].forEach(([m, z, dd]) => k.ekle(c.pirinc(n(m), dd, 0.8), z, 0.5)); }, 0.18),
    nobetciItti: TEK(0.6, (k) => { k.ekle(c.uret(0.5, (t) => S(2 * PI * (260 + 130 * S(t * 38) * exp(-t * 7)) * t) * 0.5 * exp(-t * 7)), 0); tahta(k, 0, 1); }, 0.18),
    askiyaTakildi: TEK(0.6, (k) => { tahta(k, 0, 0.9, 0.7); tahta(k, 0.09, 0.5, 0.9); k.ekle(cam(n('A5'), 0.5, 0.5, 6), 0.02); }, 0.22),
    pasaAldi: TEK(0.8, (k) => { kanat(k, 0, 0.5, 0.9); k.ekle(c.fagot(n('D4'), 0.1, 0.8, 3), 0.02, 0.6); k.ekle(c.fagot(n('F4'), 0.14, 0.8, 3), 0.14, 0.6); }, 0.2),
    pervaneGeldi: TEK(1, (k) => { kanat(k, 0, 0.8, 0.7); ['A5', 'C6', 'D6'].forEach((m, i) => k.ekle(cam(n(m), 0.5, 0.4, 7), 0.1 + i * 0.11)); }, 0.26),
    pervaneKapti: TEK(1.1, (k) => { k.ekle(c.supurme(320, 1300, 0.26, 0.7, 0.7), 0); kanat(k, 0.1, 0.8, 1); ['D5', 'F5', 'A5', 'D6'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.2, 0.9), 0.04 + i * 0.05, 0.7)); }, 0.24),
    pervaneDagildi: TEK(0.7, (k) => { kanat(k, 0, 0.42, 1); ['D6', 'A5', 'F5'].forEach((m, i) => k.ekle(cam(n(m), 0.3, 0.45, 9), i * 0.05)); }, 0.22),
    pervaneBirakti: TEK(1.6, (k) => { kanat(k, 0, 1, 0.6); ['D5', 'F5', 'A5', 'C6', 'D6'].forEach((m, i) => k.ekle(cam(n(m), 1, 0.5, 3), 0.06 + i * 0.09)); }, 0.34),
    /** Eller havada: gerilen teller, sonra ters akan bir zil; ardından derin bir boşluk. */
    kaybolus12: TEK(3, (k) => { k.ekle(c.uret(1.3, (t) => (Math.random() * 2 - 1) * 0.5 * (t / 1.3) ** 3), 0, 0.6); ['D3', 'G#3', 'D4', 'G#4'].forEach((m, j) => k.ekle(c.yayli(n(m), 1.25, 0.9, 14), 0, 0.4, j * 0.4 - 0.6)); k.ekle(c.dum(1.6), 1.32); k.ekle(c.supurme(130, 30, 1.2, 1.2, 0.6), 1.32); k.ekle(c.timpani(n('D2'), 1.1), 1.32); k.ekle(c.hisirti(1.4, 3600, 160, 1, 0.9), 1.34); }, 0.4),
    buyukKaybolus: TEK(2.6, (k) => { k.ekle(c.supurme(70, 34, 1.6, 1.1, 0.6), 0); k.ekle(c.hisirti(1.8, 900, 120, 0.8, 0.8), 0); k.ekle(cam(n('D6'), 2, 0.3, 1.8), 0.9); }, 0.46),
    /** Biri geri geldi: yukarı akan arp, sıcak bir akor. */
    geriGetirdi: TEK(2.4, (k) => { ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.9, 0.84), i * 0.045, 0.74, i * 0.2 - 0.6)); ['D3', 'A3', 'D4', 'F#4'].forEach((m, j) => k.ekle(c.yayli(n(m), 1.4, 0.9), 0.28, 0.4, j * 0.4 - 0.6)); k.ekle(c.klarnet(n('A4'), 0.3, 0.8), 0.3, 0.6); k.ekle(c.klarnet(n('D5'), 1, 0.86, -0.8), 0.6, 0.6); }, 0.34),
    pasaKaldirdi: TEK(1.2, (k) => { kanat(k, 0, 0.9, 1); ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5'].forEach((m, i) => k.ekle(c.fagot(n(m), 0.1, 0.7), i * 0.13, 0.5)); }, 0.24),
    lambayaVardi: TEK(1.2, (k) => { k.ekle(cam(n('A5'), 1, 0.9, 3), 0); k.ekle(cam(n('D6'), 1, 0.6, 3), 0.1); for (let i = 0; i < 4; i++) k.ekle(c.tek(0.4, 2.6), 0.2 + i * 0.07, 0.6); }, 0.34),
    isikGeldi: TEK(4, (k) => { k.ekle(c.dum(1.6), 0); k.ekle(c.timpani(n('D2'), 1.2), 0); ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'].forEach((m, j) => { k.ekle(c.yayli(n(m), 2.4, 1), 0, 0.42, j * 0.3 - 0.75); if (j > 1) k.ekle(c.pirinc(n(m), 1.2, 0.9), 0.02, 0.24, j * 0.2 - 0.6); }); for (let i = 0; i < 16; i++) k.ekle(cam(n('D5') + [0, 4, 7, 12, 16, 19, 24, 28][i % 8], 1, 0.5, 3), 0.1 + i * 0.07, 0.7, (i % 5) * 0.3 - 0.6); k.ekle(c.hisirti(1.4, 1400, 6000, 0.7, 0.8), 0); }, 0.4),
    arar12: TEK(0.6, (k) => { for (let i = 0; i < 6; i++) k.ekle(c.hisirti(0.05, 700 + i * 90, 1300 + i * 160, 0.9), i * 0.075); for (let i = 0; i < 5; i++) k.ekle(c.kanun(n('A3') + i, 0.06, 0.6), i * 0.09, 0.6); }, 0.18),
    bos12: TEK(1.6, (k) => { [['A3', 0, 0.22], ['G#3', 0.26, 0.22], ['G3', 0.52, 0.7]].forEach(([m, z, d]) => k.ekle(c.fagot(n(m), d, 1, -1.4), z, 0.8)); k.ekle(c.hisirti(0.6, 900, 300, 0.4), 0.5); }, 0.26),
    buldu12: TEK(1.6, (k) => { ['D5', 'F#5', 'A5', 'D6'].forEach((m, i) => { k.ekle(cam(n(m), 1, 0.8, 3), i * 0.06); k.ekle(c.kanun(n(m) - 12, 0.4, 0.8), i * 0.06, 0.6); }); k.ekle(c.tek(0.5, 1.6), 0); }, 0.32),
    /** Sesine kavuştu: ho, ho, ho. */
    kahkaha12: TEK(1.9, (k) => { [['D4', 0], ['F#4', 0.17], ['D4', 0.33], ['F#4', 0.48], ['A4', 0.66], ['F#4', 0.86], ['D4', 1.04], ['D4', 1.2]].forEach(([m, z], i) => { k.ekle(c.fagot(n(m), 0.1, 1.1 - i * 0.05, 3), z, 0.9); k.ekle(c.klarnet(n(m) - 12, 0.1, 0.8, 2), z, 0.5); k.ekle(c.hisirti(0.05, 700, 1200, 0.5), z); }); }, 0.24),
    /** Tamamlanan ezgi: bütün notalar yerinde, bütün orkestra. */
    son12: TEK(17, (k) => {
      const v = 0.44, O = [0, 1, 2, 3, 4, 5, 6, 7, 28, 29, 30, 31]; O.forEach((no, i) => { const yum = i >= 4 && i < 8, g = yum ? 0.66 : 1, z = i * 3 * v, [kok, us] = AM[AKOR12[no]]; for (const [t, d, m0] of EZGI12[no]) { const m = 74 + MAJ[m0], x = z + t * v, uz = d * v * 0.96; k.ekle(c.keman(m, uz * 1.05, g, d > 1 ? -0.8 : -0.2), x, 0.76, 0.16); if (!yum) { k.ekle(c.klarnet(m - 12, uz, 0.9), x, 0.52, -0.24); k.ekle(c.pirinc(m - 12, uz, 0.8), x, 0.2, 0.1); } k.ekle(c.kutu(m + 12, 0.4 * g, 1.4), x, 0.5, 0.36); }
        k.ekle(c.bas(kok < 40 ? kok + 12 : kok, v * 1.4, g), z, 0.84); for (const w of [1, 2]) us.forEach((m, j) => k.ekle(c.piyano(m, v * 0.4, 0.66 * g), z + w * v + j * 0.004, 0.34, 0.2)); us.forEach((m, j) => { k.ekle(c.yayli(m, 3 * v, 0.8 * g), z, 0.28, j * 0.5 - 0.5); k.ekle(c.kanun(m, 0.5, 0.6 * g), z + j * v, 0.44, 0.4 - j * 0.4); }); if (!yum) { k.ekle(c.dum(0.9), z, 0.5); for (const w of [1, 2]) k.ekle(c.firca(0.12, 0.9), z + w * v, 0.4, 0.3); } if (i === 0 || i === 8) k.ekle(c.timpani(n('D2'), 1), z, 0.6); });
      const z = 12 * 3 * v; ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'].forEach((m, j) => k.ekle(c.yayli(n(m), 0.9, 1), z, 0.36, j * 0.3 - 0.75)); k.ekle(c.timpani(n('D2'), 1), z, 0.7);
    }, 0.3),
    dev12: TEK(2.6, (k) => { ['D2', 'A2', 'D3', 'F3'].forEach((m, j) => k.ekle(c.yayli(n(m), 1.9, 1, 7), 0, 0.46, j * 0.4 - 0.6)); k.ekle(c.timpani(n('D2'), 0.6), 0.02); k.ekle(c.timpani(n('D2'), 0.5), 0.5); k.ekle(c.keman(n('A4'), 0.7, 0.6, -1), 0.7, 0.5); k.ekle(c.keman(n('Bb4'), 0.9, 0.6, -0.6), 1.4, 0.5); }, 0.38),
    /** İki eldiven değer: tek bir temiz ses. */
    degdi12: TEK(3.2, (k) => { k.ekle(cam(n('D6'), 2.8, 1, 1.5), 0); k.ekle(cam(n('A6'), 2, 0.4, 2), 0.02); ['D4', 'F#4', 'A4', 'D5'].forEach((m, j) => { k.ekle(c.yayli(n(m), 1.8, 0.7), 0.1, 0.36, j * 0.4 - 0.6); k.ekle(c.kanun(n(m), 1.4, 0.6), 0.1 + j * 0.09, 0.6); }); }, 0.44),
    avuc12: TEK(1.6, (k) => { k.ekle(c.hisirti(0.8, 240, 900, 0.7, 0.9), 0); ['D3', 'A3', 'F#4'].forEach((m, j) => k.ekle(c.yayli(n(m), 1.1, 0.8), 0.1, 0.4, j * 0.5 - 0.5)); }, 0.34),
    kalkar12: TEK(2.6, (k) => { k.ekle(c.supurme(140, 620, 1.5, 0.5, 1.3), 0); ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'F#5', 'A5', 'D6'].forEach((m, i) => { k.ekle(c.kanun(n(m), 0.5, 0.7), i * 0.09, 0.66, i * 0.12 - 0.6); k.ekle(cam(n(m) + 12, 0.7, 0.3, 4), i * 0.09); }); k.ekle(c.timpani(n('D2'), 0.9), 0); }, 0.36),
  };
};
