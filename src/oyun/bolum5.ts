import { yer as y, type Bardak, type Bolum } from './bolum';

/** Eş bardaklar yan yana yazılır: giren, öbüründen çıkar. */
const cift = (a: Omit<Bardak, 'es'>, b: Omit<Bardak, 'es'>) => [a, b];
const CIFT = [
  // 0-1 Alışma: duvarın dibinden üstüne
  cift({ x: 640, y: 440, yon: 'sol', renk: 0 }, { x: 910, y: 210, yon: 'sag', renk: 0 }),
  // 2-3 Fincan: yalnızca şapka geçer
  cift({ x: 1290, y: 172, yon: 'sol', tur: 'fincan', renk: 1 }, { x: 1890, y: 104, yon: 'yukari', tur: 'fincan', renk: 1 }),
  // 4-5 Yüksekten düş, uçurumun üstünden fırla
  cift({ x: 2430, y: 430, yon: 'yukari', renk: 2 }, { x: 2680, y: 288, yon: 'capraz', renk: 2 }),
  // 6-7 İlk "bul karayı" masasından yukarı
  cift({ x: -900, y: 440, yon: 'sol', renk: 0 }, { x: 4450, y: 200, yon: 'sag', renk: 0 }),
  // 8-11 Askılı tepsiler: bardaktan bardağa zıplama
  cift({ x: 5300, y: 440, yon: 'sol', renk: 1 }, { x: 5560, y: 290, yon: 'yukari', renk: 1 }),
  cift({ x: 5696, y: 250, yon: 'yukari', renk: 2 }, { x: 5970, y: 250, yon: 'yukari', renk: 2 }),
  // 12-13 Eşi durmadan yer değiştiren bardak
  cift({ x: 7060, y: 440, yon: 'sol', renk: 0 }, { x: 7290, y: 170, yon: 'sag', renk: 0, gezer: { x: 6700, y: 440, dur: 1.35 } }),
  // 14-15 Havadaki fincan
  cift({ x: 7640, y: 120, yon: 'sol', tur: 'fincan', renk: 1 }, { x: 8110, y: 264, yon: 'yukari', tur: 'fincan', renk: 1 }),
  // 16-17 Fırlarken havada şapka atılır
  cift({ x: 8380, y: 300, yon: 'sol', renk: 2 }, { x: 8670, y: 288, yon: 'capraz', renk: 2 }),
  // Kaçış
  cift({ x: 9900, y: 300, yon: 'sol', renk: 0 }, { x: 10190, y: 378, yon: 'capraz', renk: 0 }),
  cift({ x: 11010, y: 430, yon: 'yukari', renk: 1, boy: 30 }, { x: 11280, y: 190, yon: 'sag', renk: 1 }),
  cift({ x: 11770, y: 480, yon: 'yukari', renk: 2, boy: 30 }, { x: 12000, y: 358, yon: 'capraz', renk: 2 }),
];
const bardaklar: Bardak[] = CIFT.flatMap(([a, b], i) => [{ ...a, es: 2 * i + 1 }, { ...b, es: 2 * i }]);
const seker = (x: number, taban: number, kat = 1) => y(x, taban - 40 * kat, 80, 'sandik', 40 * kat);

export const BOLUM5: Bolum = {
  en: 13700,
  yerler: [
    y(-200, 440, 960, 'zemin', 400), y(760, 210, 640, 'zemin', 620), seker(250, 440), seker(330, 440, 2), seker(1284, 210),
    // Şapkanın geçtiği uçurum, sonra yüksek raf
    y(1800, 140, 500, 'zemin', 700),
    // Kuyu ve fırlatan bardağın kaidesi
    y(2300, 470, 260, 'zemin', 400), y(2560, 340, 200, 'zemin', 500),
    // Birinci masa; arkasındaki duvarın üstü mola
    y(3270, 440, 1030, 'zemin', 400), y(4300, 200, 700, 'zemin', 640),
    // Askılı tepsiler
    y(5000, 440, 1060, 'zemin', 400), y(5500, 330, 120, 'kart'), y(5636, 290, 120, 'kart'), y(5910, 290, 120, 'kart'), y(6060, 170, 440, 'zemin', 660),
    // Yer değiştirenler
    y(6500, 440, 680, 'zemin', 400), y(7180, 170, 380, 'zemin', 660),
    // Uzun uçuş
    y(7980, 300, 520, 'zemin', 560), y(8560, 340, 180, 'zemin', 500), y(9230, 300, 800, 'zemin', 560),
    // Kaçış
    y(10110, 430, 150, 'zemin', 400), y(10440, 430, 680, 'zemin', 400), seker(9700, 300), seker(10630, 430), seker(10800, 430, 2), y(11160, 190, 460, 'zemin', 640),
    y(11620, 480, 300, 'zemin', 400), y(11920, 410, 150, 'zemin', 430), y(12520, 440, 1300, 'zemin', 400),
  ],
  bardaklar,
  bulKarayi: [{ x: [3720, 3880, 4040], y: 440, ara: 150, takas: 3, hiz: 0.62, cikis: 7 }, { x: [12880, 13040, 13200], y: 440, ara: 150, takas: 6, hiz: 0.44 }],
  havuzlar: [],
  bayraklar: [{ x: 80, y: 440 }, { x: 1000, y: 210 }, { x: 2080, y: 140 }, { x: 3420, y: 440 }, { x: 4620, y: 200 }, { x: 5080, y: 440 }, { x: 6560, y: 440 }, { x: 8210, y: 300 }, { x: 9340, y: 300 }, { x: 10520, y: 430 }, { x: 12640, y: 440 }],
  harfler: [
    { harf: 'M', x: 370, y: 262 }, { harf: 'U', x: 1890, y: 10 }, { harf: 'A', x: 3010, y: 100 },
    { harf: 'L', x: 7362, y: 76 }, { harf: 'L', x: 8890, y: 190 }, { harf: 'A', x: 12250, y: 190 },
  ],
  kacis: 9560, kacisSonu: 12530, kovala: { hiz: 180, enUzak: 172, yetis: 390, isinla: 260, geri: 320, nefes: 0.9 },
  bitis: 1e9, gorus: 440, gecisler: [
    { ad: 'ilk duvar', kenar: 760, hedef: 760, y: 440, hedefY: 210, arac: 'sapka' },
    { ad: 'fincan uçurumu', kenar: 1400, hedef: 1800, y: 210, hedefY: 140, arac: 'sapka' },
    { ad: 'masanın arkasındaki duvar', kenar: 4300, hedef: 4300, y: 440, hedefY: 200, arac: 'sapka' },
    { ad: 'tepsilerin ardındaki raf', kenar: 6060, hedef: 6060, y: 440, hedefY: 170, arac: 'sapka' },
    { ad: 'yüksek raf', kenar: 7180, hedef: 7180, y: 440, hedefY: 170, arac: 'sapka' },
  ],
};
