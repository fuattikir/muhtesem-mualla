import { yer as y, type Bolum, type Yol } from './bolum';

const yol = (tur: Yol['tur'], x: number, y0: number, x2: number, y2: number, sark?: number): Yol => ({ tur, x, y: y0, x2, y2, sark });

export const BOLUM2: Bolum = {
  en: 10800,
  yerler: [
    // Kırkyama tepeleri
    y(-200, 440, 900, 'zemin', 400), y(1010, 440, 630, 'zemin', 400), y(1420, 215, 160, 'direk'),
    y(2080, 500, 480, 'zemin', 400), y(2600, 330, 160, 'direk'),
    // Uçurumdaki gergin mendil
    y(3330, 500, 550, 'zemin', 400), y(4270, 320, 200, 'direk'),
    // Kayıp eşya tepesi (mola)
    y(5010, 440, 900, 'zemin', 400), y(5950, 268, 160, 'direk'),
    // Sınav
    y(7390, 400, 250, 'direk'),
    // Kaçış
    y(7740, 330, 520, 'zemin', 560), y(9560, 565, 240, 'zemin', 400), y(10230, 500, 700, 'zemin', 400),
  ],
  yollar: [
    yol('kopru', 700, 440, 1010, 440, 34), yol('yay', 1240, 408, 1350, 408), yol('kayak', 1580, 215, 2080, 500),
    yol('yay', 2420, 468, 2530, 468), yol('kayak', 2760, 330, 3160, 490),
    yol('yay', 4080, 520, 4200, 520), yol('kopru', 4470, 320, 5010, 440, 60),
    yol('yay', 5760, 408, 5870, 408), yol('kayak', 6110, 268, 6510, 440), yol('kayak', 6650, 385, 7050, 535), yol('yay', 7225, 565, 7355, 565),
    yol('kayak', 8260, 330, 8760, 465), yol('kayak', 8910, 425, 9410, 565), yol('kopru', 9900, 500, 10230, 500, 30),
  ],
  havuzlar: [{ x: 4650, en: 190, golge: 0.55 }],
  bayraklar: [{ x: 80, y: 440 }, { x: 2130, y: 500 }, { x: 3440, y: 500 }, { x: 4310, y: 320 }, { x: 5090, y: 440 }, { x: 5985, y: 268 }, { x: 7800, y: 330 }],
  harfler: [
    { harf: 'M', x: 855, y: 350 }, { harf: 'U', x: 1850, y: 274 }, { harf: 'A', x: 3245, y: 372 },
    { harf: 'L', x: 4745, y: 392 }, { harf: 'L', x: 6585, y: 335 }, { harf: 'A', x: 9485, y: 446 },
  ],
  kacis: 8080,
  kovala: { hiz: 190, enUzak: 165, yetis: 470 }, // şelalede de ensesinden ayrılmaz
  bitis: 10500,
  gecisler: [
    { ad: 'ilk direk', kenar: 1420, hedef: 1420, y: 440, hedefY: 215, arac: 'sapka' },
    { ad: 'ikinci direk', kenar: 2600, hedef: 2600, y: 500, hedefY: 330, arac: 'sapka' },
    { ad: 'uçurumdaki mendil', kenar: 3880, hedef: 4080, y: 500, hedefY: 520, arac: 'sapka' },
    { ad: 'sınav direği', kenar: 5950, hedef: 5950, y: 440, hedefY: 268, arac: 'sapka' },
    { ad: 'yükseğe geçiş', kenar: 7640, hedef: 7740, y: 400, hedefY: 330, arac: 'zipla' },
    { ad: 'son köprü', kenar: 9800, hedef: 9900, y: 565, hedefY: 500, arac: 'zipla' },
  ],
};
