import { yer, type Bolum, type Halka } from './bolum';

/** Boşlukta asılı kürsü. */
const kursu = (x: number, y: number, en: number) => yer(x, y, en, 'zemin', 54);
/** Tutulan yeri (x, bar) olan halka; ipi yukarıdaki yıldıza gider. */
const h = (x: number, bar: number, ip = 180, ek: Partial<Halka> = {}): Halka => ({ x, y: bar - ip, ip, ...ek });

export const BOLUM6: Bolum = {
  en: 16500,
  yerler: [
    // Alışma: altı sağlam çukur
    kursu(-200, 440, 960), yer(760, 540, 300, 'zemin', 54), yer(764, 490, 70, 'sandik', 50), yer(1060, 360, 380, 'zemin', 234),
    // Ağın üstünde iki halka
    kursu(2190, 360, 380),
    // Şapka halkaya takılır
    kursu(3385, 400, 385),
    // Sallanırken atılan şapka
    kursu(4750, 400, 450),
    // Geçmiş halkalar; sonra mola
    kursu(5985, 380, 575),
    // Dolunaylardan yukarı, telden aşağı
    kursu(7395, 100, 305), kursu(9190, 400, 430),
    // Üçüncü dolunay
    kursu(10925, 400, 470),
    // Kaçış
    kursu(13215, 400, 330), kursu(15785, 400, 760),
  ],
  yollar: [{ x: 1442, y: 540, x2: 2188, y2: 540, tur: 'yay' }, { x: 3785, y: 560, x2: 4735, y2: 560, tur: 'yay' }, { x: 6570, y: 560, x2: 7385, y2: 560, tur: 'yay' }, { x: 8600, y: 560, x2: 9180, y2: 560, tur: 'yay' }, { x: 9660, y: 560, x2: 10915, y2: 560, tur: 'yay' }, { x: 11445, y: 560, x2: 13195, y2: 560, tur: 'yay' }, { x: 13580, y: 560, x2: 15770, y2: 560, tur: 'yay' }],
  halkalar: [
    h(890, 280),
    h(1560, 205), h(1945, 205),
    h(2815, 350, 200), h(3195, 330, 200),
    h(3900, 255), h(4490, 270, 190),
    h(5440, 350, 120, { kilit: { x: 5330, y: 90, ip: 200 } }), h(5715, 280, 190),
    h(7830, 5, 150, { tel: { x: 8540, y: 130 } }), h(8930, 285, 190),
    h(10270, 290, 190), h(10855, 300, 120, { kilit: { x: 10660, y: 90, ip: 190 } }),
    // Kaçış
    h(11530, 260), h(11915, 260), h(12305, 230, 160, { tel: { x: 12945, y: 110 } }),
    h(14185, 290, 190), h(14570, 280, 190), h(14960, 250, 160, { tel: { x: 15515, y: 130 } }),
  ],
  dolunaylar: [{ x: 6795, y: 255, r: 112, hiz: 2.1 }, { x: 7150, y: 70, r: 100, hiz: 2.1 }, { x: 9870, y: 280, r: 116, hiz: 2.1 }, { x: 13785, y: 275, r: 112, hiz: 2.2 }],
  perdeler: [{ x: 11725, y: 250 }, { x: 12625, y: 240 }, { x: 13592, y: 270 }, { x: 14765, y: 250 }],
  havuzlar: [{ x: 5385, en: 170, golge: 0.32, halka: 7 }, { x: 10770, en: 100, golge: 0.3, halka: 12 }],
  bayraklar: [{ x: 330, y: 440 }, { x: 1130, y: 360 }, { x: 2260, y: 360 }, { x: 3510, y: 400 }, { x: 4820, y: 400 }, { x: 6070, y: 380 }, { x: 7530, y: 100 }, { x: 9270, y: 400 }, { x: 11005, y: 400 }, { x: 13295, y: 400 }],
  harfler: [
    { harf: 'M', x: 1010, y: 240 }, { harf: 'U', x: 1752, y: 165 }, { harf: 'A', x: 4240, y: 130 },
    { harf: 'L', x: 6985, y: 90 }, { harf: 'L', x: 8190, y: 190 }, { harf: 'A', x: 10070, y: 160 },
  ],
  kacis: 11145, kacisSonu: 15845, kovala: { hiz: 62, enUzak: 270, yetis: 640, ucar: true, isinla: 410, geri: 380, nefes: 0.9 },
  bitis: 16205, dusme: 700, gorus: 460, gecisler: [],
};
