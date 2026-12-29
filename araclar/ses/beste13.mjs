// 13. bölümün müziği. Tırmanış soluk soluğa bir veda valsidir: Mualla'nın ilk bölümdeki ezgisi; altında sökük yaklaştıkça kabaran bir koşu. Her dostun çalgısı ayrı kayıttır; vedalaşılan dostun çalgısı susar,
// tepede yalnız müzik kutusu kalır. Sahnede aynı ezgi majöre döner ve şapkadan her çıkan kendi çalgısını geri getirir.
const V = 60 / 174, VS = 60 / 112, { sin, PI, exp, random, max, min } = Math;
export const SURE13 = 48 * V, SURE13S = 48 * VS;
const KATLA = (m, a, b) => { while (m > b) m -= 12; while (m < a) m += 12; return m; };
const TUR = { m: [0, 3, 7], M: [0, 4, 7], 7: [0, 4, 10] };
/** Aynı ezginin hicaz ve majör halleri; 3/4, on altı ölçü. */
const HICAZ = 'A4:1 Bb4:.5 A4:.5 F#4:1  D5:2 C5:1  Bb4:1 A4:.5 G4:.5 A4:1  F#4:3  G4:1 A4:.5 Bb4:.5 G4:1  Eb5:2 D5:1  C5:1 Bb4:1 A4:1  A4:3  Bb4:1 C5:.5 D5:.5 Bb4:1  G5:2 F#5:1  Eb5:1 D5:.5 C5:.5 D5:1  A4:3  Bb4:1 A4:.5 G4:.5 Bb4:1  A4:1 G4:.5 F#4:.5 Eb4:1  F#4:1 A4:1 G4:.5 F#4:.5  D4:3';
const MAJOR = 'A4:1 B4:.5 A4:.5 F#4:1  D5:2 C#5:1  B4:1 A4:.5 G4:.5 A4:1  F#4:3  G4:1 A4:.5 B4:.5 G4:1  E5:2 D5:1  C#5:1 B4:1 A4:1  A4:3  B4:1 C#5:.5 D5:.5 B4:1  G5:2 F#5:1  E5:1 D5:.5 C#5:.5 D5:1  A4:3  B4:1 A4:.5 G4:.5 B4:1  A4:1 G4:.5 F#4:.5 E4:1  F#4:1 A4:1 C#5:1  D5:3';
/** Karo Kızı'nın klarneti: ezginin uzun seslerinde konuşan ikinci ses. */
const KARSI = { h: 'r:3  F#4:1 G4:.5 A4:.5 F#4:1  G4:2 F#4:1  A4:.5 Bb4:.5 A4:.5 G4:.5 F#4:1  Eb4:1 D4:2  G4:1 A4:.5 Bb4:.5 G4:1  Eb4:1 G4:1 F#4:1  F#4:.5 G4:.5 A4:.5 C5:.5 Bb4:1  G4:2 F#4:1  Bb4:1 C5:.5 D5:.5 Bb4:1  C5:1 Bb4:1 A4:1  F#4:.5 A4:.5 D5:.5 C5:.5 Bb4:1  G4:2 D4:1  Eb4:2 C4:1  D4:1 F#4:1 Eb4:1  F#4:1 A4:.5 F#4:.5 D4:1', M: 'r:3  F#4:1 G4:.5 A4:.5 F#4:1  G4:2 F#4:1  A4:.5 B4:.5 A4:.5 G4:.5 F#4:1  E4:1 D4:2  G4:1 A4:.5 B4:.5 G4:1  E4:1 G4:1 F#4:1  F#4:.5 G4:.5 A4:.5 C#5:.5 B4:1  G4:2 F#4:1  B4:1 C#5:.5 D5:.5 B4:1  C#5:1 B4:1 A4:1  F#4:.5 A4:.5 D5:.5 C#5:.5 B4:1  G4:2 D4:1  E4:2 C#4:1  D4:1 F#4:1 E4:1  F#4:1 A4:.5 F#4:.5 D4:1' };
const AKOR = { h: '0M 0M 5m 0M 5m 1M 10m 0M 5m 5m 10m 0M 5m 1M 0M 0M', M: '0M 0M 7M 0M 7M 2m 97 0M 7M 7M 97 0M 7M 97 97 0M' };

