// 4. bölümün müziği: "İskambil Kulesi". Do üzerinde nihavend, ağırbaşlı bir kanto. Ezginin her cümlesi bir basamak yukarıdan başlar.
// Süreler vuruş cinsindendir. 32 ölçü, dört ayrı bölüm: A B A' C. Kaçış daha hızlıdır ve her sekiz ölçüde yarım ses yukarı tırmanır.
const VS = 60 / 120, V = 60 / 138, OLCU = 32, VK = 60 / 204;
export const SURE4 = OLCU * 4 * VS, SURE4D = OLCU * 4 * V, SURE4K = OLCU * 4 * VK;

export function bolum4({ c, n, ezgi, el, guc }) {
  const AKOR = { Cm: ['C3', 'G2', ['Eb3', 'G3', 'C4']], G7: ['G2', 'D3', ['F3', 'B3', 'D4']], Ab: ['Ab2', 'Eb3', ['Eb3', 'Ab3', 'C4']], Fm: ['F2', 'C3', ['F3', 'Ab3', 'C4']], Bb: ['Bb2', 'F3', ['F3', 'Bb3', 'D4']], Eb: ['Eb3', 'Bb2', ['G3', 'Bb3', 'Eb4']], Gb: ['G2', 'Db3', ['F3', 'Bb3', 'Db4']] };
  const SIRA = 'Cm Cm Fm G7 Cm Ab Fm G7  Eb Cm Ab Bb Cm Fm G7 G7  Cm Cm Fm G7 Cm Ab G7 Cm  G7 G7 Cm Cm Fm Ab G7 G7'.split(/\s+/);
  const BAS_A = `r:.5 G4:.5 C5:.5 D5:.5 Eb5:1.5 D5:.5  C5:1 D5:.5 C5:.5 G4:2  r:.5 Ab4:.5 D5:.5 Eb5:.5 F5:1.5 Eb5:.5  D5:1 Eb5:.5 D5:.5 B4:2  r:.5 C5:.5 Eb5:.5 F5:.5 G5:1.5 F5:.5  Eb5:1 F5:.5 Eb5:.5 C5:2`;
  const E_A = ezgi(`${BAS_A}  Ab4:.5 C5:.5 Eb5:.5 D5:.5 C5:1 Ab4:1  G4:3 r:1`), E_A2 = ezgi(`${BAS_A}  Ab4:.5 C5:.5 Eb5:.5 D5:.5 B4:.5 D5:.5 F5:.5 D5:.5  C5:3 r:1`, 64);
  const E_B = ezgi(`Bb4:1 Eb5:1 G5:1.5 F5:.5  Eb5:1 D5:1 C5:2  Ab4:1 C5:1 Eb5:1.5 D5:.5  C5:1 Ab4:1 Bb4:2  G4:1 C5:1 Eb5:1.5 D5:.5  C5:1 F5:1 Ab5:2  G5:1 F5:.5 Eb5:.5 D5:1 Eb5:.5 D5:.5  B4:.5 C5:.5 D5:.5 F5:.5 G4:1 r:1`, 32);
  const E_CARP = ezgi('G4:.5 B4:.5 C5:.5 D5:.5 Eb5:1 D5:1  r:4  C5:.5 D5:.5 Eb5:.5 F5:.5 G5:1 F5:1  r:4', 96), E_CKLAR = ezgi('r:4  C5:.5 B4:.5 Ab4:.5 B4:.5 G4:2  r:4  Eb5:.5 D5:.5 C5:.5 D5:.5 C5:2', 96), E_CKEM = ezgi('F5:1.5 Eb5:.5 D5:1 C5:1  Eb5:1.5 D5:.5 C5:1 Ab4:1  Ab4:1 B4:1 D5:1 F5:1  Eb5:.5 D5:.5 B4:1 G4:2', 112);
  // A bölümü dönünce kemanın altta gezinen karşı ezgisi
  const E_KARSI = ezgi('G4:4  Eb4:2 G4:2  Ab4:4  G4:2 F4:2  Eb4:2 G4:2  Ab4:4  F4:4  Eb4:3 r:1', 64);
  /** Salınım: vuruşun ikinci yarısı biraz geç gelir. */
  const s = (v) => { const k = Math.floor(v), f = v - k; return (k + (f < 0.5 ? f * 1.24 : 0.62 + (f - 0.5) * 0.76)) * VS; };
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0);
  /** Klarnet bağlı çalar, uzun sese alttan küçük bir süsle girer. */
  const klar = (k, notalar, g, yer) => { for (const [t, m, d] of notalar) { const uzun = d >= 1, bas = el(s(t), 0.009) + (uzun ? 0.012 : 0), yuk = 0.76 + 0.24 * Math.sin((Math.PI * (t % 8)) / 8); if (d >= 1.5) k.ekle(c.klarnet(m - 11, 0.05, 0.5), bas - 0.055, g * 0.7, yer); k.ekle(c.klarnet(m - 12, d * VS * (uzun ? 0.97 : 0.94), guc(uzun ? 0.95 : 0.76) * yuk, uzun ? -0.7 : 0), bas, g, yer); } };
  const kem = (k, notalar, g, yer) => { for (const [t, m, d] of notalar) k.ekle(c.keman(m, d * VS * 0.99, guc(d >= 1 ? 1 : 0.82), d >= 1 ? -0.8 : -0.2), el(s(t), 0.012), g, yer); };
  const arp = (k, notalar, g, yer) => { for (const [t, m, d] of notalar) k.ekle(c.kanun(m, d * VS * 1.3, guc(0.82)), el(s(t), 0.01), g, yer); };
  /** Desteyi karıştırma: iki yarım kart kart iç içe girer, giderek hızlanır; sonunda deste masaya vurulur. */
  const karistir = (k, b, sn, g = 1) => { const N = 15; for (let i = 0; i < N; i++) { const t = b + sn * (1 - (1 - i / N) ** 1.6); k.ekle(c.hisirti(0.022, 2300 + i * 90, 3800, 0.75, 1.6), t, 0.5 * g, i % 2 ? 0.35 : -0.35); k.ekle(c.tek(0.16 + i * 0.012, 1.5), t, 0.5 * g, i % 2 ? 0.35 : -0.35); } k.ekle(c.tek(0.55, 0.7), b + sn + 0.03, 0.5 * g); };
  const kartVur = (k, t, g, yer = 0.3) => { k.ekle(c.hisirti(0.035, 1700, 3400, 0.8, 1.2), t, g, yer); k.ekle(c.tek(0.34, 1.3), t + 0.012, g, yer); };

  function sakin(k) {
    klar(k, E_A, 0.8, -0.12); klar(k, E_A2, 0.74, -0.12); kem(k, E_KARSI, 0.42, 0.3);
    kem(k, E_B, 0.7, 0.2); arp(k, E_B.map(([t, m, d]) => [t, m - 12, d]), 0.46, -0.3); for (const [t, m, d] of E_B) if (d >= 1.5) k.ekle(c.kanun(m - 5, 0.25, 0.5), s(t + 0.75), 0.5, 0.3);
    arp(k, E_CARP, 0.72, 0.22); arp(k, E_CARP.map(([t, m, d]) => [t, m - 12, d]), 0.4, -0.2); klar(k, E_CKLAR, 0.72, -0.14); kem(k, E_CKEM, 0.66, 0.2); klar(k, E_CKEM.filter(([t]) => t >= 120), 0.46, -0.2);
    // Bölüm geçişlerinde arp basamak basamak yukarı çıkar
    for (const [b, us] of [[30.5, 'G3 B3 D4 F4 G4 B4'], [62.5, 'G3 B3 D4 F4 G4 B4'], [94.5, 'C4 Eb4 G4 C5 Eb5 G5'], [126.5, 'F3 G3 B3 D4 F4 B4']]) us.split(' ').forEach((m, q) => k.ekle(c.kanun(n(m), 0.5, 0.46 + q * 0.05), (b + q / 4) * VS, 0.5, 0.28));
    SIRA.forEach((a, q) => {
      const [kok, bes, us] = AKOR[a], b = q * 4, bolum = Math.floor(q / 8);
      k.ekle(c.bas(alt(kok), VS * 0.95, guc(1)), el(s(b)), 0.72); k.ekle(c.bas(alt(bes), VS * 0.86, guc(0.85)), el(s(b + 2)), 0.68); if (q % 2) k.ekle(c.bas(alt(AKOR[SIRA[(q + 1) % OLCU]][0]) - 1, VS * 0.45, 0.62), el(s(b + 3.5)), 0.58);
      if (bolum !== 3 || q >= 28) for (const v of [1, 3]) { const y = guc(0.72, 0.2); us.forEach((m, w) => k.ekle(c.piyano(n(m) - (w === 2 && q % 2 ? 12 : 0), VS * 0.38, y), el(s(b + v)) + w * 0.009, 0.3, 0.22)); }
      if (bolum === 1 || q >= 28) us.forEach((m) => k.ekle(c.akordeon(n(m), VS * 3.7, 0.55), s(b), 0.15, -0.4)); else if (bolum === 3) us.forEach((m, w) => k.ekle(c.yayli(n(m), VS * 4, 0.5), s(b), 0.16, w * 0.4 - 0.4));
      for (let v = 0; v < 4; v++) { k.ekle(c.firca(0.24, guc(v % 2 ? 0.85 : 0.42, 0.25)), el(s(b + v)), 0.38, -0.3); if (v % 2) k.ekle(c.firca(0.07, guc(0.28, 0.4)), el(s(b + v + 0.5)), 0.38, -0.3); }
      k.ekle(c.dum(guc(0.45)), el(s(b)), 0.48); k.ekle(c.tek(guc(0.2, 0.3), 0.8), el(s(b + 1)), 0.4, 0.15); if (q % 4 !== 1) k.ekle(c.dum(0.28), el(s(b + 2.5)), 0.48); k.ekle(c.tek(guc(0.22, 0.3), 0.85), el(s(b + 3)), 0.4, 0.15);
    });
    for (const q of [15, 31]) deste(k, s(q * 4 + 2.4), VS * 1.4, 0.42);
  }
  /** Uzaktan gelen kart karıştırma: yalnızca kâğıt hışırtısı, vuruş yok. */
  const deste = (k, b, sn, g) => { for (let i = 0; i < 13; i++) k.ekle(c.hisirti(0.04, 1300 + i * 60, 2300, 0.55, 0.9), b + sn * (1 - (1 - i / 13) ** 1.5), g * (0.6 + 0.4 * Math.sin((Math.PI * i) / 12)), i % 2 ? 0.3 : -0.3); };

  // Düşüş: ezgi yarı hızda, La bemol majörde yüzer; arp ve müzik kutusu kartlar gibi aşağı süzülür.
  function dusus(k) {
    const Y = [['Ab2', ['Ab3', 'C4', 'Eb4', 'G4']], ['F2', ['F3', 'Ab3', 'C4', 'Eb4']], ['Db3', ['F3', 'Ab3', 'Db4', 'F4']], ['Eb3', ['G3', 'Bb3', 'Db4', 'F4']]], D = ezgi('Eb5:3 C5:1 F5:2 Eb5:2  C5:3 Ab4:1 Bb4:4  Ab4:2 Db5:2 F5:3 Eb5:1  Db5:2 C5:2 Bb4:4');
    for (let p = 0; p < 4; p++) {
      for (const [t, m, d] of D) { const b = el((p * 32 + t) * V, 0.014); k.ekle(c.kutu(m + 12, 0.8, 2), b, 0.42, 0.2); k.ekle(c.keman(m, d * V * 0.99, guc(p % 2 ? 0.85 : 0.66), -0.5), b, p % 2 ? 0.52 : 0.4, 0.2); if (d >= 2) k.ekle(c.kanun(m - 12, d * V, 0.6), b, 0.4, -0.3); }
      Y.forEach(([kok, us], i) => { const b0 = p * 32 + i * 8; k.ekle(c.bas(alt(kok), V * 3.4, 0.9), b0 * V, 0.66); k.ekle(c.bas(alt(kok) + 7, V * 3, 0.7), (b0 + 4) * V, 0.6); us.forEach((m, j) => k.ekle(c.yayli(n(m), V * 8.1, 0.6), b0 * V, 0.26, j * 0.3 - 0.45));
        for (let q = 0; q < 16; q++) { const m = n(us[3 - (q % 4)]) + 12 - 12 * (Math.floor(q / 4) % 2); k.ekle(c.kanun(m, 0.6, 0.5 - (q % 4) * 0.05), el((b0 + q / 2) * V, 0.008), 0.36, Math.sin(q) * 0.5); } });
    }
  }

  // Kaçış: hızlı galop. Her sekiz ölçüde yarım ses yükselir; kulenin basamakları gibi.
  function kacis(k) {
    const G = ezgi('C5:.5 Eb5:.25 D5:.25 C5:.5 G4:.5 C5:.5 Eb5:.5 G5:.5 Eb5:.5  D5:.5 F5:.25 Eb5:.25 D5:.5 B4:.5 D5:.5 F5:.5 Ab5:.5 F5:.5  Eb5:.5 G5:.25 F5:.25 Eb5:.5 C5:.5 Ab4:.5 C5:.5 Eb5:.5 F5:.5  G5:.25 F5:.25 Eb5:.25 D5:.25 F5:.25 Eb5:.25 D5:.25 C5:.25 B4:.5 D5:.5 G5:.5 r:.5'), K = ['Cm', 'G7', 'Ab', 'G7'], z = (b) => b * VK;
    for (let i = 0; i < OLCU; i++) {
      const b = i * 4, p = Math.floor(i / 8), y = p, [kok, bes, us] = AKOR[K[i % 4]], hiz = 0.9 + 0.05 * p;
      for (const [t, m, d] of G.filter(([t]) => Math.floor(t / 4) === i % 4)) { const x = el(z(b + (t % 4)), 0.004); if (i % 8 < 4) k.ekle(c.klarnet(m - 12 + y, d * VK * 0.8, guc(0.9) * hiz), x, 0.6, -0.2); else k.ekle(c.keman(m + y, d * VK * 0.85, guc(0.95) * hiz), x, 0.56, 0.2); if (d >= 0.5) k.ekle(c.ksilofon(m + y, guc(0.6)), x, 0.24, 0.32); }
      for (let v = 0; v < 4; v++) {
        k.ekle(c.bas(alt(v % 2 ? bes : kok) + y, VK * 0.42, guc(1.05) * hiz), z(b + v), 0.76); k.ekle(c.fagot(alt(v % 2 ? bes : kok) + y - (v % 2 ? 0 : 0), VK * 0.4, guc(0.9)), z(b + v), 0.4, 0.1);
        us.forEach((m, j) => k.ekle(c.piyano(n(m) + y, VK * 0.2, guc(0.8)), el(z(b + v + 0.5), 0.003) + j * 0.004, 0.28, 0.15)); k.ekle(c.dum(guc(v % 2 ? 0.55 : 0.95)), z(b + v), 0.52); kartVur(k, z(b + v + 0.5), 0.36, -0.3); k.ekle(c.tek(guc(0.24, 0.2), 1), z(b + v + 0.75), 0.4, 0.25);
      }
      k.ekle(c.timpani(n(kok) > 45 ? n(kok) - 12 + y : n(kok) + y, guc(0.8)), z(b), 0.5); us.forEach((m, j) => k.ekle(c.yayli(n(m) + y, VK * 4.05, 0.7 * hiz, i % 8 > 5 ? 11 : 0), z(b), 0.3, j * 0.4 - 0.4));
      if (i % 4 === 3) us.forEach((m, j) => { for (const v of [2, 2.5, 3]) k.ekle(c.pirinc(n(m) + y, v === 3 ? 0.22 : 0.1, 0.95), z(b + v), 0.26, j * 0.3 - 0.3); }); if (i % 8 === 7) karistir(k, z(b + 1.5), VK * 2.2, 1.1);
    }
  }
  return { sakin4: [SURE4, sakin, 0.15], eldiven4: [SURE4D, dusus, 0.3], kacis4: [SURE4K, kacis, 0.11] };
}

