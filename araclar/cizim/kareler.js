// Mualla'nın animasyon kareleri. Her kare bir poz nesnesidir; parçaların yerini mualla.js çizer.
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const ara = (a, b, t) => a + (b - a) * t;
const pozAra = (a, b, t) => {
  if (typeof a === 'number' && typeof b === 'number') return ara(a, b, t);
  if (Array.isArray(a)) return a.map((v, i) => pozAra(v, b[i], t));
  if (a && typeof a === 'object') return Object.fromEntries(Object.keys(a).map((k) => [k, k in b ? pozAra(a[k], b[k], t) : a[k]]));
  return t < 0.5 ? a : b;
};

const DUR = { yuz: 'kurnaz', bas: 0, k: [-46, -38], k2: [-26, -40], kuyruk: 0, aB: { e: [-58, 44], h: [-20, 86], r: 165 }, aF: { e: [52, 44], h: [26, 86], r: -160 }, lB: { k: [-20, 66], a: [-22, 138], r: 0 }, lF: { k: [22, 66], a: [26, 138], r: 0 } };
const KORKU = { yuz: 'korku', bas: 6, k: [-24, 6], k2: [-8, 12], kuyruk: 4, aB: { e: [-48, 34], h: [18, 22], r: 40, open: 1 }, aF: { e: [58, 34], h: [48, -16], r: -10, open: 1 }, lB: { k: [-46, 50], a: [-26, 124], r: 0 }, lF: { k: [50, 48], a: [30, 124], r: 0 } };
const YUKARI = { yuz: 'sevinc', bas: -10, k: [-104, -34], k2: [-118, -34], kuyruk: 26, aB: { e: [-54, 18], h: [-80, 52], r: -150, open: 1 }, aF: { e: [62, -30], h: [72, -96], r: 14, open: 1 }, lB: { k: [-30, 74], a: [-58, 126], r: 46 }, lF: { k: [64, 20], a: [34, 84], r: 14 } };
const TEPE = { yuz: 'sevinc', bas: -2, k: [-72, 24], k2: [-60, 30], kuyruk: 6, aB: { e: [-62, -4], h: [-98, -40], r: -50, open: 1 }, aF: { e: [72, -8], h: [100, -56], r: 40, open: 1 }, lB: { k: [-48, 46], a: [-40, 108], r: 40 }, lF: { k: [56, 34], a: [22, 92], r: 12 } };
const ASAGI = { yuz: 'kurnaz', bas: 8, k: [-34, 34], k2: [-20, 40], kuyruk: -34, aB: { e: [-62, -20], h: [-104, -70], r: -30, open: 1 }, aF: { e: [70, -22], h: [104, -72], r: 34, open: 1 }, lB: { k: [-36, 60], a: [-34, 124], r: 22 }, lF: { k: [44, 54], a: [30, 118], r: 4 } };
const GERIL = { ...DUR, yuz: 'gayret', bas: -8, k: [-40, -30], k2: [-22, -30], aF: { e: [-20, -40], h: [-66, -62], r: -60, open: 0 }, aB: { e: [-20, 40], h: [46, 30], r: 70, open: 1 }, lB: { k: [-40, 70], a: [-56, 134], r: 0 }, lF: { k: [40, 56], a: [46, 132], r: -8 }, kuyruk: -8 };
const SAVUR = { ...DUR, yuz: 'gayret', bas: 10, k: [-88, -18], k2: [-70, -26], aF: { e: [70, -44], h: [128, -40], r: 74, open: 1 }, aB: { e: [-58, 10], h: [-92, 36], r: -120, open: 1 }, lB: { k: [-34, 84], a: [-86, 116], r: 30 }, lF: { k: [70, 44], a: [66, 130], r: 0 }, kuyruk: 26 };
const ASILI = { yuz: 'korku', mendil: false, bas: 0, k: [-6, 4], k2: [6, 2], kuyruk: 0, aB: { e: [-36, 50], h: [-40, 92], r: 185, open: 1 }, aF: { e: [40, 50], h: [44, 92], r: 172, open: 1 }, lB: { k: [-18, 70], a: [-22, 140], r: 34 }, lF: { k: [20, 70], a: [20, 142], r: 30 } };
const BAGLA = { ...DUR, yuz: 'kurnaz', bas: 4, aB: { e: [-70, -40], h: [-6, -108], r: 20, open: 0 }, aF: { e: [66, -50], h: [-30, -112], r: -30, open: 0 } };

