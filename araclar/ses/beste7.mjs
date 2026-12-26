// 7. bölümün müziği: "Ayna Tangosu". Re minör, 4/4; 1930'ların İstanbul tangoları gibi klarnet, keman, piyano ve bas.
// İki sesli bir oyundur: ikinci ses birincinin aynadaki halidir (re ile la yer değiştirir, çıkan her adım iner). Aynadaki dünyada ezgi sondan başa çalınır.
// Süreler sekizlik cinsindendir.
const V = 0.25, OLCU = 24, VK = 0.148, OLCUK = 32;
export const SURE7 = OLCU * 8 * V, SURE7K = OLCUK * 8 * VK;

const DIZI = [0, 2, 3, 5, 7, 8, 11]; // re'den ölçülen armonik minör
/** Sesi, re ile la'yı birbirine çeviren eksenin öbür yanına geçirir. */
export function aynala(m) { const f = m - 62, o = Math.floor(f / 12), s = DIZI.indexOf(f - o * 12); if (s < 0) throw new Error(`dizi dışı nota ${m}`); const y = 11 - (s + o * 7), yo = Math.floor(y / 7); return 62 + yo * 12 + DIZI[y - yo * 7]; }
/** Ezgiyi sondan başa çevirir. */
export const tersten = (l, uzun) => l.map(([t, m, d]) => [uzun - t - d, m, d]).sort((a, b) => a[0] - b[0]);

