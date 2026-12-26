import { yer, type Bolum, type TrenOlay, type Vagon, type Yer, type Yol } from './bolum';
import { KOSU, TREN } from './olcu';

const { cati: C, taban: T, aralik: A } = TREN;
/** [tür, uzunluk, sonraki aralık] */
const DIZI: [Vagon['tur'], number, Vagon['ara']][] = [
  ['yolcu', 640, 'sahanlik'], // 0 kalkış; geri yürüyen de sığınak bulur
  ['yolcu', 430, 'sahanlik'], // 1 ilk alçak kapı
  ['yolcu', 430, 'sahanlik'], // 2 ilk bariyer
  ['yuk', 500, 'sahanlik'], // 3 kayıp eşya
  ['yolcu', 430, 'uzun'], // 4 bariyer; şapkayla geçilen uzun aralık
  ['yolcu', 460, 'bos'], // 5 ilk makas, ilk boşluk
  ['tente', 440, 'sahanlik'], // 6 zıplatan tente
  ['yolcu', 430, 'sahanlik'], // 7 iki bariyer
  ['yolcu', 430, 'sahanlik'], // 8 kapı
  ['yuk', 560, 'sahanlik'], // 9 kayıp eşya, üstünden kapı geçer
  ['yolcu', 460, 'sahanlik'], // 10 ikinci makas
  ['yolcu', 430, 'bos'], // 11 yokuş aşağı
  ['yolcu', 430, 'uzun'], // 12 yokuş aşağı, uzun aralık
  ['yolcu', 430, 'sahanlik'], // 13 bariyer
  ['salon', 1000, 'sahanlik'], // 14 mola ve tünel
  ['yolcu', 430, 'sahanlik'], // 15 Eldiven biner
  ['yolcu', 460, 'sahanlik'], // 16 ilk kanca
  ['yolcu', 430, 'sahanlik'], // 17 bariyer
  ['yolcu', 430, 'sahanlik'], // 18 Eldiven döner, kapı onu süpürür
  ['yolcu', 430, 'sahanlik'], // 19 bariyer
  ['yolcu', 460, 'bos'], // 20 iki bariyer
  ['tente', 440, 'sahanlik'], // 21 tente
  ['yolcu', 430, 'sahanlik'], // 22 bariyer
  ['yolcu', 460, 'sahanlik'], // 23 ikinci kanca
  ['yolcu', 430, 'bos'], // 24 bariyer; Eldiven son kez gelir
  ['yolcu', 430, 'bos'], // 25 iki bariyer
  ['yolcu', 430, 'bos'], // 26 bariyer
  ['bas', 620, 'yok'], // 27 vatman: ray biter
];
/** Kancası açılan vagonlar: önlerindeki sahanlık ortadan ikiye ayrılır. */
const KANCALAR = [16, 23];
let imlec = -60;
export const VAGONLAR: Vagon[] = DIZI.map(([tur, en, ara]) => { const v = { x: imlec, en, tur, ara }; imlec += en + (ara === 'uzun' ? TREN.uzun : A); return v; });
const X = (n: number, ic = 0) => VAGONLAR[n].x + ic, SON = (n: number) => X(n, VAGONLAR[n].en);

const yerler: Yer[] = [], yollar: Yol[] = [], koy = (vagon: number, ...l: Yer[]) => { for (const y of l) yerler.push({ ...y, vagon }); };
VAGONLAR.forEach((v, i) => {
  if (v.tur === 'yuk') { koy(i, yer(v.x, T, v.en, 'zemin', 20)); koy(i, ...(i === 3 ? [yer(v.x + 130, 478, 60, 'sandik', 48), yer(v.x + 190, 430, 60, 'sandik', 96), yer(v.x + 380, 478, 60, 'sandik', 48)] : [yer(v.x + 120, 478, 120, 'sandik', 48), yer(v.x + 352, 478, 60, 'sandik', 48), yer(v.x + 412, 430, 60, 'sandik', 96)])); }
  else if (v.tur === 'salon') koy(i, yer(v.x, T, v.en, 'zemin', 20), yer(v.x + 100, 300, v.en - 200, 'duvar', 56));
  else if (v.tur === 'tente') { koy(i, yer(v.x, C, 46, 'zemin', 96), yer(v.x + v.en - 46, C, 46, 'zemin', 96)); yollar.push({ x: v.x + 47, y: C + 2, x2: v.x + v.en - 47, y2: C + 2, tur: 'yay', vagon: i }); }
  else koy(i, yer(v.x, C, v.en, 'zemin', 96));
  if (v.ara === 'sahanlik') { if (KANCALAR.includes(i + 1)) { koy(i, yer(v.x + v.en, T, A / 2, 'yumusak', 12)); koy(i + 1, yer(v.x + v.en + A / 2, T, A / 2, 'yumusak', 12)); } else koy(i, yer(v.x + v.en, T, A, 'yumusak', 12)); }
});

