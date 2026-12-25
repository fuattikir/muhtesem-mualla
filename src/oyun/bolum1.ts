export type Tur = 'zemin' | 'sandik' | 'yumusak' | 'kart' | 'siginak' | 'hareketli';

export interface Yer { x: number; y: number; en: number; boy: number; tur: Tur }
export interface Havuz { x: number; en: number; golge: number }
export interface Gecis { ad: string; kenar: number; hedef: number; y: number; hedefY: number; arac: 'zipla' | 'sapka' }

export interface Bolum {
  en: number;
  yerler: Yer[];
  havuzlar: Havuz[];
  makara: { x0: number; x1: number; hiz: number; bekle: number };
  bayraklar: { x: number; y: number }[];
  harfler: { harf: string; x: number; y: number }[];
  kacis: number;
  bitis: number;
  gecisler: Gecis[];
}

const y = (x: number, ust: number, en: number, tur: Tur, boy = 12): Yer => ({ x, y: ust, en, boy, tur });

export const BOLUM1: Bolum = {
  en: 9600,
  yerler: [
    // İpek astar
    y(-200, 500, 1100, 'zemin', 400), y(420, 452, 120, 'sandik', 48), y(540, 404, 130, 'sandik', 96),
    y(900, 560, 80, 'yumusak', 340), y(980, 500, 520, 'zemin', 400),
    // İlk fırlatma
    y(1500, 590, 210, 'yumusak', 310), y(1710, 500, 340, 'zemin', 400), y(2275, 500, 425, 'zemin', 400),
    // Yukarı
    y(2700, 360, 300, 'sandik', 540), y(3090, 290, 150, 'kart'), y(3330, 150, 370, 'kart'), y(3780, 270, 110, 'kart'),
    // Işık havuzları ve mola
    y(3950, 440, 2350, 'zemin', 400), y(4400, 350, 150, 'siginak'), y(4840, 350, 150, 'siginak'),
    // Sınav
    y(6525, 440, 170, 'sandik', 400), y(6790, 320, 180, 'kart'), y(7040, 320, 110, 'hareketli'), y(7560, 300, 180, 'kart'),
    y(7820, 440, 680, 'zemin', 400),
    // Kaçış
    y(8600, 440, 220, 'zemin', 400), y(8690, 392, 60, 'sandik', 48), y(8930, 440, 220, 'zemin', 400), y(9440, 440, 360, 'zemin', 400),
  ],
  havuzlar: [{ x: 4210, en: 150, golge: 0.9 }, { x: 4610, en: 170, golge: 0.55 }, { x: 5100, en: 190, golge: 0.45 }],
  makara: { x0: 7040, x1: 7190, hiz: 60, bekle: 0.6 },
  bayraklar: [{ x: 80, y: 500 }, { x: 1740, y: 500 }, { x: 3400, y: 150 }, { x: 4000, y: 440 }, { x: 5720, y: 440 }, { x: 7850, y: 440 }],
  harfler: [
    { harf: 'M', x: 605, y: 350 }, { harf: 'U', x: 1605, y: 550 }, { harf: 'A', x: 3165, y: 190 },
    { harf: 'L', x: 4695, y: 395 }, { harf: 'L', x: 7400, y: 235 }, { harf: 'A', x: 9040, y: 330 },
  ],
  kacis: 8200,
  bitis: 9510,
  gecisler: [
    { ad: 'ilk boşluk', kenar: 900, hedef: 980, y: 500, hedefY: 500, arac: 'zipla' },
    { ad: 'ağlı yarık', kenar: 1500, hedef: 1710, y: 500, hedefY: 500, arac: 'sapka' },
    { ad: 'açık yarık', kenar: 2050, hedef: 2275, y: 500, hedefY: 500, arac: 'sapka' },
    { ad: 'sandık duvarı', kenar: 2700, hedef: 2700, y: 500, hedefY: 360, arac: 'sapka' },
    { ad: 'iskambile geçiş', kenar: 3000, hedef: 3090, y: 360, hedefY: 290, arac: 'zipla' },
    { ad: 'yüksek raf', kenar: 3240, hedef: 3330, y: 290, hedefY: 150, arac: 'sapka' },
    { ad: 'iniş 1', kenar: 3700, hedef: 3780, y: 150, hedefY: 270, arac: 'zipla' },
    { ad: 'iniş 2', kenar: 3890, hedef: 3950, y: 270, hedefY: 440, arac: 'zipla' },
    { ad: 'sınav 1', kenar: 6300, hedef: 6525, y: 440, hedefY: 440, arac: 'sapka' },
    { ad: 'sınav 2', kenar: 6695, hedef: 6790, y: 440, hedefY: 320, arac: 'sapka' },
    { ad: 'sınavdan iniş', kenar: 7740, hedef: 7820, y: 300, hedefY: 440, arac: 'zipla' },
    { ad: 'kaçış 1', kenar: 8500, hedef: 8600, y: 440, hedefY: 440, arac: 'zipla' },
    { ad: 'kaçış 2', kenar: 8820, hedef: 8930, y: 440, hedefY: 440, arac: 'zipla' },
    { ad: 'son atlayış', kenar: 9150, hedef: 9440, y: 440, hedefY: 440, arac: 'sapka' },
  ],
};