export function bolum7({ c, n, ezgi, el, guc }) {
  const AKOR = { Dm: ['D3', 'A2', ['F3', 'A3', 'D4']], A7: ['A2', 'E3', ['G3', 'C#4', 'E4']], Gm: ['G2', 'D3', ['G3', 'Bb3', 'D4']], Bb: ['Bb2', 'F2', ['F3', 'Bb3', 'D4']], F: ['F2', 'C3', ['F3', 'A3', 'C4']] };
  const SIRA = ('A7 Dm A7 Dm Gm Dm A7 Dm  A7 Dm Gm Dm Bb Gm A7 Dm  Bb Dm Gm Dm Gm Dm A7 Dm').split(/\s+/);
  // Ezginin çekirdeği la hicaz dörtlüsüdür (la, si bemol, do diyez, re): aynada da kendisine dönüşen tek dörtlü.
  const A = 'A4:3 Bb4:1 C#5:3 D5:1  D5:2 F5:1 E5:1 D5:4  E5:3 D5:1 C#5:3 Bb4:1  A4:2 D5:1 C#5:1 D5:4  G5:3 F5:1 E5:1 D5:1 G5:2  F5:3 E5:1 D5:1 C#5:1 D5:2  C#5:1 D5:1 E5:1 D5:1 C#5:1 Bb4:1 A4:1 C#5:1  D5:5 r:3';
  const A2 = 'A4:3 Bb4:1 C#5:3 E5:1  F5:3 E5:1 D5:2 A4:2  D5:3 G5:1 F5:2 E5:1 D5:1  F5:2 D5:2 A4:4  D5:3 F5:1 A5:3 G5:1  G5:2 F5:1 E5:1 D5:4  E5:1 D5:1 C#5:1 Bb4:1 C#5:1 D5:1 E5:1 C#5:1  D5:6 r:2';
  const B = 'F5:3 D5:1 F5:1 G5:1 F5:2  A5:3 G5:1 F5:2 D5:2  G5:3 F5:1 G5:1 A5:1 G5:2  F5:3 E5:1 D5:4  D5:1 E5:1 F5:1 G5:1 A5:2 G5:2  F5:2 E5:1 D5:1 A4:4  C#5:3 Bb4:1 A4:1 Bb4:1 C#5:1 E5:1  D5:3 r:5';
  const E1 = ezgi(A), E2 = ezgi(A2, 64), E3 = ezgi(B, 128), es = (l) => l.map(([t, m, d]) => [t, aynala(m), d]);
  const alt = (m) => n(m) + (n(m) < 40 ? 12 : 0), dalga = (t) => 0.78 + 0.22 * Math.sin((Math.PI * (t % 32)) / 32);
  /** Klarnet uzun notaya üstten küçük bir çarpmayla girer. */
  const klar = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) { const uzun = d >= 3, z = el(t * V, 0.009) + (uzun ? 0.012 : 0); if (uzun && ok === -12) k.ekle(c.klarnet(m + ok + 1, 0.05, 0.45), z - 0.05, g * 0.6, yer); k.ekle(c.klarnet(m + ok, d * V * 0.97, guc(uzun ? 0.94 : 0.78) * dalga(t), uzun ? -0.6 : 0), z, g, yer); } };
  /** Keman hep bağlı çalar; kesik çalınca yapay duyuluyor. */
  const kem = (k, l, g, yer, ok = -12) => { for (const [t, m, d] of l) k.ekle(c.keman(m + ok, d * V * 1.02, guc(d >= 2 ? 1 : 0.86) * dalga(t), d >= 3 ? -0.9 : -0.25), el(t * V, 0.012), g, yer); };

  function sakin(k) {
    const K2 = ezgi('E4:4 C#4:4  D4:8  Bb3:4 D4:4  A3:8  F4:4 D4:4  D4:4 Bb3:4  G3:4 C#4:4  D4:6 r:2', 64), K3 = ezgi('D4:8  F4:4 D4:4  Bb3:4 D4:4  A3:8  Bb3:4 D4:4  A3:4 F4:4  E4:4 G4:4  F4:3 r:5', 128);
    klar(k, E1, 0.82, -0.16); kem(k, E1, 0.42, 0.2); kem(k, E2, 0.74, 0.18); klar(k, E2, 0.5, -0.18); kem(k, K2, 0.36, 0.36, 0); klar(k, E3, 0.8, -0.16); kem(k, E3, 0.5, 0.2); kem(k, K3, 0.42, 0.34, 0); // klarnetle keman aynı ezgiyi birlikte söyler
    SIRA.forEach((a, i) => {
      const [kok, bes, us] = AKOR[a], z = i * 8 * V, son = i === OLCU - 1;
      for (const [v, m, s] of son ? [[0, kok, 1], [4, 'A2', 0.7], [6, 'E3', 0.7]] : [[0, kok, 1], [3, bes, 0.62], [6, bes, 0.72]]) k.ekle(c.bas(alt(m), V * 2.2, guc(s)), el(z + v * V, 0.008), 0.76);
      if (i % 4 === 3 && !son) k.ekle(c.bas(alt(AKOR[SIRA[i + 1]][0]) - 1, V * 0.9, 0.5), el(z + 7 * V, 0.008), 0.5);
      for (const [v, s] of i < 8 ? [[2, 0.56], [6, 0.52]] : [[2, 0.62], [4, 0.44], [6, 0.6]]) { const y = guc(s, 0.18); us.forEach((m, j) => k.ekle(c.piyano(n(m), V * 1.1, y), el(z + v * V, 0.008) + j * 0.007, 0.3, 0.22)); }
      if (son) ['A3', 'C#4', 'E4', 'G4', 'Bb4', 'C#5'].forEach((m, j) => k.ekle(c.kanun(n(m), 0.6, 0.4 + j * 0.04), z + (5 + j / 2) * V, 0.44, 0.28)); // başa dönüş
      us.forEach((m, j) => k.ekle(c.yayli(n(m), V * 8, [0.26, 0.36, 0.46][Math.floor(i / 8)]), z, 0.17, j * 0.4 - 0.4));
      for (const [v, s] of [[2, 0.56], [6, 0.44]]) k.ekle(c.firca(0.16, guc(s, 0.25)), el(z + v * V, 0.008), 0.36, -0.3); k.ekle(c.dum(guc(0.38)), el(z), 0.46); if (!son) for (const [v, s] of [[3, 0.24], [7, 0.2]]) k.ekle(c.tek(guc(s, 0.3), 0.85), el(z + v * V), 0.42, 0.15);
    });
    for (const [i, us] of [[7, 'D3 F3 A3 D4 F4 A4'], [15, 'D3 F3 A3 D4 F4 A4']]) us.split(' ').forEach((m, j) => k.ekle(c.kanun(n(m), 0.6, 0.42 + j * 0.05), (i * 8 + 5 + j * 0.5) * V, 0.46, 0.28));
  }

  // İkiz ortaya çıkınca katılan ses: birincinin aynadaki eşi. Üfleyen çalgılarla karışmasın diye arp ve müzik kutusu çalar.
  function ikiz(k) { for (const [t, m, d] of es([...E1, ...E2, ...E3])) { k.ekle(c.kanun(m, d * V * 1.2, guc(d >= 2 ? 0.86 : 0.66)), el(t * V, 0.01), 0.66, 0.4); if (d >= 2) k.ekle(c.kutu(m + 12, 0.5, 1.6), el(t * V, 0.01), 0.22, -0.4); } }

  // Aynanın içi: aynı ezgi sondan başa, koşar adım; altında hiç durmayan keman. Dönüşlerde arp geriye akar.
  function kacis(k) {
    const g8 = (l, bas) => tersten(l.map(([t, m, d]) => [t - bas, m, d]), 64), T1 = g8(E1, 0), T2 = g8(E2, 64), T3 = g8(E3, 128), z = (b) => b * VK, geri = (x) => Float32Array.from(x).reverse();
    const PERDE = [[T1, 0, 0], [T2, 8, 0], [T3, 16, 2], [T1, 0, 3]], KOS = [2, 1, 0, 1, 2, 1, 0, 1];
    PERDE.forEach(([l, sira, y], p) => {
      const bas0 = p * 64, hep = p === 3, hiz = 0.94 + 0.04 * p;
      for (const [t, m, d] of l) {
        const x = el(z(bas0 + t), 0.003), s = guc(d === 1 ? 0.9 : 1.06) * hiz, kisa = d * VK * (d === 1 ? 0.84 : 0.94);
        k.ekle(c.klarnet(m - 12 + y, kisa, s), x, 0.66, -0.16); if (p % 2 || hep) k.ekle(c.kanun(m - 12 + y, d * VK, s), x, 0.42, 0.32);
        if (d >= (p === 1 ? 2 : 3) || hep) k.ekle(c.pirinc(m - 12 + y, Math.min(0.5, kisa), 0.66), x, 0.24, 0.1);
        if (p > 0 && d >= 2) k.ekle(c.fagot(aynala(m) - 12 + y, kisa, s * 0.9), x, 0.4, -0.4); // ikiz ses
      }
      for (let i = 0; i < 8; i++) {
        const [kok, bes, us] = AKOR[SIRA[sira + 7 - i]], b = bas0 + i * 8;
        for (let v = 0; v < 8; v++) { const m = n(us[KOS[v]]) + (v % 4 === 0 ? 12 : 0) + y; k.ekle(c.keman(m, VK * 0.8, guc([1, 0.6, 0.66, 0.9, 0.6, 0.66, 0.9, 0.66][v]) * hiz), z(b + v), 0.36, 0.3); k.ekle(c.piyano(m, VK * 0.6, guc(0.5)), el(z(b + v), 0.002), 0.2, 0.2); }
        for (const [v, m, s] of [[0, kok, 1.15], [1.5, kok, 0.6], [3, bes, 0.95], [4, kok, 0.75], [6, kok, 1], [7, bes, 0.7]]) { k.ekle(c.bas(alt(m) + y, VK * 1.1, guc(s) * hiz), z(b + v), 0.78); k.ekle(c.fagot(alt(m) + y, VK * 0.9, guc(0.8 * s)), z(b + v), 0.32, 0.1); }
        for (const v of [0, 3, 6]) { us.forEach((m, j) => k.ekle(c.piyano(n(m) + y, VK * 0.8, guc(v ? 0.7 : 0.86)), z(b + v) + j * 0.004, 0.3, -0.1)); k.ekle(c.dum(guc(v ? 0.8 : 1.1)), z(b + v), 0.55); }
        us.forEach((m, j) => k.ekle(c.yayli(n(m) + y, z(8.05), 0.62 * hiz), z(b), 0.27, j * 0.4 - 0.4)); k.ekle(c.timpani(alt(kok) - 12 + y, guc(0.7)), z(b), 0.46); if (i % 2) k.ekle(c.timpani(alt(bes) - 12 + y, guc(0.55)), z(b + 6), 0.4);
        for (const v of [2, 4, 5, 7]) k.ekle(c.tek(guc(v === 4 ? 0.52 : 0.36, 0.2), 0.9), z(b + v), 0.44, 0.2); for (let v = 0; v < 8; v++) k.ekle(c.firca(0.05, guc(v % 2 ? 0.62 : 0.4)), z(b + v), 0.36, -0.3);
        if (i === 7) { us.forEach((m, j) => { const s = geri(c.kanun(n(m) + 12 + y, 0.4, 0.8)); k.ekle(s, z(b + 8) - s.length / c.HZ, 0.4, j * 0.5 - 0.5); for (const v of [4, 6, 7]) k.ekle(c.pirinc(n(m) + y, v === 7 ? 0.18 : 0.1, 0.74), z(b + v), 0.18, j * 0.3 - 0.3); }); }
        else if (i === 3) us.forEach((m, j) => { for (const v of [3, 6]) k.ekle(c.pirinc(n(m) + y, 0.1, 0.7), z(b + v), 0.16, j * 0.3 - 0.3); });
      }
    });
  }
  return { sakin7: [SURE7, sakin, 0.18], eldiven7: [SURE7, ikiz, 0.24], kacis7: [SURE7K, kacis, 0.12] };
}

