// 10. bölümün müziği: sol minör, ağır tango. Su altında aynı ezgi arpa ve müzik kutusuna iner; sel gelince iki kat hızlı swing olur.
// Tango ile su altı ölçü ölçü aynı yürür: Mualla suya girip çıkarken biri ötekine karışır.
const V1 = 60 / 92, V2 = 60 / 150, { floor, sin, PI } = Math;
export const SURE10 = 32 * 4 * V1, SURE10K = 32 * 4 * V2;

export function bolum10({ c, el, guc }) {
  const Q = 1, A1 = [[[0,1.5,7],[1.5,.5,10],[2,1,12,Q],[3,.5,10],[3.5,.5,7]],[[0,1.5,8,Q],[1.5,1.5,7],[3,1,3]],[[0,1.5,3],[1.5,.5,5],[2,1,7,Q],[3,.5,5],[3.5,.5,3]],[[0,1.5,2],[1.5,1.5,-1,Q],[3,1,2]],[[0,1.5,7],[1.5,.5,10],[2,1,12,Q],[3,.5,10],[3.5,.5,7]],[[0,1.5,8,Q],[1.5,1.5,7],[3,1,12,Q]],[[0,1.5,12],[1.5,.5,10],[2,1,8],[3,.5,7],[3.5,.5,3]],[[0,2,2,Q],[2,.5,-1],[2.5,1,-5,Q]]];
  const A2 = [...A1.slice(0, 7), [[0,1.5,2,Q],[1.5,.5,-1],[2,.5,2],[2.5,1.5,7,Q]]], AV = [[[0,1.5,7],[1.5,.5,10],[2,1,12,Q],[3,.5,14],[3.5,.5,15]],[[0,1.5,15],[1.5,1.5,12,Q],[3,1,10]],[[0,1.5,8],[1.5,.5,10],[2,1,12,Q],[3,.5,10],[3.5,.5,8]],[[0,1.5,11,Q],[1.5,1.5,7],[3,1,2,Q]], ...A1.slice(4)];
  const B1 = [[[0,1,15],[1,.5,12],[1.5,1.5,15,Q],[3,.5,14],[3.5,.5,12]],[[0,1,14],[1,.5,10],[1.5,1.5,14,Q],[3,.5,12],[3.5,.5,10]],[[0,1.5,12],[1.5,.5,10],[2,2,7,Q]],[[0,.5,7],[.5,.5,10],[1,.5,12],[1.5,2,15,Q]],[[0,1,15],[1,.5,12],[1.5,1.5,15,Q],[3,.5,14],[3.5,.5,12]],[[0,1,14],[1,.5,10],[1.5,1.5,14,Q],[3,.5,12],[3.5,.5,10]],[[0,1.5,12],[1.5,.5,14],[2,2,15,Q]],[[0,1.5,14],[1.5,1.5,11,Q],[3,1,7,Q]]];
  const B2 = [...B1.slice(0, 2), [[0,1,12],[1,.5,15],[1.5,2.5,19,Q]],[[0,1,19],[1,1,15],[2,2,12,Q]], ...B1.slice(4)];
  const BR = [[[0,2.5,3],[2.5,1.5,8,Q]],[[0,2.5,7,Q],[2.5,1.5,3,Q]],[[0,2.5,0,Q],[2.5,1.5,7,Q]],[[0,1.5,5,Q],[1.5,2.5,3,Q]],[[0,2,3],[2,2,8,Q]],[[0,2.5,12,Q],[2.5,1.5,10,Q]],[[0,3,10],[3,1,12,Q]],[[0,2.5,14,Q],[2.5,1.5,12,Q]]];
  const BD = [[[0,.5,0],[.5,.5,3],[1,1,5],[2,.5,0],[2.5,.5,3],[3,1,5]],[[0,.5,3],[.5,.5,5],[1,1,8],[2,.5,3],[2.5,.5,5],[3,1,8]],[[0,.5,2],[.5,.5,7],[1,1,11],[2,.5,2],[2.5,.5,7],[3,1,11]],[[0,3,14,Q]]];
  const PA = ['Gm','Gm','Eb','D'], PB = ['Eb','F','Gm','Gm','Eb','F','Gm','D'], PR = ['Eb','Eb','Gm','Gm','Eb','Eb','F','F'], PD = ['Cm','Cm','D','D'];
  const AK = { Gm: [43, 38, [55, 58, 62]], Eb: [39, 46, [55, 58, 63]], D: [38, 45, [54, 60, 62]], F: [41, 36, [57, 60, 63]], Cm: [36, 43, [55, 60, 63]] };
  const kur = (l) => { let b = 0; return l.map(([ad, ez, ak]) => { const r = { ad, ez, ak: [...ak, ...(ak.length < ez.length ? ak : [])], b0: b }; b += ez.length; return Object.assign(r, { son: b }); }); };

  // 10. bölüm için üç katman, tek ezgi: sakin = ağır tango, su = aynı tango suyun altından, kacis = hızlı swing. İlk ikisi ölçü ölçü aynı yürür; istenen yerde biri ötekine karışır.
  const al = (m) => m + (m < 40 ? 12 : 0);
  const FORM = kur([['A1', A1, PA], ['B1', B1, PB], ['BR', BR, PR], ['A2', A2, PA]]), SN1 = FORM.at(-1).son * 4 * V1, KFORM = kur([['A2', A2, PA], ['B1', B1, PB], ['AV', AV, PA], ['B2', B2, PB]]), SN2 = KFORM.at(-1).son * 4 * V2;
  const gez = (F, f) => { for (const p of F) p.ez.forEach((olcu, i) => f({ ...p, i, olcu, z: (p.b0 + i) * 4, a: AK[p.ak[i]], sonra: AK[p.ak[i + 1] ?? 'Gm'][0], bit: i === p.ez.length - 1 })); };

  function sakin(k) {
    const V = V1, kem = (x, d, m, g, yer, kay) => k.ekle(c.keman(m, d * V * 1.02, guc(d >= 1 ? 1 : 0.86), kay ? -1 : -0.25), el(x, 0.012), g, yer), klar = (x, d, m, g, yer, kay) => k.ekle(c.klarnet(m, d * V * 0.98, guc(d >= 1 ? 0.94 : 0.8), kay ? -0.8 : 0), el(x, 0.012), g, yer);
    gez(FORM, ({ ad, i, olcu, z, a: [kok, bes, us], sonra, bit }) => {
      for (const [t, d, n, kay] of olcu) { const x = (z + t) * V, m = 67 + n; if (ad === 'A1') klar(x, d, m - 12, 0.86, -0.15, kay); else if (ad === 'B1') { kem(x, d, m - 12, 0.8, 0.18, kay); klar(x, d, m - 12, 0.42, -0.2, kay); } else if (ad === 'BR') { if (i < 6) kem(x, d, m, 0.46, 0.18, kay); k.ekle(c.kanun(m - 12, d * V * 1.4, guc(0.9)), el(x, 0.012), 0.6, -0.24); if (d >= 2) k.ekle(c.kanun(m, d * V, guc(0.5)), el(x + 0.03, 0.012), 0.3, 0.3); } else { klar(x, d, m - 12, 0.8, -0.16, kay); kem(x, d, m - 12, 0.5, 0.2, kay); } }
      for (const [w, m, s] of [[0, kok, 1], [1.5, bes, 0.7], [3, bes, 0.76]]) k.ekle(c.bas(al(m), V * 1.1, guc(s)), el((z + w) * V), 0.76); if (!bit) k.ekle(c.bas(al(sonra) - 1, V * 0.22, 0.5), (z + 3.75) * V, 0.5);
      const yum = ad === 'BR' ? 0.74 : 1; for (const [w, s] of [[0, 0.56], [1.5, 0.46], [3, 0.56]]) us.forEach((m, j) => k.ekle(c.piyano(m, V * 0.5, guc(s) * yum), el((z + w) * V) + j * 0.007, 0.32, 0.2)); for (const w of [1, 3]) k.ekle(c.firca(0.2, guc(0.5, 0.25) * yum), el((z + w) * V), 0.34, -0.3); k.ekle(c.dum(guc(0.4) * yum), z * V, 0.46);
      if (ad === 'BR') [0, 1, 2, 1, 2, 1, 0, 1].forEach((j, w) => k.ekle(c.kanun(us[j] + 12, V, guc(w % 4 ? 0.28 : 0.4)), el((z + w / 2) * V), 0.36, w % 2 ? 0.4 : -0.4)); us.forEach((m, j) => k.ekle(c.yayli(m, 2.2, ad === 'A1' ? 0.24 : 0.36), z * V, 0.18, j * 0.4 - 0.4));
      if (bit) [...us, ...us.map((m) => m + 12)].forEach((m, j) => k.ekle(c.kanun(m, 0.6, 0.36 + j * 0.03), (z + 2.5 + j / 4) * V, 0.4, 0.34));
    });
  }
  /** Su altı: aynı ezgi, aynı ölçüler. Ezgiyi arp ile çelik dilli müzik kutusu söyler, ortada keman ile klarnet karşılıklı; tangonun bası uzaktan sürer. */
  function su(k) {
    const V = V1;
    gez(FORM, ({ ad, i, olcu, z, a: [kok, bes, us], sonra }) => {
      for (const [t, d, n, kay] of olcu) {
        const x = (z + t) * V, m = 67 + n, uzun = d >= 1;
        if (ad === 'B1') { if (i % 4 < 2) k.ekle(c.keman(m - 12, d * V * 1.02, guc(uzun ? 0.95 : 0.8), kay ? -1 : -0.25), el(x, 0.012), 0.72, 0.2); else k.ekle(c.klarnet(m - 12, d * V * 0.98, guc(uzun ? 0.9 : 0.76), kay ? -0.8 : 0), el(x, 0.012), 0.66, -0.2); k.ekle(c.kanun(m, d * V * 1.2, guc(0.42)), el(x + 0.01, 0.01), 0.4, -0.3); }
        else { k.ekle(c.kanun(m - 12, d * V * 1.5, guc(uzun ? 1 : 0.8)), el(x, 0.01), 0.8, -0.14); if (uzun) k.ekle(c.kutu(m, guc(0.42), d * V + 0.7), el(x + 0.012, 0.008), 0.34, 0.24); if (ad === 'BR' && uzun) k.ekle(c.klarnet(m - 12, d * V, 0.6, kay ? -0.9 : -0.2), el(x + 0.03, 0.01), 0.42, -0.28); }
      }
      for (const [w, m, s] of [[0, kok, 0.9], [1.5, bes, 0.5], [3, bes, 0.56]]) k.ekle(c.bas(al(m), V * 1.2, guc(s)), el((z + w) * V), 0.66); if (i % 2) k.ekle(c.fagot(al(sonra) - 1, V * 0.5, 0.4), (z + 3.5) * V, 0.3, 0.1);
      for (const [w, s] of [[0, 0.34], [1.5, 0.26], [3, 0.32]]) us.forEach((m, j) => k.ekle(c.piyano(m, V * 0.7, guc(s)), el((z + w) * V) + j * 0.012, 0.24, 0.2)); for (const w of [1, 3]) k.ekle(c.firca(0.2, guc(0.3, 0.25)), el((z + w) * V), 0.2, -0.3);
      us.forEach((m, j) => k.ekle(c.yayli(m, 2.2, 0.42), z * V, 0.2, j * 0.5 - 0.5)); if (i % 4 === 3) [...us, ...us.map((m) => m + 12)].forEach((m, j) => k.ekle(c.kanun(m + 12, 0.8, 0.26 + j * 0.03), (z + 2.5 + j / 4) * V, 0.3, 0.4));
    });
  }
  function kacis(k) {
    const V = V2, salla = (v) => { const q = floor(v), f = v - q; return (q + (f < 0.01 ? 0 : f < 0.6 ? 0.63 : f)) * V; };
    gez(KFORM, ({ ad, i, olcu, z, a: [kok, bes, us], sonra }) => {
      const B = ad[0] === 'B', son = ad === 'B2', hiz = { A2: 0.9, B1: 0.95, AV: 1, B2: 1.06 }[ad];
      for (const [t, d, n, kay] of olcu) { const x = el(salla(z + t), 0.006), m = 67 + n - 12, uz = d * V * (d < 1 ? 0.94 : 1.0), g = guc(d >= 1 ? 1 : 0.82) * hiz * (0.86 + 0.14 * sin(PI * ((i % 4) + t / 4) / 4)); if (ad === 'B1') { k.ekle(c.keman(m, uz * 1.02, g, kay ? -0.9 : -0.25), x, 0.72, 0.18); k.ekle(c.fagot(m - 12, uz * 0.9, g * 0.8), x, 0.36, -0.2); } else { if (n <= 15) k.ekle(c.klarnet(m, uz, g, kay ? -0.8 : 0), x, son ? 0.74 : 0.84, -0.16); if (ad !== 'A2') k.ekle(c.keman(m, uz * 1.02, g, kay ? -0.9 : -0.25), x, 0.52, 0.2); } if (d >= 1.5 && ad !== 'A2') k.ekle(c.pirinc(m, Math.min(0.5, uz * 0.7), 0.6 * hiz), x, 0.18, 0.35); }
      [kok, B ? us[1] - 12 : bes, bes, al(sonra) - 1].forEach((m, w) => { k.ekle(c.bas(al(m), V * 0.92, guc(w ? 0.84 : 1.05) * hiz), el((z + w) * V, 0.005), 0.78); if (w % 2 === 0) k.ekle(c.fagot(al(m), V * 0.5, guc(0.7)), (z + w) * V, 0.26, 0.1); });
      for (const w of [1, 3]) us.forEach((m, j) => k.ekle(c.piyano(m, V * 0.4, guc(0.68) * hiz), el((z + w) * V, 0.005) + j * 0.005, 0.32, 0.22)); us.forEach((m, j) => k.ekle(c.yayli(m, 4 * V, 0.5 * hiz), z * V, 0.22, j * 0.4 - 0.4));
      for (let w = 0; w < 4; w++) { k.ekle(c.firca(0.16, guc(w % 2 ? 0.9 : 0.5, 0.2)), el((z + w) * V, 0.005), 0.38, -0.3); k.ekle(c.firca(0.06, guc(0.34, 0.3)), el(salla(z + w + 0.5), 0.005), 0.38, -0.3); } for (const w of [0, 2]) k.ekle(c.dum(guc(w ? 0.7 : 1)), (z + w) * V, 0.52); k.ekle(c.timpani(al(kok) - 12, guc(0.6) * hiz), z * V, 0.42);
      for (const t of i % 4 === 3 ? [1, 2, 2.5, 3, 3.5] : [1, 3]) k.ekle(c.tek(guc(0.32 + t * 0.05), 0.9), salla(z + t), 0.42, 0.2); if (i % 4 === 3) for (const t of [2.5, 3.5]) us.forEach((m, j) => k.ekle(c.pirinc(m, 0.12, 0.8), salla(z + t), 0.17, j * 0.3 - 0.3)); // köşelerde bakır vuruşlar
    });
  }
  if (Math.abs(SN1 - SURE10) + Math.abs(SN2 - SURE10K) > 1e-6) throw new Error(`10. bölümün süreleri: ${SN1} ${SN2}`);
  return { sakin10: [SURE10, sakin, 0.2], eldiven10: [SURE10, su, 0.32], kacis10: [SURE10K, kacis, 0.12] };
}

