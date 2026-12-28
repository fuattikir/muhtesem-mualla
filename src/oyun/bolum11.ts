import { yer, type Bolum, type Kilic, type Tur, type Yer } from './bolum';

const yerler: Yer[] = [], blok = (tur: Tur, x: number, x2: number, y: number, y2: number) => { yerler.push(yer(x, y, x2 - x, tur, y2 - y)); }, zemin = (x: number, x2: number, y: number) => blok('zemin', x, x2, y, y + 600);
const kiliclar: Kilic[] = [];
/** Yukarıdan saplanan kılıç: vuruşta iner, iki vuruş kalır. */
const dik = (x: number, y: number, vur: number, renk: number, kal = 2) => kiliclar.push({ tur: 'dik', x, y, vur, kal, dongu: 4, hamle: 0, renk });
/** Üstüne basılan kılıç: binilince ileri atılır, iki vuruş sonra çekilir. */
const kos = (x: number, y: number, renk: number) => kiliclar.push({ tur: 'kos', x, y, vur: 0, kal: 2, dongu: 4, hamle: 160, renk });
/** Koşanın topuğuna inen kılıç. */
const kapan = (x: number, y: number, renk: number) => kiliclar.push({ tur: 'dik', x, y, vur: 0, kal: 2, dongu: 4, hamle: 0, renk, kapan: true });

// 1 Astar koridoru: kılıcın vuruşunu, sonra sarkan yamayı altı zemin olan yerde öğrenir; üstte kılıçlar topuklarına iner
zemin(-1700, -30, 440); dik(-770, 440, 0, 0); blok('sandik', -590, -430, 412, 440); zemin(-30, 560, 290); for (const i of [0, 1, 2, 3]) kapan(140 + i * 105, 290, i % 3);
// Yan yana duranlar sırayla kalkar, koşan durmadan geçer
zemin(560, 1560, 440); dik(1130, 440, 0, 0); dik(1235, 440, 1, 1); dik(1340, 440, 2, 2);
// 2 Sırtında taşıyan kılıçlar: ilkinin altı zemindir
zemin(1560, 1960, 540); blok('sandik', 1560, 1640, 490, 540); zemin(1960, 2160, 400); kos(1644, 428, 3);
kos(2205, 392, 3); kos(2602, 372, 3); kos(2999, 392, 3);
// 3 Sarkan yamalar: şapka nereye konarsa Eldiven orayı diker
zemin(3356, 4100, 400); blok('sandik', 3550, 3700, 372, 400); zemin(4100, 4300, 250); dik(4770, 282, 0, 0);
// 4 Terzi köşesi: mola
zemin(5080, 5900, 290); blok('kart', 5464, 5520, 230, 242); blok('kart', 5560, 5640, 206, 218); blok('kart', 5665, 5745, 122, 134);
// 5 İğne: kumaşların arasında Eldiven'in iğnesine binilir; yolundaki sarkık yamalara iğnenin sırtından şapka atılır
blok('kart', 6240, 6370, 290, 302);
dik(6490, 236, 0, 1); dik(7030, 228, 0, 0); dik(7150, 230, 1, 2); dik(7580, 230, 0, 1);
// 6 Sökülme: astar arkadan gelir
zemin(7850, 8720, 290); for (const i of [0, 1, 2, 3]) kapan(8270 + i * 105, 290, i % 3); kos(8765, 282, 3); kos(9162, 262, 3); zemin(9518, 9800, 290);
zemin(10200, 10700, 290); kapan(10395, 290, 1); kapan(10500, 290, 2);
/** Art arda inen kılıçlar: ilki vuruştan önce iner, her biri koşma hızıyla sonrakine geçer. */
const dalga = (x: number, n: number, ara: number): [number, number][] => Array.from({ length: n }, (_, i) => [x + i * ara, (i - n + 1) * DALGA]);
const DALGA = 0.46;
// 7 Kılıç sandığı
const X = 10700, UST = 122, ALT = 430, DELIK = X + 315;
zemin(X, X + 400, ALT); blok('duvar', X + 400, X + 414, UST, ALT); blok('duvar', X, DELIK - 22, UST, UST + 14); blok('cam', DELIK - 22, DELIK + 22, UST, UST + 14); blok('duvar', DELIK + 22, X + 414, UST, UST + 14);