// Düşerken şapkasını başında tutar
const TUTAR = { ...ASAGI, yuz: 'korku', bas: 4, aF: { e: [104, -58], h: [62, -146], r: -30, open: 0 }, aB: { e: [-62, -14], h: [-108, -52], r: -44, open: 1 }, lB: { k: [-46, 52], a: [-52, 112], r: 34 }, lF: { k: [54, 40], a: [44, 106], r: -10 } };
// Yere inince dizleri kırılır; gövde alçalır, ayaklar yerinde kalır
const COMEL = (n) => ({ ...DUR, yuz: n > 30 ? 'kirp' : 'kurnaz', zip: n, bas: n * 0.18, pon: n * 0.2, k: [-78 - n * 0.5, 30], k2: [-60 - n * 0.5, 34], kuyruk: 14, aB: { e: [-64, 6], h: [-88, 44 - n * 0.4], r: -140, open: 1 }, aF: { e: [66, 6], h: [84, 40 - n * 0.4], r: 140, open: 1 }, lB: { k: [-58, 40], a: [-30, 138 - n], r: 0 }, lF: { k: [62, 36], a: [34, 138 - n], r: 0 } });
// Ani dönüşte topuklarıyla kayar
const FREN = (s) => ({ ...DUR, yuz: 'korku', govde: -15, zip: 10, bas: 12, k: [34 + 5 * s, 34], k2: [48 + 5 * s, 30], bag: [60, 20], kuyruk: -46, aB: { e: [-58, -30], h: [-86, -74 + 7 * s], r: -30, open: 1 }, aF: { e: [70, -10], h: [104, -44 - 7 * s], r: 50, open: 1 }, lB: { k: [30, 70], a: [54, 116], r: -8 }, lF: { k: [62, 50], a: [98, 100], r: -10 } });
// Uzun bekleyince: kollarını kavuşturur, ayağıyla tempo tutar
const SABIRSIZ = (i) => { const vur = i % 4 < 2 ? 1 : 0; return { ...DUR, yuz: i > 9 ? 'kirp' : 'kurnaz', bas: i > 5 ? 7 : -3, k: [-40 - 6 * vur, -34 + (i === 7 ? 26 : 0)], k2: [-20 - 4 * vur, -36], aB: { e: [-34, 46], h: [46, 40], r: 96, open: 0 }, aF: { e: [54, 48], h: [-34, 34], r: -98, open: 0 }, lF: { k: [30, 62], a: [40, 136], r: vur ? -24 : 0 } }; };
// Seyirciye selam: şapkasını kaldırır, göz kırpar
const SELAM = (t) => { const a = Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) * (t > 0.78 ? (1 - t) / 0.22 : 1); return { ...DUR, yuz: a > 0.55 ? 'goz' : 'kurnaz', govde: 6 * a, bas: 8 * a, k: [-46 - 18 * a, -38 + 30 * a], k2: [-26 - 18 * a, -40 + 30 * a], aF: pozAra(DUR.aF, { e: [106, -60], h: [74, -152], r: -22, open: 0 }, a), sapkaKay: [5 * a, -4.5 * a, 17 * a] }; };

