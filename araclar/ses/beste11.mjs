// 11. bölümün müziği: re hicaz, paso doble. Üç katman aynı tempoda, ölçü ölçü yürür: kılıçlar saniyede iki vuruşla iner, vuruş hiçbir geçişte kaymaz.
const V = 0.5, { floor, sin, PI, exp, random } = Math;
export const SURE11 = 32 * 4 * V;

export function bolum11({ c, el, guc }) {
  const Q = 1; // re'den yarım ses uzaklıklar: 0 re, 1 mi bemol, 4 fa diyez, 5 sol, 7 la, 8 si bemol, 10 do
  const A1 = [[[0,1,7],[1,.5,8],[1.5,.5,7],[2,1,4],[3,.5,5],[3.5,.5,4]],[[0,.5,1],[.5,.5,4],[1,1,5],[2,2,7,Q]],[[0,1,8],[1,.5,10],[1.5,.5,8],[2,1,7],[3,1,5]],[[0,1.5,4],[1.5,.5,1],[2,2,0,Q]],[[0,1,12],[1,.5,10],[1.5,.5,8],[2,1,10],[3,.5,8],[3.5,.5,7]],[[0,1,10],[1,.5,8],[1.5,.5,7],[2,1.5,8,Q],[3.5,.5,7]],[[0,.5,7],[.5,.5,8],[1,1,7],[2,.5,5],[2.5,.5,4],[3,.5,5],[3.5,.5,4]],[[0,1,1],[1,1,4],[2,2,0,Q]]];
  const B1 = [[[0,2,12,Q],[2,1,13],[3,1,15]],[[0,3,17,Q],[3,1,15]],[[0,2,15,Q],[2,1,13],[3,1,12]],[[0,3,10,Q],[3,.5,12],[3.5,.5,13]],[[0,1.5,13],[1.5,.5,12],[2,1,10],[3,1,8]],[[0,1,10],[1,1,8],[2,2,7,Q]],[[0,.5,4],[.5,.5,5],[1,.5,7],[1.5,.5,8],[2,.5,10],[2.5,.5,8],[3,.5,7],[3.5,.5,5]],[[0,1,4],[1,1,1],[2,2,0,Q]]];
  const C1 = [[[0,.5,0],[.5,1,7,Q],[1.5,.5,8],[2,1,7],[3,1,4]],[[0,.5,1],[.5,1,8,Q],[1.5,.5,10],[2,1,8],[3,1,5]],[[0,.5,4],[.5,1,12,Q],[1.5,.5,13],[2,1,12],[3,1,7]],[[0,1.5,10,Q],[1.5,.5,8],[2,.5,10],[2.5,.5,8],[3,1,7]],[[0,1.5,12,Q],[1.5,.5,10],[2,1,8],[3,1,7]],[[0,1.5,10,Q],[1.5,.5,8],[2,1,7],[3,1,5]],[[0,1.5,8,Q],[1.5,.5,7],[2,1,5],[3,1,4]],[[0,.5,1],[.5,.5,4],[1,.5,7],[1.5,.5,10],[2,2,8,Q]]];
  const A2 = [...A1.slice(0, 4), [[0,1,12],[1,.5,13],[1.5,.5,12],[2,1,15],[3,.5,13],[3.5,.5,12]],[[0,1,13],[1,.5,12],[1.5,.5,10],[2,1.5,12,Q],[3.5,.5,10]],[[0,.5,10],[.5,.5,8],[1,.5,7],[1.5,.5,5],[2,.5,4],[2.5,.5,5],[3,.5,4],[3.5,.5,1]],[[0,1.5,0],[1.5,.5,7],[2,2,12,Q]]];
  const PA = ['D','D','Eb','D','Gm','F','Eb','D'], PB = ['Gm','Gm','F','F','Eb','Eb','D','D'], PC = ['D','Eb','D','Eb','Gm','F','Eb','D'];
  const AK = { D: [38, 45, [54, 57, 62]], Eb: [39, 46, [55, 58, 63]], Gm: [43, 38, [55, 58, 62]], F: [41, 36, [57, 60, 65]] };
  let b0 = 0; const FORM = [['A1', A1, PA], ['B', B1, PB], ['C', C1, PC], ['A2', A2, PA]].map(([ad, ez, ak]) => { const r = { ad, ez, ak, b0 }; b0 += ez.length; return r; });
  const gez = (f) => { for (const p of FORM) p.ez.forEach((olcu, i) => f({ ad: p.ad, i, olcu, z: (p.b0 + i) * 4, a: AK[p.ak[i]], sonra: AK[p.ak[(i + 1) % 8]][0], bit: i === 7 })); };
  /** Kastanyet: iki tahta kabuğun kuru tıkı. */
  const kast = (g, kalin = 1) => c.uret(0.05, (t) => (sin(2 * PI * 1850 * kalin * t) + 0.6 * sin(2 * PI * 2790 * kalin * t) + 0.5 * (random() * 2 - 1)) * exp(-t * 130) * 0.5 * g * Math.min(1, t / 0.0006));
  const sakirt = (k, z, g, yer) => { for (const [t, v, q] of [[0, 1, 1], [0.5, 0.42, 1.16], [0.75, 0.5, 1.16], [1, 0.8, 1], [1.5, 0.42, 1.16], [2, 0.95, 1], [2.5, 0.42, 1.16], [2.75, 0.5, 1.16], [3, 0.8, 1], [3.5, 0.5, 1.16]]) k.ekle(kast(guc(v), q), el((z + t) * V, 0.004), g, yer); };

  /** Sakin: burnu havada bir yürüyüş. Ezgi klarnette, sonra kemanda, ortada arp ile topuk vuruşları. */
  function sakin(k) {
    gez(({ ad, i, olcu, z, a: [kok, bes, us], sonra, bit }) => {
      for (const [t, d, n, kay] of olcu) {
        const x = (z + t) * V, m = 62 + n, uzun = d >= 1; if (ad === 'A1') { if (uzun && t === 0) k.ekle(c.klarnet(m + 1, 0.05, 0.5), x - 0.055, 0.6, -0.14); k.ekle(c.klarnet(m, d * V * (uzun ? 0.95 : 0.8), guc(uzun ? 0.96 : 0.76), kay ? -0.8 : 0), el(x, 0.01), 0.84, -0.14); }
        else if (ad === 'B') { k.ekle(c.keman(m, d * V * 1.02, guc(uzun ? 1 : 0.82), kay ? -0.9 : -0.25), el(x, 0.012), 0.78, 0.18); if (d >= 2) k.ekle(c.klarnet(m - 12, d * V * 0.95, 0.6, -0.5), el(x + 0.02, 0.01), 0.42, -0.24); }
        else if (ad === 'C') { const soru = i % 2 === 0; if (soru) k.ekle(c.keman(m, d * V * (uzun ? 0.98 : 0.7), guc(uzun ? 1 : 0.8), kay ? -0.9 : -0.2), el(x, 0.012), 0.72, 0.22); else k.ekle(c.klarnet(m, d * V * (uzun ? 0.95 : 0.78), guc(uzun ? 0.96 : 0.78), kay ? -0.9 : 0), el(x, 0.01), 0.78, -0.2); if (uzun) k.ekle(c.kanun(m - 12, d * V * 1.2, guc(0.62)), el(x, 0.008), 0.5, soru ? -0.3 : 0.3); }
        else { k.ekle(c.klarnet(m, d * V * (uzun ? 0.95 : 0.8), guc(uzun ? 0.96 : 0.76), kay ? -0.8 : 0), el(x, 0.01), 0.66, -0.2); k.ekle(c.keman(m + (n < 8 ? 12 : 0), d * V * 0.98, guc(uzun ? 0.9 : 0.72), kay ? -0.8 : -0.2), el(x, 0.012), 0.46, 0.26); }
      }
      // Paso: bas bir ve üçte, akor iki ve dörtte
      for (const [w, m, s] of [[0, kok, 1], [2, bes, 0.82]]) k.ekle(c.bas(m < 40 ? m + 12 : m, V * 0.95, guc(s)), el((z + w) * V, 0.006), 0.8); if (!bit) k.ekle(c.bas((sonra < 40 ? sonra + 12 : sonra) + 1, V * 0.4, 0.5), (z + 3.5) * V, 0.5);
      for (const [w, s] of ad === 'C' ? [[1, 0.5], [1.5, 0.34], [3, 0.5]] : [[1, 0.6], [2.5, 0.3], [3, 0.56]]) us.forEach((m, j) => k.ekle(c.piyano(m, V * 0.36, guc(s)), el((z + w) * V, 0.006) + j * 0.006, 0.34, 0.2));
      if (ad !== 'B' || i % 2) sakirt(k, z, ad === 'C' ? 0.3 : 0.2, 0.36); k.ekle(c.dum(guc(0.5)), z * V, 0.44); if (ad === 'C') for (const t of [1, 1.5, 3]) k.ekle(c.dum(guc(0.36)), (z + t) * V, 0.36, -0.1);
      us.forEach((m, j) => k.ekle(c.yayli(m, 4 * V, ad === 'B' ? 0.4 : 0.22), z * V, 0.18, j * 0.4 - 0.4)); if (bit) [0, 4, 5, 7, 8, 10, 12].forEach((m, j) => k.ekle(c.kanun(62 + m, 0.5, 0.42 + j * 0.05), (z + 2.25 + j / 4) * V, 0.42, 0.34));
    });
  }
  /** Eldiven dikerken: iğnenin girip çıkması gibi inip çıkan arp, altında uzun bir ikinci keman. Sakin ezginin üstüne eklenir. */
  function diker(k) {
    gez(({ ad, i, z, a: [kok, , us] }) => {
      const N = [us[0], us[1], us[2], us[1] + 12, us[2] + 12, us[1] + 12, us[2], us[1]]; N.forEach((m, j) => k.ekle(c.kanun(m + 12, V * 0.7, guc(j % 4 ? 0.52 : 0.76)), el((z + j / 2) * V, 0.006), 0.56, j % 2 ? 0.42 : -0.42));
      const u = us[i % 2 ? 2 : 1] + 12; k.ekle(c.keman(u, 3.6 * V, guc(0.7), -0.4), z * V, 0.4, 0.3); if (ad !== 'C') k.ekle(c.kutu(u + 12, 0.36, 1.4), (z + 2) * V, 0.3, -0.3); k.ekle(c.fagot(kok + (kok < 40 ? 12 : 0), V * 1.6, 0.7), z * V, 0.34, 0.1); k.ekle(c.firca(0.12, guc(0.5, 0.2)), (z + 1) * V, 0.3, -0.3); k.ekle(c.firca(0.12, guc(0.5, 0.2)), (z + 3) * V, 0.3, -0.3);
    });
  }
  /** Kaçış ve sandık: bütün orkestra. Ezgi trompet ve kemanda, altında onaltılık yaylılar, topuklar ve timpani. */
  function kacis(k) {
    gez(({ ad, i, olcu, z, a: [kok, bes, us], sonra, bit }) => {
      const hiz = { A1: 0.94, B: 1, C: 1, A2: 1.05 }[ad]; if (ad === 'B') for (const t of [0.5, 0.75, 1.5, 1.75, 2.5, 2.75, 3.5, 3.75]) k.ekle(c.tek(guc(0.3 + t * 0.03), 0.8), (z + t) * V, 0.34, -0.2);
      for (const [t, d, n, kay] of olcu) { const x = el((z + t) * V, 0.005), m = 62 + n, uz = d * V * (d < 1 ? 0.72 : 0.92), g = guc(d >= 1 ? 1 : 0.84) * hiz; if (ad === 'B') { k.ekle(c.keman(m, uz * 1.08, g, kay ? -0.9 : -0.25), x, 0.74, 0.2); k.ekle(c.klarnet(m - 12, uz, g * 0.9, kay ? -0.6 : 0), x, 0.5, -0.24); if (d >= 2) k.ekle(c.pirinc(m - 12, uz, 0.7), x, 0.2, 0.1); } else { k.ekle(c.pirinc(m, uz, g * 1.04), x, 0.3, -0.12); k.ekle(c.klarnet(m, uz, g), x, 0.56, -0.2); if (ad !== 'A1') k.ekle(c.keman(m + (n < 6 ? 12 : 0), uz, g * 0.86, kay ? -0.7 : -0.2), x, 0.46, 0.28); } }
      [kok, bes, kok, bes].forEach((m, w) => { k.ekle(c.bas(m < 40 ? m + 12 : m, V * 0.7, guc(w % 2 ? 0.8 : 1.05)), el((z + w) * V, 0.004), 0.82); k.ekle(c.fagot(m < 40 ? m + 12 : m, V * 0.3, guc(0.7)), (z + w) * V, 0.26, 0.1); }); if (!bit) k.ekle(c.bas((sonra < 40 ? sonra + 12 : sonra) + 1, V * 0.36, 0.7), (z + 3.5) * V, 0.6);
      for (const w of [0.5, 1.5, 2.5, 3.5]) us.forEach((m, j) => k.ekle(c.piyano(m, V * 0.22, guc(0.7) * hiz), el((z + w) * V, 0.004) + j * 0.004, 0.3, 0.22)); for (let j = 0; j < 8; j++) k.ekle(c.keman(us[j % 2 ? 1 : 2] - (ad === 'B' ? 12 : 0), V * 0.42, guc(j % 4 ? 0.42 : 0.6) * hiz, 0), el((z + j / 2) * V, 0.004), 0.24, 0.4);
      sakirt(k, z, 0.36, 0.4); for (const w of [0, 1, 2, 3]) k.ekle(c.dum(guc(w % 2 ? 0.6 : 1)), (z + w) * V, 0.5); k.ekle(c.timpani((kok < 40 ? kok + 12 : kok) - 12, guc(0.8) * hiz), z * V, 0.46); for (const t of i % 4 === 3 ? [1, 2, 2.5, 3, 3.25, 3.5, 3.75] : [1, 3]) k.ekle(c.tek(guc(0.34 + t * 0.05), 0.9), (z + t) * V, 0.4, 0.2);
      if (i % 2) us.forEach((m, j) => k.ekle(c.pirinc(m, 0.12, 0.8), (z + 3.5) * V, 0.16, j * 0.3 - 0.3)); us.forEach((m, j) => k.ekle(c.yayli(m, 4 * V, 0.5 * hiz), z * V, 0.2, j * 0.4 - 0.4));
    });
  }
  return { sakin11: [SURE11, sakin, 0.18], eldiven11: [SURE11, diker, 0.26], kacis11: [SURE11, kacis, 0.12] };
}
void floor;