/** Dökülen düğmeler: şapkanın yamaya çizeceği yolu, şapkadan çıkınca varılacak yeri, koşulacak hattı gösterir. */
const DUGMELER: [number, number, number?][] = [
  [-430, 338], [-384, 322], [-338, 310], [-292, 304], [-246, 304], [-204, 311], [-142, 262], [-142, 222], [-142, 184], [-113, 180], [-66, 206], // ilk yama
  [92, 260], [192, 260], [297, 260], [402, 260], [507, 260], [1182, 410], [1288, 410], [1400, 410], // kılıçların arası
  [2150, 330], [2186, 290], [2228, 280], [2490, 332], [2522, 288], [2562, 274], // mezuradan mezuraya
  [3735, 292], [3784, 276], [3832, 267], [3880, 267], [3928, 273], [3988, 222], [3988, 182], [3988, 144], [4017, 148], [4064, 180],
  [4340, 176], [4386, 173], [4432, 181], [4478, 196], [4630, 198], [4680, 188], [4726, 187], [4822, 204], [4880, 228], [4950, 212], [4950, 172], [4950, 136], [4980, 140], [5030, 172],
  [6560, 220], [6610, 214], [6660, 215], [6710, 223], [6760, 238], [7110, 208], [7160, 207], [7210, 212], [7260, 226], // iğnenin sırtından
  [8217, 262], [8322, 262], [8427, 262], [8532, 262], [8636, 262], [9750, 229], [9800, 217], [9850, 212], [9900, 213], [9950, 219], [10000, 232], [10076, 212], [10076, 172], [10076, 136], [10105, 140], [10154, 170], [10342, 262], [10447, 262], [10560, 262], // kaçış
  ...([[340, 28, 0], [70, 28, 1], [130, 98, 2], [368, 28, 3], [290, 98, 4], [36, 28, 5], [350, 28, 6]] as const).map(([x, y, f]): [number, number, number] => [X + x, ALT - y, f]), // sandık: her figürde boş kalacak yer
];

export const BOLUM11: Bolum = {
  en: 11700, sol: -1200, pullar: DUGMELER, yerler, havuzlar: [], kacis: 1e9, bitis: 1e9, dusme: 680, gorus: 420, gecisler: [],
  kilic: {
    kiliclar,
    yamalar: [{ x: -142, y: 340, en: 126 }, { x: 3988, y: 300, en: 126 }, { x: 4555, y: 250, en: 126 }, { x: 4950, y: 290, en: 126 }, { x: 6825, y: 290, en: 130, igne: true }, { x: 7350, y: 290, en: 120, igne: true }, { x: 10076, y: 290, en: 126 }],
    igne: { y: 290, tepe: 74, parcalar: [[5900, 6240], [6370, 6760], [6890, 7290], [7410, 7850]] },
    sokulme: 8040, sokukX: 7740,
    sandik: {
      x: X, en: 400, ust: UST, alt: ALT, kapiAlt: 290, delik: DELIK,
      dans: [
        { n: 4, dik: [30, 76, 122, 168, 214] }, { n: 3, dik: [244, 290, 336, 374], yan: [[-1, 52, 170, true]] }, { n: 2, yan: [[1, 28, 400]] },
        // Dalga: soldan sağa, koşanın ensesinden ine ine gelir; sonra tersine
        { n: 5, dik: dalga(30, 7, 46) }, { n: 2, yan: [[-1, 28, 400]] }, { n: 5, dik: dalga(370, 7, -46), yan: [[1, 122, 170, true]] },
        { n: 3, dik: [204, 250, 296], yan: [[-1, 190, 170, true]] },
      ],
    },
  },
  bayraklar: [{ x: -1090, y: 440 }, { x: 2040, y: 400 }, { x: 3410, y: 400 }, { x: 4170, y: 250 }, { x: 5150, y: 290 }, { x: 5782, y: 290 }, { x: 7930, y: 290 }, { x: 9585, y: 290 }, { x: 10605, y: 290 }],
  harfler: [
    { harf: 'M', x: 752, y: 328 }, { harf: 'U', x: 2848, y: 258 }, { harf: 'A', x: 4555, y: 136 },
    { harf: 'L', x: 5705, y: 20 }, { harf: 'L', x: 6080, y: 104 }, { harf: 'A', x: X + 376, y: 200 },
  ],
};