const HIZLAR: [number, number][] = [[-1e4, 262], [X(6), 288], [X(10, 420), 335], [X(14), 215], [X(15), 260], [X(24), 290]];
const hiz = (x: number) => HIZLAR.reduce((h, [a, v]) => (x >= a ? v : h), HIZLAR[0][1]);
/** Durmadan koşanla tam `x` noktasında buluşan engel. */
const bulus = (tur: TrenOlay['tur'], x: number, uzak = 820): TrenOlay => { let bas = x - 400; for (let k = 0; k < 4; k++) bas = x - (KOSU * uzak) / (KOSU + hiz(bas)); return { tur, x: Math.round(bas), uzak }; };
/** sonra: alçak kapıyı bekleyip çıkana göre; bariyer ancak vagona basılınca belirir. Koşan Mualla n. vagondan sonraki aralığa düştüğünde üstünden geçen alçak kapı. */
const kapi = (n: number) => bulus('kapi', SON(n) + A + 48), bariyer = (n: number, ic: number) => bulus('bariyer', X(n, ic)), sonra = (n: number): TrenOlay => ({ tur: 'bariyer', x: X(n, 8), uzak: 640 }), makas = (n: number, ic: number) => bulus('makas', X(n, ic), 900);

export const BOLUM8: Bolum = {
  en: SON(27) + 40,
  yerler, yollar,
  tren: {
    vagonlar: VAGONLAR,
    olaylar: [
      kapi(1), sonra(2), bariyer(4, 150), makas(5, 400),
      bariyer(7, 130), bariyer(7, 330), kapi(8), kapi(9), makas(10, 440),
      bariyer(11, 120), bariyer(11, 320), bariyer(12, 150), sonra(13),
      bariyer(17, 215), kapi(18), sonra(19), bariyer(20, 130), bariyer(20, 340), sonra(22), bariyer(24, 215), bariyer(25, 110), bariyer(25, 310), bariyer(26, 215),
    ],
    hizlar: HIZLAR, kancalar: KANCALAR, gelisler: [X(15, 150), X(18, 190), X(24, 60)], tunel: X(14, 200), son: X(27, 190),
  },
  havuzlar: [],
  bayraklar: [{ x: 60, y: C }, { x: X(2, 40), y: C }, { x: X(5, 40), y: C }, { x: X(8, 40), y: C }, { x: X(11, 40), y: C }, { x: X(14, 60), y: T }, { x: X(15, 50), y: C }, { x: X(18, 40), y: C }, { x: X(20, 40), y: C }, { x: X(22, 40), y: C }, { x: X(24, 40), y: C }, { x: X(26, 40), y: C }],
  harfler: [
    { harf: 'M', x: X(3, 222), y: 358 }, { harf: 'U', x: X(6, 220), y: 214 }, { harf: 'A', x: X(9, 444), y: 358 },
    { harf: 'L', x: X(17, 215), y: 318 }, { harf: 'L', x: X(21, 190), y: 222 }, { harf: 'A', x: X(26, 210), y: 318 },
  ],
  kacis: 1e9, kacisSonu: 1e9, kovala: { hiz: 155, enUzak: 185, yetis: 420, geri: 330, isinla: 430, nefes: 1.2 },
  bitis: 1e9, dusme: 700, gorus: 470, gecisler: [],
};