export const sesler10 = ({ c, n, TEK }) => {
  const kab = (k, z, i, g = 0.5) => k.ekle(c.supurme(240 + i * 70, 560 + i * 120, 0.06, 0.6), z, g), can = (f, sn, v) => c.uret(sn, (t) => [[1, 1], [2.76, 0.4], [5.4, 0.2]].reduce((y, [q, a], i) => y + a * Math.sin(2 * Math.PI * f * q * t) * Math.exp(-t * (3 + i * 4)), 0) * 0.4 * v * Math.min(1, t / 0.002));
  /** Hapşırık: geniz titremesi, sonra patlayan hava. */
  const hapsu = (k, z, kalin, uz) => { k.ekle(c.hisirti(0.2 * uz, 1400 * kalin, 3400 * kalin, 1.5, 0.9), z); k.ekle(c.supurme(520 * kalin, 150 * kalin, 0.26 * uz, 1.1, 0.8), z); k.ekle(c.fagot(Math.round(58 + 12 * Math.log2(kalin)), 0.2 * uz, 1.2, -6), z, 0.7); k.ekle(c.dum(1.1), z + 0.01, 0.9); };
  return {
    kulac: TEK(0.36, (k) => { k.ekle(c.hisirti(0.24, 420, 1300, 0.8, 1.2), 0); kab(k, 0.08, 0, 0.5); kab(k, 0.15, 2, 0.4); }, 0.12),
    sicradi: TEK(0.6, (k) => { k.ekle(c.hisirti(0.34, 900, 3600, 1, 0.9), 0); k.ekle(c.supurme(260, 720, 0.12, 0.6), 0); for (let i = 0; i < 4; i++) kab(k, 0.2 + i * 0.06, i, 0.28); }, 0.16),
    sapkaYuzdu: TEK(0.4, (k) => { k.ekle(c.supurme(170, 420, 0.1, 1), 0); kab(k, 0.1, 1, 0.6); k.ekle(c.kutu(n('D5'), 0.4, 0.4), 0.04, 0.5); }, 0.2),
    nefesAldi: TEK(0.5, (k) => { k.ekle(c.hisirti(0.3, 700, 2100, 0.8, 1.3), 0); k.ekle(c.kutu(n('G5'), 0.4, 0.5), 0.1, 0.5); k.ekle(c.kutu(n('D6'), 0.4, 0.5), 0.17, 0.5); }, 0.2),
    nefesAz: TEK(0.9, (k) => { for (const [z, g] of [[0, 1], [0.18, 0.7]]) k.ekle(c.supurme(120, 66, 0.11, g), z); for (let i = 0; i < 4; i++) kab(k, 0.36 + i * 0.09, 3 - i, 0.6); }, 0.24),
    nefesBitti: TEK(0.9, (k) => { for (let i = 0; i < 9; i++) kab(k, i * 0.06, (i * 3) % 5, 0.7); k.ekle(c.supurme(620, 130, 0.5, 0.7, 1.2), 0.05); }, 0.24),
    muslukDondu: TEK(1.4, (k) => { for (let i = 0; i < 4; i++) k.ekle(c.uret(0.13, (t) => Math.sin(2 * Math.PI * (880 + i * 60 + 900 * t) * t) * 0.24 * Math.sin((Math.PI * t) / 0.13)), i * 0.13, 0.7); k.ekle(c.hisirti(0.95, 420, 1900, 1.2, 0.7), 0.34); for (let i = 0; i < 9; i++) kab(k, 0.44 + i * 0.1, i % 4, 0.4); }, 0.2),
    hickirdi: TEK(0.4, (k) => { k.ekle(c.supurme(280, 960, 0.07, 1.1, 0.6), 0); k.ekle(c.fagot(n('D4'), 0.08, 1, 5), 0.01, 0.8); k.ekle(c.supurme(420, 180, 0.09, 0.5), 0.11); }, 0.16),
    manikaCekti: TEK(0.5, (k) => { k.ekle(c.hisirti(0.42, 380, 2600, 1.2, 1.1), 0); k.ekle(c.supurme(150, 520, 0.4, 0.5, 1.6), 0); }, 0.1),
    hapsirdi: TEK(0.9, (k) => { hapsu(k, 0, 1, 1); for (let i = 0; i < 6; i++) kab(k, 0.18 + i * 0.07, i % 4, 0.4); }, 0.2),
    hapsucuk: TEK(0.4, (k) => { k.ekle(c.hisirti(0.1, 2600, 5200, 0.8, 1), 0); k.ekle(c.supurme(900, 420, 0.08, 0.6), 0); }, 0.14),
    horladi: TEK(1.9, (k) => { k.ekle(c.uret(0.85, (t) => (Math.sin(2 * Math.PI * 62 * t) + 0.5 * Math.sin(2 * Math.PI * 124 * t)) * (0.55 + 0.45 * Math.sin(2 * Math.PI * 23 * t)) * 0.5 * Math.sin((Math.PI * t) / 0.85)), 0, 0.9); k.ekle(c.hisirti(0.8, 900, 380, 0.7, 1.6), 0.95); k.ekle(c.supurme(520, 380, 0.7, 0.18), 1); }, 0.24),
    devCekti: TEK(1.5, (k) => { k.ekle(c.hisirti(1.15, 200, 3200, 1.6, 0.9), 0); k.ekle(c.supurme(70, 460, 1.15, 0.9, 1.8), 0); for (let i = 0; i < 20; i++) k.ekle(c.timpani(n('G2'), 0.16 + i * 0.03), i * 0.055, 0.5); ['G3', 'Bb3', 'D4', 'F#4'].forEach((m, j) => k.ekle(c.yayli(n(m), 1.1, 0.8, 12), 0, 0.4, j * 0.3 - 0.4)); }, 0.2),
    devHapsirdi: TEK(3.2, (k) => { hapsu(k, 0, 0.5, 2); hapsu(k, 0.02, 0.72, 1.4); k.ekle(c.timpani(n('G2'), 1.2), 0, 0.9); for (const [m, g] of [['G2', 0.9], ['G3', 1], ['Bb3', 0.7], ['D4', 0.7]]) k.ekle(c.fagot(n(m), 1.3, g, -0.4), 0.34, 0.6); for (const m of ['G3', 'D4', 'G4']) k.ekle(c.pirinc(n(m), 1.3, 0.8), 0.34, 0.4); for (let i = 0; i < 16; i++) kab(k, 0.4 + i * 0.1, i % 6, 0.34); ['G5', 'Bb5', 'D6', 'G6'].forEach((m, i) => k.ekle(c.kanun(n(m), 0.8, 0.8), 1.1 + i * 0.09, 0.6)); }, 0.3),
    kabarcikPatladi: TEK(0.4, (k) => { k.ekle(c.supurme(420, 1300, 0.045, 1.2), 0); k.ekle(c.hisirti(0.09, 2600, 5200, 0.7), 0.03); for (let i = 0; i < 3; i++) kab(k, 0.08 + i * 0.05, i + 2, 0.4); }, 0.2),
    balonDegdi: TEK(0.6, (k) => { k.ekle(c.uret(0.4, (t) => Math.sin(2 * Math.PI * (170 + 80 * Math.sin(t * 70) * Math.exp(-t * 7)) * t) * 0.55 * Math.exp(-t * 8)), 0); k.ekle(c.supurme(300, 760, 0.16, 0.8), 0); for (let i = 0; i < 4; i++) kab(k, 0.14 + i * 0.06, 4 - i, 0.5); }, 0.2),
    tipaCikti: TEK(1.9, (k) => { k.ekle(c.supurme(190, 940, 0.06, 1.5, 0.6), 0); k.ekle(c.tek(1, 0.3), 0); k.ekle(c.dum(1.1), 0.02); k.ekle(c.hisirti(1.7, 500, 1500, 1.5, 0.6), 0.1); for (let i = 0; i < 10; i++) k.ekle(c.timpani(n('G2'), 0.3 + i * 0.06), 0.3 + i * 0.09, 0.6); }, 0.2),
    selKopurur: TEK(0.9, (k) => { k.ekle(c.hisirti(0.85, 380, 1100, 1.3, 0.5), 0); k.ekle(c.hisirti(0.6, 1500, 2800, 0.4, 0.8), 0.12); k.ekle(c.supurme(74, 52, 0.7, 0.7), 0.04); }, 0.12),
    kapakKapandi: TEK(0.9, (k) => { k.ekle(can(196, 0.8, 1.1), 0.02); k.ekle(can(147, 0.8, 0.9), 0.02); k.ekle(c.dum(1.3), 0); k.ekle(c.tek(1, 0.3), 0); }, 0.3),
    kapakDayandi: TEK(1.1, (k) => { k.ekle(c.dum(1.4), 0); k.ekle(can(130, 0.7, 0.9), 0); for (let i = 0; i < 5; i++) k.ekle(c.uret(0.16, (t) => Math.sin(2 * Math.PI * (230 - 40 * t + i * 16) * t) * 0.2 * Math.sin((Math.PI * t) / 0.16) * (0.6 + 0.4 * Math.sin(t * 400))), 0.22 + i * 0.16, 0.8); }, 0.24),
    kapakPatladi: TEK(1.3, (k) => { k.ekle(can(170, 1, 1.2), 0); k.ekle(c.dum(1.5), 0); k.ekle(c.timpani(n('G2'), 1.1), 0); k.ekle(c.hisirti(1, 700, 2300, 1.5, 0.6), 0.02); }, 0.24),
    selAldi: TEK(1.2, (k) => { k.ekle(c.hisirti(0.8, 2400, 380, 1.6, 0.7), 0); k.ekle(c.dum(1), 0); for (let i = 0; i < 8; i++) kab(k, 0.2 + i * 0.08, (i * 2) % 6, 0.5); }, 0.24),
    afis10: TEK(3.4, (k) => { ['G3', 'D4', 'Bb4', 'Eb5'].forEach((m, j) => k.ekle(c.yayli(n(m), 2.2, 0.8), 0, 0.42, j * 0.4 - 0.6)); k.ekle(c.timpani(n('G2'), 0.7), 0, 0.7); [['G4', 0], ['Bb4', 0.34], ['Eb5', 0.68], ['D5', 1.1]].forEach(([m, z]) => k.ekle(c.keman(n(m) - 12, m === 'D5' ? 1.6 : 0.36, 0.9, m === 'D5' ? -0.8 : -0.2), 0.3 + z, 0.7, 0.1)); }, 0.36),
    /** Bitiş: çözülmeyen bir akor, uzakta sönen timpani. */
    son10: TEK(4.4, (k) => { for (let i = 0; i < 26; i++) k.ekle(c.timpani(n('G2'), 0.5 - i * 0.012), i * 0.06, 0.6); ['G3', 'Bb3', 'D4', 'F#4', 'A4'].forEach((m, j) => { k.ekle(c.yayli(n(m), 2.2, 0.9), 0, 0.42, j * 0.35 - 0.7); k.ekle(c.yayli(n(m), 2.2, 0.6), 1.7, 0.36, 0.7 - j * 0.35); }); [['D5', 0.5], ['F5', 1], ['G5', 1.2], ['F#5', 1.9]].forEach(([m, z]) => k.ekle(c.kanun(n(m), 1.8, 0.8), z, 0.6, 0.1)); }, 0.4),
    kilicGirdi: TEK(1.2, (k) => { k.ekle(c.hisirti(0.12, 3200, 6400, 1, 1), 0); k.ekle(can(1320, 1, 1), 0.03); k.ekle(can(1980, 0.9, 0.6), 0.03); k.ekle(c.dum(1.4), 0.02); k.ekle(c.tek(1, 0.24), 0.02); k.ekle(c.hisirti(0.3, 1200, 500, 0.9, 0.8), 0.08); }, 0.26),
  };
};