export function bolum13({ c, n, ezgi, el, guc }) {
  const kur = (kip, v, ne) => (k) => {
    const E = ezgi(kip === 'h' ? HICAZ : MAJOR), sahne = kip === 'M', A = AKOR[kip].split(' ').map((a) => { const r = /^(\d+?)([mM7])$/.exec(a), kok = n('D4') + (r[1] === '9' ? 7 : +r[1] % 12) - (sahne && r[1] === '7' ? 2 : 0); return [KATLA(kok, 36, 47), TUR[r[2]].map((q) => KATLA(kok + q, 55, 67)), KATLA(kok + 7, 38, 49)]; });
    if (ne === 'kutu') { for (const [t, m, d] of E) { const x = el(t * v, 0.012); k.ekle(c.kutu(m + 12, guc(d >= 1 ? 0.62 : 0.46), 2.4), x, 0.72, 0.18); } A.forEach(([kok, us], i) => { k.ekle(c.kanun(kok + 12, 3 * v, 0.42), i * 3 * v, 0.5, -0.3); if (i % 2) us.forEach((m, j) => k.ekle(c.kanun(m, v, 0.26), el((i * 3 + 1 + j * 0.5) * v, 0.01), 0.42, 0.25)); }); }
    if (ne === 'vapur') A.forEach(([kok, , bes], i) => { k.ekle(c.bas(kok, v * 1.5, guc(0.95)), el(i * 3 * v, 0.006), 0.85); if (i % 2) k.ekle(c.bas(bes, v * 0.8, guc(0.6)), el((i * 3 + 2) * v, 0.006), 0.6); k.ekle(c.yayli(kok + (kok < 41 ? 12 : 0), 3 * v, 0.55), i * 3 * v, 0.4, -0.15); if (sahne) { k.ekle(c.fagot(kok + (kok < 41 ? 12 : 0), v * 0.6, guc(0.8)), i * 3 * v, 0.4, -0.2); if (i % 4 === 3) for (const q of [1, 2]) k.ekle(c.pirinc(KATLA(kok + 12, 48, 60), v * 0.5, 0.8), (i * 3 + q) * v, 0.24, 0.1); } if (i % 8 === 7) k.ekle(c.uret(1.9 * v, (t) => { let y = 0; for (const [q, a] of [[1, 1], [1.5, 0.7], [2, 0.4]]) y += a * sin(2 * PI * 73.4 * q * t + 0.5 * sin(2 * PI * 5 * t)); return y * 0.1 * min(1, t / 0.25) * min(1, max(0, 1.9 * v - t) / 0.4); }), (i * 3 + 1) * v, 0.8); });
    if (ne === 'tram') A.forEach(([, us], i) => { const b = i * 3; for (const w of [1, 2]) { us.forEach((m, j) => k.ekle(c.piyano(m, v * 0.34, guc(sahne ? 0.72 : 0.56)), el((b + w) * v, 0.006) + j * 0.006, 0.3, 0.2)); k.ekle(c.firca(0.1, guc(0.6)), (b + w) * v, 0.5, -0.3); } k.ekle(c.dum(guc(sahne ? 0.7 : 0.4)), b * v, 0.45); if (sahne) for (const q of [0.5, 1.5, 2.5]) k.ekle(c.tek(guc(0.24), 0.9), (b + q) * v, 0.4, 0.3); if (i % 2 === 0) k.ekle(c.uret(1.2, (t) => (sin(2 * PI * 1318 * t) + 0.5 * sin(2 * PI * 2650 * t)) * 0.1 * exp(-t * 4)), b * v, 0.8, 0.35); });
    if (ne === 'kiz') for (const [t, m, d] of ezgi(KARSI[kip])) { const x = el(t * v, 0.008), uz = d >= 2; k.ekle(c.klarnet(m, d * v * 0.94, guc(uz ? 0.9 : 0.78), uz ? -0.6 : -0.1), x, 0.72, -0.28); if (sahne && d <= 0.5) k.ekle(c.ksilofon(m + 12, 0.45), x, 0.3, 0.4); }
    if (ne === 'pasa') A.forEach(([kok, us], i) => { const b = i * 3, k0 = KATLA(kok, 43, 54), s = [k0, KATLA(us[1], 45, 57), KATLA(us[2], 45, 57)]; if (i % 4 === 3) { k.ekle(c.fagot(k0, v * 1.7, guc(0.95), -1), el(b * v, 0.01), 0.8, 0.1); k.ekle(c.fagot(s[2], v * 0.5, guc(0.7)), el((b + 2) * v, 0.01), 0.7, 0.1); } else s.forEach((m, j) => k.ekle(c.fagot(m, v * (j ? 0.42 : 0.7), guc(j ? 0.7 : 0.95)), el((b + j) * v, 0.01), 0.75, 0.1)); if (i % 4 === 1) for (let q = 0; q < 4; q++) k.ekle(c.keman(us[2] + 12, v * 0.12, guc(0.34)), (b + 1.5 + q * 0.25) * v, 0.24, 0.45); });
    // Koşu: sekizlik baslar ikişer vurguyla valsin üstüne biner, sökük yaklaştıkça duyulur
    if (ne === 'kosu') A.forEach(([kok, us, bes], i) => { const b = i * 3, ust = KATLA(kok + 1, 38, 50); for (let q = 0; q < 6; q++) { const m = [kok, kok, bes, kok, kok, i % 4 === 3 ? ust : bes][q], vur = q % 3 === 0; k.ekle(c.bas(m, v * 0.42, guc(vur ? 1.05 : 0.72)), (b + q / 2) * v, 0.85); k.ekle(c.firca(0.07, guc(vur ? 1.1 : 0.55)), (b + q / 2) * v, 0.5, q % 2 ? 0.3 : -0.3); us.forEach((w, j) => k.ekle(c.keman(w, v * 0.2, guc(vur ? 0.62 : 0.4)), (b + q / 2) * v + j * 0.004, 0.26, j * 0.5 - 0.5)); } k.ekle(c.timpani(n('D2') + (i % 4 === 3 ? 7 : 0), guc(0.9)), b * v, 0.55); k.ekle(c.dum(guc(0.8)), (b + 1.5) * v, 0.5); if (i % 4 === 3) for (let q = 0; q < 10; q++) k.ekle(c.firca(0.05, 0.3 + q * 0.09), (b + 1.75 + q * 0.125) * v, 0.55, 0.15); if (i % 4 === 0) k.ekle(c.pirinc(KATLA(kok, 50, 61), v * 0.6, 0.9), b * v, 0.26, 0.1); });
    if (ne === 'el') { for (const [t, m, d] of E) { const uz = d >= 2; k.ekle(c.keman(m, d * v * 1.05, guc(uz ? 1 : 0.86), uz ? -0.8 : -0.25), el(t * v, 0.008), 0.82, 0.12); if (sahne) k.ekle(c.keman(m - 12, d * v, guc(0.6), -0.3), el(t * v, 0.01), 0.36, -0.3); } A.forEach(([, us], i) => us.forEach((m, j) => k.ekle(c.yayli(m, 3 * v * 1.02, 0.5), i * 3 * v, 0.2, j * 0.5 - 0.5))); }
  };
  const S = ['kutu', 'vapur', 'tram', 'kiz', 'pasa', 'el'];
  return Object.fromEntries([...[...S, 'kosu'].map((a) => [`v_${a}`, [SURE13, kur('h', V, a), 0.36]]), ...S.map((a) => [`s_${a}`, [SURE13S, kur('M', VS, a), 0.24]])]);
}