export const sesler4 = ({ c, n, TEK }) => {
  const cit = (k, t, g = 1, ton = 1.4) => { k.ekle(c.hisirti(0.03, 1900, 3600, 0.9 * g, 1.3), t); k.ekle(c.tek(0.4 * g, ton), t + 0.008); };
  /** Bakır bardağın çınlaması. */
  const bakir = (sn, f, v) => c.uret(sn, (t) => [[1, 1], [2.76, 0.5], [5.4, 0.28], [8.9, 0.14]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (3 + i * 3)), 0) * 0.4 * v);
  /** Hanımın söylenmesi: kısık klarnetle konuşur gibi. */
  const soylen = (k, notalar, t0 = 0) => { let t = t0; for (const [m, d, kay] of notalar) { k.ekle(c.klarnet(n(m), d, 1, kay), t, 0.8); k.ekle(c.fagot(n(m) - 12, d * 0.7, 0.4), t, 0.3); t += d + 0.035; } };
  return {
    kartTitredi: TEK(0.4, (k) => { for (let i = 0; i < 7; i++) k.ekle(c.tek(0.28 + 0.03 * i, 1.35), i * 0.045); k.ekle(c.hisirti(0.3, 900, 1500, 0.3, 1), 0); }, 0.06),
    kartDustu: TEK(0.55, (k) => { k.ekle(c.tek(0.5, 0.8), 0); for (let i = 0; i < 5; i++) k.ekle(c.hisirti(0.07, 1900 - i * 230, 900, 0.55 - i * 0.07, 1), 0.04 + i * 0.075); }, 0.1),
    kartAtildi: TEK(0.3, (k) => { k.ekle(c.hisirti(0.16, 700, 3400, 0.8, 1.5), 0); k.ekle(c.tek(0.25, 1.6), 0); }, 0.06), kartGeldi: TEK(0.15, (k) => cit(k, 0, 1, 1.15), 0.06),
    kartAcildi: TEK(0.4, (k) => { cit(k, 0, 1.1, 1.3); k.ekle(c.ksilofon(n('G5'), 0.8), 0.015, 0.7); }, 0.12), kartKapandi: TEK(0.35, (k) => { cit(k, 0, 0.8, 0.9); k.ekle(c.ksilofon(n('C5'), 0.5), 0.01, 0.5); }, 0.1),
    katCoktu: TEK(1.4, (k) => { k.ekle(c.supurme(110, 34, 0.5, 1.2, 0.6), 0); k.ekle(c.dum(1.3), 0.01); k.ekle(c.hisirti(0.5, 300, 900, 0.9), 0); for (let i = 0; i < 18; i++) cit(k, 0.05 + i * 0.05 + 0.02 * Math.abs(c.rasgele()), 0.7 - i * 0.03, 1.3 - i * 0.03); }, 0.16),
    tepe: TEK(1.3, (k) => { for (let i = 0; i < 20; i++) { k.ekle(c.timpani(n('C2'), 0.2 + i * 0.035), i * 0.055, 0.5); k.ekle(c.tek(0.12 + i * 0.02, 1.2), i * 0.055 + 0.02); } k.ekle(c.supurme(180, 420, 1.1, 0.35, 1.5), 0.05); }, 0.15),
    patladi: TEK(2, (k) => { k.ekle(c.supurme(150, 30, 0.6, 1.4, 0.5), 0); k.ekle(c.dum(1.5), 0); k.ekle(c.hisirti(0.6, 4200, 700, 1.3, 0.8), 0); for (let i = 0; i < 34; i++) cit(k, 0.02 + (i / 34) ** 1.4 * 1.3, 0.9 - i * 0.02, 1.5 - i * 0.015); ['C6', 'G5', 'Eb5', 'C5'].forEach((m, i) => k.ekle(c.kutu(n(m), 0.7, 0.9), 0.1 + i * 0.09, 0.5)); }, 0.24),
    kartSekti: TEK(0.4, (k) => { cit(k, 0, 1, 1); k.ekle(c.supurme(210, 520, 0.14, 0.7), 0); k.ekle(c.ksilofon(n('Eb5'), 0.6), 0.02, 0.6); }, 0.1),
    yirtildi: TEK(1.1, (k) => { for (let i = 0; i < 26; i++) k.ekle(c.hisirti(0.035, 1400 + 1500 * Math.abs(c.rasgele()), 2600, 1.1 - i * 0.025, 0.8), i * 0.017); k.ekle(c.hisirti(0.5, 2600, 500, 0.9, 0.9), 0.02); k.ekle(c.supurme(140, 45, 0.4, 0.9, 0.7), 0.3); }, 0.2),
    hanimKiz: TEK(1, (k) => soylen(k, [['Eb5', 0.09, 2], ['C5', 0.08, 0], ['Eb5', 0.08, 0], ['B4', 0.1, 0], ['D5', 0.09, 3], ['G4', 0.2, -3]]), 0.12), hanimKorku: TEK(0.8, (k) => soylen(k, [['G5', 0.12, -4], ['G5', 0.12, -4], ['Ab5', 0.32, 3]]), 0.15),
    hanimGul: TEK(0.9, (k) => { soylen(k, [['G4', 0.1, 0], ['C5', 0.1, 0], ['Eb5', 0.1, 1], ['G5', 0.24, -2]]); k.ekle(c.kutu(n('C6'), 0.6, 0.6), 0.42, 0.5); }, 0.18),
    bardak: TEK(1.6, (k) => { k.ekle(c.supurme(130, 40, 0.3, 1.3, 0.6), 0); k.ekle(c.dum(1.3), 0); k.ekle(bakir(1.5, 196, 1), 0.01, 0.8); }, 0.24), bardakKay: TEK(0.6, (k) => { k.ekle(c.hisirti(0.42, 500, 1500, 1, 1.2), 0); k.ekle(bakir(0.5, 262, 0.35), 0.03); k.ekle(c.tek(0.4, 0.6), 0.4); }, 0.14),
  };
};