const kosAyak = (f) => { const ileri = cos(f), kalk = Math.max(0, -sin(f)); const a = [104 * ileri, 134 - 12 * ileri * ileri - kalk * 50]; return { k: [a[0] * 0.45 + 34 + kalk * 14, a[1] * 0.48 - kalk * 22], a, r: kalk > 0 ? 62 * (1 - ileri) / 2 - 14 * (1 + ileri) / 2 : -16 * Math.max(0, ileri) + 34 * Math.max(0, -ileri - 0.6) }; };
const kosKol = (f) => { const s = cos(f), on = (s + 1) / 2; return { e: [ara(-64, 56, on), ara(20, 48, on)], h: [ara(-92, 96, on), ara(-6, -18, on) - 12 * Math.abs(s)], r: ara(-70, 44, on), open: 0 }; };
const KOS = (f) => { const y = Math.abs(sin(f)); return { yuz: 'kurnaz', govde: 11, zip: 6 - 20 * y, bas: -4 + 4 * sin(2 * f), pon: 5 * sin(2 * f), k: [-84 + 9 * sin(2 * f + 0.6), -14 + 24 * sin(2 * f)], k2: [-68 + 9 * sin(2 * f + 0.2), -20 + 24 * sin(2 * f - 0.4)], bag: [-96 + 12 * sin(2 * f - 0.6), 20 * sin(2 * f - 1.4)], kuyruk: 40 + 13 * sin(2 * f - 0.4), aB: kosKol(f), aF: kosKol(f + Math.PI), lF: kosAyak(f), lB: kosAyak(f + Math.PI) }; };
const tekrar = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n, i));

const KARELER = {
  dur: tekrar(10, (t) => { const s = sin(t * TAU); return { ...DUR, zip: -3.6 * s, bas: 2.4 * s, k: [-46 + 5 * s, -38 + 11 * sin(t * TAU - 0.8)], k2: [-26 + 5 * s, -40 + 11 * sin(t * TAU - 1.1)], kuyruk: 4 * s, pon: s, bag: [-84 + 5 * sin(t * TAU - 1.6), -34 + 8 * sin(t * TAU - 1.9)], goz: t > 0.88 }; }),
  kos: tekrar(12, (t) => KOS(t * TAU)),
  yuksel: tekrar(3, (t) => ({ ...YUKARI, k: [-104 + 8 * t, -34 + 20 * t], k2: [-118 + 8 * t, -34 + 20 * t] })),
  tepe: [pozAra(YUKARI, TEPE, 0.35), pozAra(YUKARI, TEPE, 0.7), TEPE, pozAra(TEPE, ASAGI, 0.35), pozAra(TEPE, ASAGI, 0.7)],
  tutar: tekrar(4, (t) => { const s = sin(t * TAU); return { ...TUTAR, k: [-30 + 4 * s, 34 + 12 * s], k2: [-14 + 4 * s, 40 - 12 * s], bag: [-20 + 9 * s, 26], kuyruk: -40 + 8 * s, lB: { ...TUTAR.lB, a: [-52 + 8 * s, 112] }, lF: { ...TUTAR.lF, a: [44 + 8 * s, 106] } }; }),
  comel: [COMEL(46), COMEL(28), COMEL(12)],
  atHava: [GERIL, pozAra(GERIL, SAVUR, 0.6), SAVUR, pozAra(SAVUR, TEPE, 0.5)].map((p, i) => ({ ...p, govde: [-8, 0, 10, 4][i], k: [[-120, 40], [-104, 20], [-92, 6], [-80, 14]][i], k2: [[-108, 46], [-90, 26], [-76, 10], [-66, 20]][i], kuyruk: [6, 18, 32, 16][i], lB: { k: [-34, 60], a: [-66 - 6 * i, 104], r: 52 }, lF: { k: [62, 14], a: [30 + 5 * i, 78], r: 16 } })),
  fren: [FREN(1), FREN(-1)],
  sabirsiz: tekrar(12, (_, i) => SABIRSIZ(i)),
  selam: tekrar(12, (t) => SELAM(t)),
  dus: tekrar(4, (t) => { const s = sin(t * TAU); return { ...ASAGI, k: [-34 + 3 * s, 34 + 10 * s], k2: [-20 + 3 * s, 40 - 10 * s], kuyruk: -34 + 6 * s }; }),
  at: [GERIL, pozAra(GERIL, SAVUR, 0.6), SAVUR, pozAra(SAVUR, DUR, 0.45)],
  cik: ((a, b, c) => [a, pozAra(a, b, 0.5), b, pozAra(b, c, 0.5), c])({ ...YUKARI, k: [-160, 0], k2: [-170, 0], aB: { e: [-30, -60], h: [-34, -118], r: -6, open: 1 }, aF: { e: [40, -60], h: [44, -118], r: 6, open: 1 }, lB: { k: [-12, 80], a: [-16, 150], r: 60 }, lF: { k: [14, 80], a: [12, 150], r: 60 } }, { ...YUKARI, aB: { e: [-64, -26], h: [-104, -78], r: -30, open: 1 }, aF: { e: [76, -26], h: [110, -80], r: 30, open: 1 } }, pozAra(YUKARI, TEPE, 0.7)),
  korku: tekrar(4, (t) => ({ ...KORKU, bas: 6 + 2 * sin(t * TAU), k: [-24 + 4 * sin(t * TAU), 6], k2: [-8 - 4 * sin(t * TAU), 12] })),
  asili: tekrar(6, (t) => { const s = sin(t * TAU); return { ...ASILI, aB: { e: [-36, 50], h: [-40 + 12 * s, 92], r: 185, open: 1 }, aF: { e: [40, 50], h: [44 + 12 * s, 92], r: 172, open: 1 }, lB: { k: [-18, 70], a: [-22 + 20 * s, 140], r: 34 - 16 * s }, lF: { k: [20, 70], a: [20 - 20 * s, 142], r: 30 + 16 * s } }; }),
  asiliBagli: tekrar(6, (t) => { const s = sin(t * TAU); return { ...ASILI, mendil: true, lB: { k: [-18, 70], a: [-22 + 24 * s, 140], r: 34 - 16 * s }, lF: { k: [20, 70], a: [20 - 24 * s, 142], r: 30 + 16 * s } }; }),
  bagla: [{ ...BAGLA, mendil: false }, { ...BAGLA, bas: -4, mendil: false, aF: { e: [66, -58], h: [-22, -122], r: -30, open: 0 } }, { ...BAGLA, bas: 0 }],
  kap: [{ ...YUKARI, mendil: false, yuz: 'gayret' }, { ...TEPE, mendil: false }],
  durAcik: tekrar(4, (t) => ({ ...DUR, mendil: false, k: [-14 + 3 * sin(t * TAU), -10], k2: [4 + 3 * sin(t * TAU), -8], bas: 2 * sin(t * TAU) })),
  dusAcik: tekrar(2, (t) => ({ ...ASAGI, mendil: false, yuz: 'korku', k: [-30 + 8 * t, 34], k2: [-16 - 8 * t, 40] })),
  sevin: tekrar(4, (t) => { const s = sin(t * TAU); return { ...DUR, yuz: 'sevinc', zip: -5 * Math.abs(s), k: [-60, 20 + 14 * s], k2: [-44, 26 + 14 * s], aB: { e: [-60, -10], h: [-90, -70 + 8 * s], r: -30, open: 1 }, aF: { e: [70, -10], h: [96, -74 - 8 * s], r: 26, open: 1 } }; }),
};

