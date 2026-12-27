import { yer, type Bolum, type Kilic, type Tur, type Yer } from './bolum';

const yerler: Yer[] = [], blok = (tur: Tur, x: number, x2: number, y: number, y2: number) => { yerler.push(yer(x, y, x2 - x, tur, y2 - y)); }, zemin = (x: number, x2: number, y: number) => blok('zemin', x, x2, y, y + 600);
const kiliclar: Kilic[] = [];
/** Yukarıdan saplanan kılıç: vuruşta iner, iki vuruş kalır. */
const dik = (x: number, y: number, vur: number, renk: number, kal = 2) => kiliclar.push({ tur: 'dik', x, y, vur, kal, dongu: 4, hamle: 0, renk });
/** Üstüne basılan kılıç: vuruşta ileri atılır, iki vuruş sonra çekilir. */
const kos = (x: number, y: number, vur: number, renk: number) => kiliclar.push({ tur: 'kos', x, y, vur, kal: 2, dongu: 4, hamle: 170, renk });

// 1 Astar koridoru: kılıçların vuruşunu öğrenir. Yan yana duranlar sırayla kalkar, koşan durmadan geçer.
zemin(-600, 1560, 440); dik(540, 440, 0, 0); dik(780, 440, 0, 1); dik(885, 440, 1, 2); dik(1130, 440, 0, 0); dik(1235, 440, 1, 1); dik(1340, 440, 2, 2);
// 2 Sırtında taşıyan kılıçlar: ilkinin altı zemindir
zemin(1560, 1960, 540); blok('sandik', 1560, 1640, 490, 540); zemin(1960, 2160, 400); kos(1605, 428, 0, 3);
kos(2205, 392, 0, 3); kos(2602, 372, 2, 3); kos(2999, 392, 0, 3);
// 3 Sarkan yamalar: şapka nereye konarsa Eldiven orayı diker
zemin(3356, 4100, 400); blok('sandik', 3550, 3700, 372, 400); zemin(4100, 4300, 250); dik(4770, 282, 0, 0);
// 4 Terzi köşesi: mola
zemin(5080, 5900, 290); blok('kart', 5464, 5520, 230, 242); blok('kart', 5560, 5640, 206, 218); blok('kart', 5665, 5745, 122, 134);
// 5 İğne: kumaşların arasında Eldiven'in iğnesine binilir
blok('kart', 6240, 6370, 290, 302); blok('kart', 6760, 6890, 290, 302); blok('kart', 7290, 7410, 290, 302);
dik(6575, 226, 0, 1); dik(7030, 228, 0, 0); dik(7150, 230, 1, 2); dik(7570, 230, 0, 1); dik(7690, 230, 1, 0);
// 6 Sökülme: astar arkadan gelir
zemin(7850, 8720, 290); dik(8330, 290, 0, 0); dik(8435, 290, 1, 1); dik(8540, 290, 2, 2); kos(8765, 282, 0, 3); kos(9162, 262, 2, 3); zemin(9518, 9800, 290);
zemin(10200, 10700, 290); dik(10405, 290, 0, 1, 1); dik(10510, 290, 1, 2, 1);
/** Art arda inen kılıçlar: ilki vuruştan önce iner, her biri koşma hızıyla sonrakine geçer. */
const dalga = (x: number, n: number, ara: number): [number, number][] => Array.from({ length: n }, (_, i) => [x + i * ara, (i - n + 1) * DALGA]);
const DALGA = 0.46;
// 7 Kılıç sandığı
const X = 10700, UST = 122, ALT = 430, DELIK = X + 315;
zemin(X, X + 400, ALT); blok('duvar', X + 400, X + 414, UST, ALT); blok('duvar', X, DELIK - 22, UST, UST + 14); blok('cam', DELIK - 22, DELIK + 22, UST, UST + 14); blok('duvar', DELIK + 22, X + 414, UST, UST + 14);

export const BOLUM11: Bolum = {
  en: 11700, yerler, havuzlar: [], kacis: 1e9, bitis: 1e9, dusme: 680, gorus: 420, gecisler: [],
  kilic: {
    kiliclar,
    yamalar: [{ x: 3950, y: 300, en: 126, ip: [3700, 372] }, { x: 4555, y: 250, en: 126, ip: [4300, 250] }, { x: 4930, y: 290, en: 126, ip: [4618, 250] }, { x: 10050, y: 290, en: 126, ip: [9800, 290] }],
    igne: { y: 290, tepe: 74, parcalar: [[5900, 6240], [6370, 6760], [6890, 7290], [7410, 7850]] },
    sokulme: 8040, sokukX: 7740,
    sandik: {
      x: X, en: 400, ust: UST, alt: ALT, kapiAlt: 290, delik: DELIK,
      dans: [
        { n: 4, dik: [30, 76, 122, 168, 214] }, { n: 3, dik: [244, 290, 336, 374], yan: [[-1, 52, 170, true]] }, { n: 2, yan: [[1, 28, 400]] },
        // Dalga: soldan sağa, koşanın ensesinden ine ine gelir; sonra tersine
        { n: 5, dik: dalga(30, 7, 46) }, { n: 2, yan: [[-1, 28, 400]] }, { n: 5, dik: dalga(370, 7, -46), yan: [[1, 122, 170, true]] },
        { n: 2, yan: [[1, 28, 400]] }, { n: 2, dik: [30, 76, 122, 168] }, { n: 3, dik: [204, 250, 296], yan: [[-1, 190, 170, true]] },
      ],
    },
  },
  bayraklar: [{ x: 250, y: 440 }, { x: 2040, y: 400 }, { x: 3410, y: 400 }, { x: 4170, y: 250 }, { x: 5150, y: 290 }, { x: 7930, y: 290 }, { x: 9585, y: 290 }, { x: 10605, y: 290 }],
  harfler: [
    { harf: 'M', x: 832, y: 336 }, { harf: 'U', x: 2848, y: 258 }, { harf: 'A', x: 4555, y: 136 },
    { harf: 'L', x: 5705, y: 20 }, { harf: 'L', x: 6080, y: 104 }, { harf: 'A', x: X + 376, y: 200 },
  ],
};
