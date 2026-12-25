import { yer as y, type Bolum } from './bolum';

export const BOLUM3: Bolum = {
  en: 11700,
  yerler: [
    // Alçak çatı ve karşı bina
    y(-200, 460, 1100, 'zemin', 400), y(900, 240, 520, 'zemin', 620),
    // Boşluğun öte yanı, kule
    y(1980, 300, 660, 'zemin', 560), y(2640, 60, 120, 'zemin', 800),
    // Paşa'nın çatısı
    y(2760, 330, 640, 'zemin', 530), y(3480, 150, 170, 'direk'),
    // Simitli çatı ve yüksek duvar
    y(3700, 430, 800, 'zemin', 430), y(4500, 170, 200, 'zemin', 700),
    // Işıklar ve mola
    y(4700, 440, 1800, 'zemin', 420),
    // Sınav
    y(6820, 250, 150, 'direk'), y(7200, 300, 340, 'zemin', 560), y(8060, 240, 180, 'direk'),
    // Gökyüzü: ilk kuş sakin, sonra Eldiven gelir; her kuş bir tüneğe götürür
    y(8700, 330, 500, 'zemin', 530), y(9690, 270, 150, 'direk'), y(10310, 240, 150, 'direk'), y(10940, 330, 760, 'zemin', 530),
  ],
  kuslar: [
    { yol: [[650, 410], [720, 330], [820, 210], [960, 170], [1060, 200]] },
    { yol: [[1380, 200], [1500, 140], [1700, 165], [1900, 190], [2060, 262]] },
    { yol: [[2500, 262], [2540, 120], [2620, 20], [2720, -5], [2840, 60], [2930, 200], [2960, 288]] },
    { yol: [[4860, 400], [5000, 330], [5250, 310], [5480, 330], [5660, 398]] },
    { yol: [[6440, 400], [6560, 300], [6720, 200], [6900, 170], [7060, 200], [7270, 262]] },
    { yol: [[7760, 240], [7900, 170], [8060, 160], [8160, 205]] },
    { yol: [[8440, 180], [8540, 120], [8680, 140], [8800, 282]] },
    { yol: [[9420, 250], [9530, 180], [9670, 180], [9765, 236]] }, { yol: [[10040, 215], [10150, 140], [10290, 146], [10385, 206]] }, { yol: [[10660, 190], [10770, 120], [10920, 150], [11020, 284]] },
  ],
  pasa: [
    { bolge: [3060, 3390], ev: { x: 3300, y: 262 }, gotur: { x: 3565, y: 122 } },
    { bolge: [3860, 4460], ev: { x: 4250, y: 316 }, gotur: { x: 4250, y: 316 } },
    { bolge: [99998, 99999], ev: { x: 6080, y: 420 }, gotur: { x: 6080, y: 420 } },
  ],
  simitler: [{ x: 4040, y: 340, hedef: { x: 4600, y: 142 } }],
  havuzlar: [{ x: 4980, en: 200, golge: 0.2 }, { x: 5300, en: 200, golge: 0.2 }],
  bayraklar: [{ x: 80, y: 460 }, { x: 960, y: 240 }, { x: 2040, y: 300 }, { x: 2820, y: 330 }, { x: 3760, y: 430 }, { x: 4760, y: 440 }, { x: 5760, y: 440 }, { x: 7240, y: 300 }, { x: 8750, y: 330 }],
  harfler: [
    { harf: 'M', x: 420, y: 362 }, { harf: 'U', x: 1700, y: 189 }, { harf: 'A', x: 2700, y: 22 },
    { harf: 'L', x: 5400, y: 352 }, { harf: 'L', x: 6895, y: 194 }, { harf: 'A', x: 10220, y: 160 },
  ],
  kacis: 9700,
  kovala: { hiz: 87, enUzak: 330, yetis: 470, ucar: true, geri: 340 }, // tünekte nişan alacak kadar vakit bırakır
  bitis: 11240,
  gecisler: [
    { ad: 'karşı bina', kenar: 900, hedef: 900, y: 460, hedefY: 240, arac: 'sapka' },
    { ad: 'kule', kenar: 2640, hedef: 2640, y: 300, hedefY: 60, arac: 'sapka' },
    { ad: 'yüksek duvar', kenar: 4500, hedef: 4500, y: 430, hedefY: 170, arac: 'sapka' },
    { ad: 'yüksek tünekten iniş', kenar: 3650, hedef: 3700, y: 150, hedefY: 430, arac: 'zipla' },
    { ad: 'kuştan kuşa', kenar: 8240, hedef: 8700, y: 240, hedefY: 330, arac: 'sapka' },
    { ad: 'gökyüzü', kenar: 9200, hedef: 9690, y: 330, hedefY: 270, arac: 'sapka' },
  ],
};