// Kare: 170 x 170 birim. Ayak ortası (85, 146).
const KARE = { en: 170, boy: 170, x: 85, y: 146, k: 0.162 };
const ayak = 179;
function kareCiz(p) {
  const zip = p.zip || 0, kapali = p.goz ? { ...p, yuz: 'kirp' } : p;
  return `<g filter="url(#kagitK)"><g transform="translate(${KARE.x},${KARE.y}) scale(${KARE.k}) translate(0,${zip}) rotate(${p.govde || 0}) translate(0,${-ayak})">${M2(kapali)}</g></g>`;
}
/** Şapkanın başın üstündeki yeri, kareye göre. */
function sapkaYeri(p) {
  const d = Math.PI / 180, b = (p.bas || 0) * d, g = (p.govde || 0) * d, [hx, hy] = [4 * BAS_BOY, -124 * BAS_BOY], kay = p.sapkaKay || [0, 0, 0];
  const x1 = 6 + hx * cos(b) - hy * sin(b), y1 = -134 + hx * sin(b) + hy * cos(b) - ayak;
  const x = x1 * cos(g) - y1 * sin(g), y = x1 * sin(g) + y1 * cos(g) + (p.zip || 0);
  return { x: +(x * KARE.k + kay[0]).toFixed(2), y: +(y * KARE.k + kay[1]).toFixed(2), r: +((p.bas || 0) + (p.govde || 0) * 0.6 - 9 + kay[2]).toFixed(1) };
}