export const sesler11 = ({ c, n, TEK }) => {
  const S = Math.sin, can = (f, sn, v, h = 4) => c.uret(sn, (t) => [[1, 1], [2.76, 0.45], [5.4, 0.24]].reduce((y, [q, a], i) => y + a * S(2 * Math.PI * f * q * t) * Math.exp(-t * (h + i * 5)), 0) * 0.36 * v * Math.min(1, t / 0.0015));
  const topuk = (k, z, g = 1) => { k.ekle(c.tek(g, 0.34), z); k.ekle(c.supurme(210, 90, 0.05, 0.9 * g), z); }, kast = (k, z, g = 1) => k.ekle(c.uret(0.05, (t) => (S(2 * Math.PI * 1900 * t) + 0.6 * S(2 * Math.PI * 2850 * t)) * Math.exp(-t * 130) * 0.5 * g * Math.min(1, t / 0.0006)), z), citir = (k, z, sn, g) => { for (let q = 0; q < sn; q += 0.034) k.ekle(c.hisirti(0.02, 1500 + 1800 * Math.random(), 3600, 0.9 * g * (0.5 + Math.random() * 0.5)), z + q); };
  return {
    kilicSaplandi: TEK(0.5, (k) => { topuk(k, 0); k.ekle(can(1180, 0.4, 0.6, 11), 0.005); k.ekle(c.hisirti(0.05, 5200, 2400, 0.6), 0); }, 0.14),
    kilicCikti: TEK(0.3, (k) => { k.ekle(c.hisirti(0.2, 1800, 5200, 0.5, 1.6), 0); k.ekle(can(1560, 0.2, 0.22, 14), 0.02); }, 0.12),
    kilicHamle: TEK(0.4, (k) => { k.ekle(c.hisirti(0.2, 700, 3600, 0.9, 1.3), 0); kast(k, 0.12, 0.9); kast(k, 0.17, 0.7); k.ekle(can(980, 0.24, 0.3, 12), 0.03); }, 0.12),
    batti: TEK(0.6, (k) => { k.ekle(c.supurme(420, 1250, 0.08, 1.1, 0.7), 0); k.ekle(c.fagot(n('F#4'), 0.12, 1, 6), 0.03, 0.7); k.ekle(can(1760, 0.4, 0.6, 9), 0); k.ekle(c.fagot(n('Eb4'), 0.16, 0.8, -4), 0.16, 0.6); }, 0.18),
    yamayaKondu: TEK(0.4, (k) => { k.ekle(c.hisirti(0.12, 500, 1500, 0.8), 0); k.ekle(c.supurme(260, 170, 0.1, 0.7), 0); k.ekle(c.kanun(n('A4'), 0.1, 0.6), 0.06); }, 0.18),
    /** İğne girer, ip çekilir, gerilen ip tel gibi öter. */
    dikildi: TEK(0.9, (k) => { k.ekle(can(2100, 0.24, 0.5, 14), 0); topuk(k, 0.01, 0.6); for (let i = 0; i < 6; i++) k.ekle(c.hisirti(0.03, 1300 + i * 340, 2600 + i * 400, 0.7), 0.06 + i * 0.03); k.ekle(c.uret(0.5, (t) => S(2 * Math.PI * (330 + 40 * S(t * 60) * Math.exp(-t * 9)) * t) * 0.42 * Math.exp(-t * 7)), 0.22); ['D5', 'F#5', 'A5'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.3, 0.7), 0.24 + i * 0.05, 0.7)); }, 0.24),
    igneyeBindi: TEK(0.5, (k) => { k.ekle(can(720, 0.4, 0.6, 7), 0); k.ekle(c.uret(0.3, (t) => S(2 * Math.PI * (240 + 60 * S(t * 48) * Math.exp(-t * 8)) * t) * 0.4 * Math.exp(-t * 9)), 0.02); }, 0.2),
    sokulme: TEK(2.4, (k) => { citir(k, 0, 1.5, 1); k.ekle(c.hisirti(1.7, 300, 1500, 1.3, 0.8), 0); k.ekle(c.supurme(150, 44, 1.2, 1, 0.8), 0); ['D3', 'Eb3', 'A3', 'C4'].forEach((m, i) => k.ekle(c.pirinc(n(m), 1.1, 1.1), 0.1 + i * 0.03, 0.36, i * 0.3 - 0.4)); for (let i = 0; i < 18; i++) k.ekle(c.timpani(n('D2'), 0.2 + i * 0.05), i * 0.06, 0.6); }, 0.24),
    sokukCitir: TEK(0.5, (k) => { citir(k, 0, 0.36, 0.9); k.ekle(c.hisirti(0.4, 380, 1100, 0.5, 0.8), 0); k.ekle(c.supurme(90, 58, 0.34, 0.6), 0); }, 0.14),
    sokukAldi: TEK(1.1, (k) => { citir(k, 0, 0.6, 1); k.ekle(c.supurme(900, 90, 0.8, 0.8, 1.2), 0.05); }, 0.26),
    sandikKapandi: TEK(1.1, (k) => { k.ekle(c.dum(1.6), 0); k.ekle(c.tek(1, 0.24), 0); k.ekle(c.supurme(120, 46, 0.3, 1.2), 0); k.ekle(can(310, 0.6, 0.6), 0.04); topuk(k, 0.2, 0.7); for (let i = 0; i < 6; i++) kast(k, 0.36 + i * 0.05, 0.5 + i * 0.1); }, 0.28),
    dansAdimi: TEK(0.3, (k) => { for (let i = 0; i < 4; i++) kast(k, i * 0.045, 0.5 + i * 0.16); }, 0.14),
    sandikBitti: TEK(1.6, (k) => { for (const m of ['D4', 'F#4', 'A4', 'D5']) k.ekle(c.pirinc(n(m), 0.9, 1, -1), 0, 0.34); k.ekle(c.dum(1.4), 0); topuk(k, 0.02); for (let i = 0; i < 14; i++) kast(k, 0.1 + i * 0.045, 0.9 - i * 0.05); k.ekle(can(1180, 1, 0.8, 5), 0); }, 0.28),
    // Bitiş
    yirtildi11: TEK(2.2, (k) => { citir(k, 0, 1.2, 1.2); k.ekle(c.hisirti(1.3, 400, 3200, 1.4, 0.7), 0); k.ekle(c.supurme(220, 40, 1.3, 1.1, 0.7), 0); k.ekle(c.dum(1.3), 0.02); k.ekle(c.timpani(n('D2'), 1.1), 0.02); for (const m of ['D3', 'Eb3', 'A3']) k.ekle(c.yayli(n(m), 1.9, 1, 12), 0.1, 0.5); }, 0.26),
    gerildi11: TEK(1.7, (k) => { k.ekle(c.uret(1.4, (t) => S(2 * Math.PI * (120 + 150 * t + 5 * S(t * 90)) * t) * 0.24 * (0.4 + 0.6 * t) * (0.7 + 0.3 * S(t * 240))), 0); for (let i = 0; i < 9; i++) k.ekle(c.hisirti(0.05, 900 + i * 200, 1500 + i * 260, 0.7), i * 0.12); for (const m of ['A3', 'Bb3', 'Eb4']) k.ekle(c.yayli(n(m), 1.5, 0.9, 16), 0, 0.4); }, 0.2),
    koptu11: TEK(1.4, (k) => { k.ekle(c.tek(1.2, 0.3), 0); k.ekle(c.uret(0.5, (t) => S(2 * Math.PI * (880 - 900 * t) * t) * 0.7 * Math.exp(-t * 10)), 0); k.ekle(c.kanun(n('D4'), 0.3, 1.2), 0); k.ekle(c.dum(1.4), 0.03); citir(k, 0.05, 0.5, 1); k.ekle(c.fagot(n('A2'), 0.5, 1, -3), 0.4, 0.7); }, 0.28),
    /** Herkes dönüp Mualla'ya bakar: tek keman, tek arp, bir soru. */
    bakis11: TEK(3.4, (k) => { [['D4', 0, 0.5], ['A4', 0.5, 0.5], ['Bb4', 1, 0.9], ['A4', 1.9, 1.3]].forEach(([m, z, d]) => k.ekle(c.keman(n(m), d, 0.86, d > 0.8 ? -0.9 : -0.2), z, 0.76, 0.1)); [['D3', 0], ['A3', 0.02], ['F#4', 1], ['G3', 1.02], ['D4', 1.9]].forEach(([m, z]) => k.ekle(c.kanun(n(m), 1.4, 0.7), z, 0.6, -0.2)); ['D3', 'A3', 'D4'].forEach((m, j) => k.ekle(c.yayli(n(m), 2.2, 0.5), 0.1, 0.34, j * 0.4 - 0.4)); }, 0.36),
    pimlendi11: TEK(0.9, (k) => { k.ekle(can(1174.660, 0.8, 1, 5), 0); k.ekle(can(1760, 0.6, 0.5, 6), 0.004); topuk(k, 0, 0.9); kast(k, 0.07, 0.8); kast(k, 0.12, 0.6); }, 0.26),
    son11: TEK(4.6, (k) => { ['D3', 'A3', 'D4', 'F#4', 'A4'].forEach((m, j) => { k.ekle(c.yayli(n(m), 2.2, 0.8), 0, 0.4, j * 0.35 - 0.7); k.ekle(c.yayli(n(m), 2.2, 0.7), 1.7, 0.36, 0.7 - j * 0.35); }); [['D5', 0.2], ['A5', 0.6], ['F#5', 1], ['Bb5', 1.5], ['A5', 2.1]].forEach(([m, z]) => { k.ekle(c.kutu(n(m), 0.8, 1.6), z, 0.6, 0.1); k.ekle(c.kanun(n(m) - 12, 1.4, 0.7), z, 0.5, -0.2); }); k.ekle(c.timpani(n('D2'), 0.6), 0, 0.6); }, 0.42),
  };
};