/** Hicaz ezginin majöre dönmüş hali: mi bemol mi, si bemol si, do diyez olur. */
const MAJ13 = `A4:.5 B4:.5 A4:.5 F#4:1 r:.5 D5:1  C#5:.5 B4:.5 A4:.5 G4:.5 F#4:1.5 r:.5  G4:.5 A4:.5 B4:.5 G4:1 r:.5 E5:1  D5:.5 C#5:.5 B4:.5 A4:.5 A4:1.5 r:.5
  B4:.5 C#5:.5 D5:1 B4:.5 G4:.5 r:1  C#5:.5 B4:.5 A4:.5 G4:.5 E5:1 D5:.5 C#5:.5  B4:.5 A4:.5 G4:.5 F#4:.5 E4:.5 F#4:.5 A4:1  D4:1 r:.5 A4:.5 D5:1 r:1`;
const MAJ13B = `F#5:1.5 E5:.5 D5:1 A4:1  B4:.5 D5:.5 G5:1 F#5:1 r:1  E5:1.5 D5:.5 C#5:1 A4:1  B4:.5 C#5:.5 D5:.5 E5:.5 F#5:2  G5:1.5 F#5:.5 E5:1 B4:1  C#5:.5 E5:.5 A5:1 G5:1 F#5:1  E5:.5 F#5:.5 G5:.5 E5:.5 C#5:.5 A4:.5 B4:.5 C#5:.5  D5:2 r:2`;
export const sesler13 = ({ c, n, TEK, ezgi }) => {
  const S = sin, tahta = (k, z, g = 1, t = 0.6) => { k.ekle(c.tek(g, t), z); k.ekle(c.supurme(240, 120, 0.04, 0.7 * g), z); }, kagit = (k, z, g = 1) => { for (let i = 0; i < 7; i++) k.ekle(c.hisirti(0.05, 2200 + 1800 * random(), 5200, g * (1 - i * 0.09), 0.8), z + i * 0.022); }, boink = (k, z, f, g = 1) => k.ekle(c.uret(0.5, (t) => S(2 * PI * (f + f * 0.5 * S(t * 36) * exp(-t * 7)) * t) * 0.5 * exp(-t * 7) * g), z), arp = (k, notlar, z, ara, g = 0.8, sn = 0.5) => notlar.forEach((m, i) => k.ekle(c.kanun(n(m), sn, g), z + i * ara, 0.7, i * 0.12 - 0.3));
  const duduk = (k, z, sn, f, g = 1) => k.ekle(c.uret(sn, (t) => { let y = 0; for (const [q, a] of [[1, 1], [1.5, 0.8], [2, 0.5], [3, 0.3], [4.02, 0.16]]) y += a * S(2 * PI * f * q * t + 0.6 * S(2 * PI * 5 * t)); return y * 0.24 * g * Math.min(1, t / 0.07) * Math.min(1, (sn - t) / 0.18); }), z), akor = (k, z, l, sn, g = 1) => l.forEach((m, j) => { k.ekle(c.yayli(n(m), sn, g), z, 0.34, j * 0.3 - 0.75); if (j > 1) k.ekle(c.pirinc(n(m), sn * 0.7, 0.9 * g), z + 0.01, 0.22, j * 0.2 - 0.6); });
  return {


    avucTuttu: TEK(0.6, (k) => { k.ekle(c.supurme(200, 90, 0.1, 0.9), 0); k.ekle(c.hisirti(0.1, 900, 300, 0.7), 0); k.ekle(c.fagot(n('D3'), 0.12, 0.9), 0.05, 0.6); k.ekle(c.fagot(n('A3'), 0.16, 0.9), 0.16, 0.6); }, 0.16),
    avucAtti: TEK(1.1, (k) => { k.ekle(c.supurme(140, 920, 0.34, 0.8, 0.6), 0); k.ekle(c.hisirti(0.4, 400, 3600, 0.9, 1.1), 0); k.ekle(c.dum(1.3), 0); arp(k, ['A4', 'D5', 'F#5', 'A5', 'D6'], 0.04, 0.04, 0.8, 0.3); }, 0.2),
    avucKurtardi: TEK(0.9, (k) => { k.ekle(c.supurme(190, 80, 0.13, 1), 0); k.ekle(c.hisirti(0.14, 700, 260, 0.9), 0); [['D4', 0.12], ['F#4', 0.22], ['A4', 0.32]].forEach(([m, z]) => k.ekle(c.klarnet(n(m), 0.1, 0.8), z, 0.5)); }, 0.18),



    vapurAldi: TEK(0.5, (k) => { tahta(k, 0, 0.9, 0.7); k.ekle(c.hisirti(0.3, 1200, 3000, 0.7), 0); }, 0.16),

    vapurAtti: TEK(0.9, (k) => { k.ekle(c.hisirti(0.5, 500, 4200, 1.2, 0.9), 0); k.ekle(c.supurme(160, 860, 0.3, 0.7, 0.6), 0); arp(k, ['A4', 'D5', 'F#5', 'A5'], 0.05, 0.05, 0.7, 0.3); }, 0.2),

    tramKalkti: TEK(1.5, (k) => { for (const z of [0, 0.2]) k.ekle(c.uret(1.1, (t) => (S(2 * PI * 1318 * t) + 0.5 * S(2 * PI * 2650 * t) + 0.25 * S(2 * PI * 3980 * t)) * 0.4 * exp(-t * 4.4)), z); k.ekle(c.hisirti(0.8, 200, 900, 0.7), 0.1); k.ekle(c.supurme(70, 150, 0.8, 0.6), 0.1); }, 0.22),
    tramDurdu: TEK(0.9, (k) => { k.ekle(c.uret(0.5, (t) => S(2 * PI * (2100 - 700 * t) * t) * 0.12 * exp(-t * 3)), 0); k.ekle(c.hisirti(0.5, 1800, 400, 0.7), 0); tahta(k, 0.42, 0.8); }, 0.16),


    dostTuttu: TEK(0.5, (k) => { k.ekle(c.kanun(n('D4'), 0.2, 0.9), 0, 0.8); k.ekle(c.ksilofon(n('D5'), 0.9), 0, 0.6); k.ekle(c.supurme(220, 110, 0.06, 0.7), 0); }, 0.16),
    dostAtti: TEK(0.7, (k) => { k.ekle(c.hisirti(0.24, 600, 3400, 0.7, 1), 0); k.ekle(c.pirinc(n('D4'), 0.1, 0.9), 0, 0.4); k.ekle(c.pirinc(n('A4'), 0.16, 0.95), 0.07, 0.44); k.ekle(c.kanun(n('D5'), 0.3, 0.9), 0.07, 0.7); }, 0.18),
    /** Tepede müzik susar; tek bir ışık sesi. */
    tepede: TEK(3.4, (k) => { ['D4', 'A4', 'D5', 'F#5'].forEach((m, j) => k.ekle(c.yayli(n(m), 2.2, 0.6), j * 0.14, 0.34, j * 0.4 - 0.6)); arp(k, ['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.1, 0.1, 0.5, 1); }, 0.46),
    mendilCozuldu: TEK(1.6, (k) => { k.ekle(c.hisirti(0.3, 700, 3000, 0.8, 1), 0); k.ekle(c.kutu(n('A5'), 0.9, 1.3), 0.1, 0.8); k.ekle(c.kutu(n('D6'), 0.9, 1.4), 0.22, 0.8); k.ekle(c.kanun(n('D4'), 0.8, 0.7), 0.1, 0.6); }, 0.36),
    isigaVardi: TEK(2.6, (k) => { ['D6', 'F#6', 'A6'].forEach((m, i) => k.ekle(c.kutu(n(m), 0.8, 2), i * 0.09, 0.7)); ['D3', 'A3', 'D4', 'F#4', 'A4'].forEach((m, j) => k.ekle(c.yayli(n(m), 1.9, 0.5 + j * 0.06), 0, 0.3, j * 0.35 - 0.7)); }, 0.5),
    /** Vedalar: her dost kendi sesiyle uğurlar. */
    veda0: TEK(2.6, (k) => { duduk(k, 0, 0.5, 110, 0.6); duduk(k, 0.7, 1.5, 110, 0.7); }, 0.44),
    veda1: TEK(2.2, (k) => { for (const [z, g] of [[0, 1], [0.7, 0.6]]) k.ekle(c.uret(1.6, (t) => (S(2 * PI * 1174 * t) + 0.5 * S(2 * PI * 2360 * t) + 0.2 * S(2 * PI * 3540 * t)) * 0.3 * g * exp(-t * 3)), z); }, 0.42),
    veda2: TEK(1.6, (k) => { for (const [m, z, s] of [['A4', 0, 0.2], ['G4', 0.22, 0.2], ['F#4', 0.44, 0.7]]) k.ekle(c.klarnet(n(m), s, 0.75, -0.6), z, 0.7); }, 0.4),
    veda3: TEK(1.9, (k) => { for (const [m, z, s] of [['D3', 0, 0.16], ['F#3', 0.18, 0.16], ['A3', 0.36, 0.3], ['F#3', 0.8, 0.7]]) k.ekle(c.fagot(n(m), s, 0.9, s > 0.5 ? -2 : 0), z, 0.75); }, 0.36),
    desteBitti: TEK(1.4, (k) => { for (const z of [0, 0.3, 0.55]) k.ekle(c.hisirti(0.09, 1800, 900, 0.8, 1.2), z); k.ekle(c.klarnet(n('F#4'), 0.16, 0.7), 0.8, 0.6); k.ekle(c.klarnet(n('G4'), 0.34, 0.75, 1), 1, 0.6); }, 0.26),
    sonKart: TEK(1.9, (k) => { k.ekle(c.hisirti(0.08, 2600, 5200, 0.8), 0); ['D5', 'F#5', 'A5', 'D6'].forEach((m, j) => k.ekle(c.kutu(n(m), 0.7, 1.4), 0.04 + j * 0.07, 0.7)); k.ekle(c.tek(0.8, 0.8), 0.1); k.ekle(c.kanun(n('D4'), 1, 0.7), 0.04, 0.7); }, 0.34),
    parmaklar: TEK(1.8, (k) => { for (const m of ['D3', 'Eb3', 'A3']) k.ekle(c.yayli(n(m), 1.2, 0.5), 0, 0.34); k.ekle(c.timpani(n('D2'), 0.5), 0, 0.6); k.ekle(c.timpani(n('D2'), 0.4), 0.5, 0.6); }, 0.4),
    sozVerdi: TEK(3.2, (k) => { arp(k, ['D4', 'A4', 'D5', 'F#5', 'A5'], 0, 0.13, 0.7, 1.4); ['D3', 'A3', 'F#4'].forEach((m, j) => k.ekle(c.yayli(n(m), 2.4, 0.5), 0.1, 0.32, j * 0.5 - 0.5)); k.ekle(c.kutu(n('D6'), 0.6, 2), 0.7, 0.7); }, 0.5),
    /** Dost söküğün ipini tutar: ip gerilir, gıcırdar, durur. */
    gerildi13: TEK(1.3, (k) => { k.ekle(c.uret(0.5, (t) => S(2 * PI * (150 + 210 * t) * t) * 0.3 * (0.5 + 0.5 * S(2 * PI * 38 * t)) * Math.min(1, t / 0.04) * exp(-t * 3)), 0); k.ekle(c.kanun(n('D3'), 0.8, 1), 0.3, 0.8); k.ekle(c.kanun(n('A3'), 0.7, 0.8), 0.32, 0.6, 0.2); k.ekle(c.tek(0.8, 0.5), 0.3, 0.8); k.ekle(c.yayli(n('D3'), 0.8, 0.5), 0.2, 0.3); }, 0.26),
    // --- Salon ---
    /** El şapkada kumaşa değer, bulamaz; bir tek alçak tel duyulur. */
    bosEl13: TEK(2, (k) => { for (const [z, g] of [[0, 0.8], [0.16, 0.6], [0.34, 0.7]]) k.ekle(c.hisirti(0.16, 700, 1500, g, 1), z, 0.8); k.ekle(c.bas(n('D2'), 1, 0.6), 0.5, 0.4); }, 0.4),
    /** Salon alkışa kalkarken: yaylılar sessizlikten kabarır, davul yuvarlanır. */
    kabar13: TEK(5, (k) => { ['D3', 'A3', 'D4', 'F#4', 'A4'].forEach((m, j) => [0, 1.2, 2.4].forEach((z, i) => k.ekle(c.yayli(n(m), 2.2, 0.22 + 0.24 * i), z + j * 0.05, 0.34, j * 0.35 - 0.7))); for (let i = 0; i < 40; i++) k.ekle(c.timpani(n('A2'), 0.05 + 0.014 * i), 1.9 + i * 0.046, 0.45); ['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.5, 0.35 + 0.06 * i), 2.6 + i * 0.15, 0.55, i * 0.12 - 0.4)); }, 0.45),
    /** Tabela inerken: davul yuvarlanır, bütün orkestra bir akorda patlar. */
    tac13: TEK(4, (k) => { for (let i = 0; i < 34; i++) { k.ekle(c.timpani(n('D2'), 0.16 + 0.02 * i), i * 0.034, 0.5); k.ekle(c.firca(0.06, 0.2 + 0.03 * i), i * 0.034, 0.5, 0.2); } ['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'].forEach((m, i) => { k.ekle(c.keman(n(m), 0.12, 0.8), 0.62 + i * 0.078, 0.6, 0.2); k.ekle(c.kanun(n(m), 0.3, 0.7), 0.62 + i * 0.078, 0.6, -0.3); }); akor(k, 1.25, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5'], 2.1, 1.25); k.ekle(c.dum(1.8), 1.25); k.ekle(c.timpani(n('D2'), 1.5), 1.25); k.ekle(c.firca(1.8, 2), 1.25, 0.8); k.ekle(c.bas(n('D2'), 2, 1.1), 1.25, 0.9); ['D6', 'F#6', 'A6'].forEach((m, i) => k.ekle(c.kutu(n(m) - 12, 0.7, 2), 1.4 + i * 0.1, 0.6)); }, 0.4),
    /** Büyük salonda tek bir el çırpışı: gerçek kayıttan. */
    sak13: TEK(1.8, (k) => k.ekle(c.sak(0), 0, 1), 0.66), sakB13: TEK(1.8, (k) => k.ekle(c.sak(1), 0, 1), 0.66),
    /** Salonda bir mırıltı dolaşır. */
    mirilti13: TEK(2, (k) => { for (let i = 0; i < 26; i++) { const z = random() * 1.5, f = 170 + random() * 190; k.ekle(c.hisirti(0.1 + random() * 0.16, f * 1.6, f * 1.3, 0.8, 3), z, 0.5, random() * 1.6 - 0.8); k.ekle(c.uret(0.12, (t) => S(2 * PI * f * t + 0.8 * S(2 * PI * f * 2 * t)) * 0.07 * Math.min(1, t / 0.03) * Math.min(1, (0.12 - t) / 0.05)), z, 0.5, random() * 1.6 - 0.8); } }, 0.5),
    /** Yanındakiler de katılır: on kadar el, neredeyse aynı anda. */
    sakCok13: TEK(1.6, (k) => { for (let i = 0; i < 12; i++) k.ekle(c.sak(i), random() * 0.07, 0.34 + 0.3 * random(), random() * 1.6 - 0.8); }, 0.5),
    /** Salon coşar: alkış, iki ıslık, davul. */
    cosku13: TEK(3, (k) => { k.ekle(c.alkis(2.8, 3), 0, 0.9, -0.3); k.ekle(c.alkis(2.6, 1), 0.08, 0.7, 0.35); for (const [z, f, p] of [[0.12, 1750, -0.5], [0.42, 2050, 0.5]]) k.ekle(c.uret(0.42, (t) => S(2 * PI * (f * t + 520 * t * t * (t < 0.2 ? 1 : 0.4))) * 0.05 * Math.min(1, t / 0.04) * Math.min(1, (0.42 - t) / 0.1)), z, 0.8, p); k.ekle(c.timpani(n('D2'), 0.9), 0, 0.6); }, 0.3),
    /** Kurmalı oyuncak: anahtar tıkırdar. */
    kurma13: TEK(1.1, (k) => { for (let i = 0; i < 15; i++) k.ekle(c.tek(0.32 * (1 - i / 22), 2.2 + 0.3 * (i % 2)), i * 0.052 + i * i * 0.0011, 0.6); }, 0.12),
    /** Beklerken duyulan kalp. */
    kalp13: TEK(0.8, (k) => { k.ekle(c.supurme(78, 40, 0.16, 1.1), 0); k.ekle(c.supurme(70, 36, 0.18, 0.8), 0.24); }, 0.12),
    birakti13: TEK(1.2, (k) => { k.ekle(c.klarnet(n('A4'), 0.5, 0.6, -2), 0, 0.6); k.ekle(c.kanun(n('F#4'), 0.8, 0.5), 0.1, 0.6); }, 0.4),
    elTuttu13: TEK(3, (k) => { ['D3', 'A3', 'D4', 'F#4', 'A4'].forEach((m, j) => k.ekle(c.yayli(n(m), 2.4, 0.5 + j * 0.05), j * 0.06, 0.32, j * 0.4 - 0.8)); k.ekle(c.kutu(n('A5'), 0.8, 2), 0.05, 0.8); k.ekle(c.kutu(n('F#5'), 0.6, 2), 0.35, 0.8); }, 0.5),
    oksuruk13: TEK(0.7, (k) => { for (const [z, g] of [[0, 1], [0.24, 0.8]]) { k.ekle(c.hisirti(0.12, 900, 420, 1.1 * g, 1.6), z); k.ekle(c.uret(0.13, (t) => S(2 * PI * (190 - 420 * t) * t) * 0.4 * g * exp(-t * 18)), z); } }, 0.42),
    gicirti13: TEK(0.6, (k) => k.ekle(c.uret(0.42, (t) => S(2 * PI * (520 + 260 * S(t * 9)) * t) * 0.14 * (0.5 + 0.5 * S(2 * PI * 46 * t)) * Math.min(1, t / 0.03) * exp(-t * 3)), 0), 0.4),
    tekAlkis13: TEK(1.2, (k) => { for (const z of [0, 0.3, 0.56]) { k.ekle(c.hisirti(0.05, 1500, 900, 1.3, 1.2), z); k.ekle(c.tek(0.5, 0.7), z); } }, 0.4),
    alkis13: TEK(2.6, (k) => { k.ekle(c.alkis(2.5, 1), 0, 0.8, -0.2); k.ekle(c.alkis(2.3, 2), 0.12, 0.6, 0.3); }, 0.2),
    cek13: TEK(0.5, (k) => { for (let i = 0; i < 4; i++) k.ekle(c.hisirti(0.09, 700 + i * 260, 1500 + i * 420, 0.7, 1.1), i * 0.055, 0.8); k.ekle(c.kanun(n('A4'), 0.16, 0.5), 0.16, 0.5); }, 0.16),
    karo13: TEK(1.2, (k) => { for (let i = 0; i < 9; i++) k.ekle(c.hisirti(0.03, 2000, 3800, 0.7), i * 0.035); arp(k, ['C5', 'Eb5', 'G5', 'C6'], 0.05, 0.06, 0.8, 0.3); k.ekle(c.klarnet(n('G5'), 0.3, 0.8, -2), 0.34, 0.6); }, 0.22),
    tokmak13: TEK(1.4, (k) => { for (const z of [0, 0.16, 0.42]) k.ekle(c.uret(0.8, (t) => (S(2 * PI * 420 * t) + 0.6 * S(2 * PI * 1130 * t) + 0.3 * S(2 * PI * 1910 * t)) * 0.36 * exp(-t * 8)), z); }, 0.26),
    dev13: TEK(1.4, (k) => { k.ekle(c.supurme(110, 32, 0.6, 1.4, 0.7), 0); k.ekle(c.timpani(n('D2'), 1.2), 0); k.ekle(c.hisirti(0.7, 500, 160, 1), 0); for (let i = 0; i < 4; i++) tahta(k, 0.1 + i * 0.09, 0.5); }, 0.24),

    trampet13: TEK(3, (k) => { for (let i = 0; i < 62; i++) k.ekle(c.firca(0.06, 0.4 + 0.5 * (i / 62)), i * 0.045, 0.5, 0.1); k.ekle(c.timpani(n('D2'), 0.4), 0); }, 0.2),
    pat13: TEK(1.8, (k) => { k.ekle(c.supurme(400, 1500, 0.07, 1.2, 0.6), 0); k.ekle(c.dum(1.8), 0.04); k.ekle(c.timpani(n('D2'), 1.4), 0.04); k.ekle(c.hisirti(1.1, 5200, 900, 1.2, 0.7), 0.04); akor(k, 0.05, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 1.1, 1); }, 0.3),
  };
};

/** Bitişin iki parçası: sihirbaz çıkınca başlayan zafer yürüyüşü ve şapka oyuncuya uçarken gelen kapanış. */
export function bitis13({ c, n, ezgi }) {
  const kos = (k, met, v, z0, g = 1) => { for (const [t, m, d] of ezgi(met)) { const x = z0 + t * v, u = d >= 1; k.ekle(c.keman(m, d * v * 1.02, g, u ? -0.7 : -0.1), x, 0.7, 0.18); k.ekle(c.klarnet(m, d * v * 0.9, 0.9 * g), x, 0.5, -0.24); k.ekle(c.pirinc(m, d * v * 0.84, 0.95 * g), x, 0.32, 0.05); if (d <= 0.5) k.ekle(c.ksilofon(m + 12, 0.5 * g), x, 0.34, 0.45); } };
  const akor = (k, z, l, sn, g = 1) => l.forEach((m, j) => { k.ekle(c.yayli(n(m), sn, g), z, 0.34, j * 0.3 - 0.75); if (j > 1) k.ekle(c.pirinc(n(m), sn * 0.7, 0.9 * g), z + 0.01, 0.22, j * 0.2 - 0.6); });
  return {
    /** Tepedeki söz: müzik kutusu ezginin ilk cümlesini ağır ağır söyler. */
    soz13: [9.5, (k) => { const v = 60 / 88; for (const [t, m, d] of ezgi('A4:1 Bb4:.5 A4:.5 F#4:1 D5:2 C5:1 Bb4:1 A4:.5 G4:.5 A4:1 F#4:3')) k.ekle(c.kutu(m + 12, d >= 1 ? 0.7 : 0.52, 2.6), 0.1 + t * v, 0.8, 0.12); [['D3', 0], ['A3', 3], ['G3', 6], ['D3', 9]].forEach(([m, b]) => { k.ekle(c.kanun(n(m), 1.6, 0.5), 0.1 + b * v, 0.6, -0.3); k.ekle(c.yayli(n(m) + 12, 2, 0.3), 0.1 + b * v, 0.24, 0.3); }); }, 0.5],
    /** Salonun alkışı: birkaç kişiyle başlar, katıla katıla büyür, uzun uzun sürer. */
    alkisBuyur13: [11, (k) => { for (let i = 0; i < 17; i++) { const z = i * 0.46, g = Math.min(1, 0.22 + z / 1.7) * (z > 5.4 ? Math.max(0.3, 1 - (z - 5.4) / 3.4) : 1); k.ekle(c.alkis(4, 1 + ((i * 2) % 3)), z, 0.5 * g, ((i * 0.37) % 1.4) - 0.7); } for (const [z, f, p] of [[1.5, 1700, -0.6], [2.3, 2080, 0.6], [3.9, 1880, -0.3]]) k.ekle(c.uret(0.5, (t) => Math.sin(2 * Math.PI * (f * t + 430 * t * t)) * 0.028 * Math.min(1, t / 0.05) * Math.min(1, (0.5 - t) / 0.14)), z, 0.7, p); }, 0.2],
    zafer13: [33, (k) => {
      const v = 60 / 126, bar = [['D', [0, 4, 7]], ['D', [0, 4, 7]], ['G', [0, 4, 7]], ['D', [0, 4, 7]], ['G', [0, 4, 7]], ['A', [0, 4, 10]], ['A', [0, 4, 10]], ['D', [0, 4, 7]], ['D', [0, 4, 7]], ['G', [0, 4, 7]], ['A', [0, 4, 10]], ['D', [0, 4, 7]], ['E', [0, 3, 7]], ['A', [0, 4, 10]], ['A', [0, 4, 10]], ['D', [0, 4, 7]]], z0 = 0.5;
      kos(k, MAJ13, v, z0); kos(k, MAJ13B, v, z0 + 32 * v, 1.04);
      bar.forEach(([a, q], i) => { const kok = KATLA(n(`${a}2`), 36, 47), us = q.map((x) => KATLA(kok + x, 55, 67)), b = i * 4; k.ekle(c.bas(kok, v * 0.9, 1), z0 + b * v, 0.8); k.ekle(c.bas(KATLA(kok + 7, 38, 49), v * 0.85, 0.9), z0 + (b + 2) * v, 0.74); for (const w of [1, 3]) k.ekle(c.bas(KATLA(kok + q[1], 38, 50), v * 0.5, 0.6), z0 + (b + w) * v, 0.5); for (let w = 0; w < 4; w++) { us.forEach((m, j) => k.ekle(c.piyano(m, v * 0.26, 0.82), z0 + (b + w + 0.5) * v + j * 0.004, 0.27, 0.18)); k.ekle(c.firca(0.09, 1), z0 + (b + w + 0.5) * v, 0.46, -0.3); k.ekle(c.dum(w % 2 ? 0.45 : 0.9), z0 + (b + w) * v, 0.54); k.ekle(c.tek(0.26, 0.8), z0 + (b + w + 0.75) * v, 0.4, 0.25); } us.forEach((m, j) => { k.ekle(c.yayli(m, 4 * v, 0.8), z0 + b * v, 0.24, j * 0.5 - 0.5); if (i % 2) for (const t of [2.5, 3.5]) k.ekle(c.pirinc(m + 12, 0.13, 0.8), z0 + (b + t) * v, 0.16, j * 0.35 - 0.35); }); if (i % 4 === 0) { k.ekle(c.timpani(n('D2'), 0.9), z0 + b * v, 0.4); k.ekle(c.firca(0.9, 1.4), z0 + b * v, 0.5, 0.2); } });
    }, 0.18],
    son13: [8, (k) => {
      for (let i = 0; i < 24; i++) k.ekle(c.firca(0.06, 0.4 + i * 0.03), i * 0.036, 0.6); ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'].forEach((m, i) => { k.ekle(c.kanun(n(m), 0.2, 0.7), i * 0.072, 0.6); k.ekle(c.keman(n(m), 0.1, 0.7), i * 0.072, 0.4); });
      akor(k, 0.9, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5'], 1.9, 1.1); k.ekle(c.dum(1.8), 0.9); k.ekle(c.timpani(n('D2'), 1.4), 0.9); k.ekle(c.firca(1.6, 1.8), 0.9, 0.8); k.ekle(c.bas(n('D2'), 1.8, 1.1), 0.9, 0.9);
      [['A5', 2.7, 0.8], ['B5', 3, 0.7], ['A5', 3.3, 0.75], ['F#5', 3.6, 0.7], ['D6', 4.15, 0.9]].forEach(([m, z, g]) => k.ekle(c.kutu(n(m), g, 2.2), z, 0.8, 0.1)); ['D4', 'F#4', 'A4'].forEach((m, i) => k.ekle(c.kanun(n(m), 1.4, 0.5), 4.2 + i * 0.12, 0.6)); k.ekle(c.tek(0.5, 1.4), 5.3, 0.6); k.ekle(c.kutu(n('D7') - 12, 0.6, 2), 5.3, 0.6);
    }, 0.34],
  };
}