export const sesler7 = ({ c, n, TEK }) => {
  const kirik = (k, t, v) => { for (let i = 0; i < 9; i++) k.ekle(cam(0.5, [2093, 2637, 3136, 2349, 1976, 3520, 2794, 2217, 3951][i], 0.4, 7 + i), t + i * 0.031 + (i % 3) * 0.012, v, (i % 5) * 0.35 - 0.7); };
  const cam = (sn, f, v, hiz = 3) => c.uret(sn, (t) => [[1, 1], [2.32, 0.4], [4.25, 0.24]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (hiz + i * 3)), 0) * 0.4 * v * Math.min(1, t / 0.003));
  const tahta = (v, ton = 1) => c.tek(v, 0.34 * ton), geri = (x) => Float32Array.from(x).reverse();
  return {
    kapida: TEK(0.6, (k) => { k.ekle(tahta(0.6), 0); k.ekle(c.fagot(n('A2'), 0.16, 0.5, 2), 0.05); k.ekle(c.kutu(n('A5'), 0.5, 0.6), 0.12); }, 0.2),
    dolapKapandi: TEK(1, (k) => { k.ekle(c.hisirti(0.24, 1700, 500, 0.8), 0); for (const [t, v] of [[0.2, 1.1], [0.27, 0.8]]) { k.ekle(c.supurme(140, 58, 0.18, v, 0.6), t); k.ekle(tahta(v), t); } k.ekle(c.tek(0.6, 1.3), 0.46); }, 0.22),
    dolapAcildi: TEK(1.6, (k) => { k.ekle(c.tek(0.6, 1.3), 0); k.ekle(tahta(0.9), 0.06); k.ekle(c.hisirti(0.3, 500, 2100, 0.8), 0.06); ['D5', 'F5', 'A5', 'D6'].forEach((m, i) => { k.ekle(c.kanun(n(m), 0.4, 0.7), 0.14 + i * 0.07, 0.5, -0.3); k.ekle(c.kutu(aynala(n(m)) + 12, 0.6, 0.9), 0.14 + i * 0.07, 0.4, 0.4); }); }, 0.28),
    dolapDondu: TEK(1.1, (k) => { for (let i = 0; i < 6; i++) k.ekle(tahta(0.5 - i * 0.05, 0.9 + (i % 2) * 0.3), i * 0.09, 0.7, i % 2 ? 0.5 : -0.5); k.ekle(c.hisirti(0.62, 400, 1500, 0.8, 1.2), 0); k.ekle(c.supurme(120, 60, 0.2, 0.9), 0.6); k.ekle(c.tek(0.5, 1.2), 0.62); }, 0.2),
    camdanGecti: TEK(0.9, (k) => { k.ekle(cam(0.8, 1319, 0.5, 4), 0); k.ekle(cam(0.7, 1760, 0.32, 5), 0.05); k.ekle(c.hisirti(0.24, 1800, 5200, 0.4), 0); }, 0.3),
    camKirildi: TEK(1.1, (k) => { k.ekle(c.hisirti(0.16, 5200, 2400, 1.5), 0); k.ekle(c.tek(1, 1.5), 0); k.ekle(c.supurme(180, 70, 0.14, 0.9), 0); kirik(k, 0.02, 0.8); }, 0.24),
    sonme: TEK(1.4, (k) => { k.ekle(c.tek(0.8, 0.6), 0); k.ekle(c.supurme(220, 52, 0.9, 0.6, 0.7), 0.02); k.ekle(c.hisirti(0.5, 1200, 240, 0.4), 0.02); }, 0.3),
    bosluk: TEK(3.4, (k) => { for (const [m, t, g] of [['D2', 0, 1], ['A2', 0.35, 0.7], ['F3', 0.9, 0.55]]) k.ekle(c.yayli(n(m) + (m === 'D2' ? 12 : 0), 2.1, g), t, 0.8); k.ekle(c.fagot(n('A3'), 0.7, 0.6, -1), 1.3); k.ekle(c.fagot(n('D3'), 1.1, 0.6, -2), 2); k.ekle(c.hisirti(2.6, 260, 420, 0.5), 0); }, 0.4),
    can: TEK(1.6, (k) => { for (const t of [0, 0.2]) { k.ekle(cam(1.3, 1568, 0.9, 2.6), t); k.ekle(cam(1.1, 2093, 0.5, 3.2), t); k.ekle(c.tek(0.3, 1.4), t); } }, 0.24),
  };
};
