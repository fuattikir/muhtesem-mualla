import { yer, type Bolum, type Tur, type Yer } from './bolum';

const yerler: Yer[] = [], blok = (tur: Tur, x: number, x2: number, y: number, y2: number) => { yerler.push(yer(x, y, x2 - x, tur, y2 - y)); }, zemin = (x: number, x2: number, y: number, y2 = y + 600) => blok('zemin', x, x2, y, y2), duvar = (x: number, x2: number, y: number, y2: number) => blok('duvar', x, x2, y, y2);
/** Mualla geçemez, şapka geçer. */
const izgara = (x: number, x2: number, y: number, y2: number) => blok('cam', x, x2, y, y2);
const UZAK = -3000, ACIK = -1e4;

// 1 Deniz dibi: yüzmeyi öğrenir; kayaya tırmanır, yarığı aşar
zemin(-600, 630, 440); zemin(630, 880, 290); zemin(1330, 1660, 380); zemin(1660, 2330, 380);
// 2 Sintine: teknenin yarığından girilir, tek çıkış tavandaki ızgaradır; suda yükselen şapka oradan geçer
duvar(1600, 1660, UZAK, 262); duvar(1660, 1900, 180, 214); izgara(1900, 2030, 180, 214); duvar(2030, 2330, 180, 214); duvar(2260, 2330, 214, 380); blok('sandik', 2150, 2220, 324, 380);
// 3 Salon: musluk suyu yükseltir, eşyalar yüzer, balkona çıkılır
zemin(2330, 2640, 180); zemin(2640, 3290, -90); blok('kart', 3036, 3224, -151, -140); // filika
 duvar(1660, 3000, -420, -380); duvar(2960, 3000, -380, -200);
// 4 Güverte: manikalar hapşırıkla fırlatır
zemin(3700, 3850, 20); yerler.push(yer(3890, -450, 200, 'kart')); zemin(4340, 4540, -160, 60);
// 5 Ambar: kuyudan inilir; bölmelerin altından, üstünden, ağdan geçilir
duvar(4340, 4420, 60, 380); zemin(4340, 6080, 380); duvar(4680, 5900, UZAK, 60);
blok('sandik', 4800, 4870, 324, 380); blok('sandik', 5590, 5660, 324, 380);
duvar(5000, 5040, 60, 250); duvar(5480, 5520, 170, 380); duvar(5780, 5820, 60, 215); izgara(5780, 5820, 215, 335); duvar(5780, 5820, 335, 380);
// 6 Çay ocağı: kuru, sakin
zemin(6080, 6720, 60); blok('kart', 6472, 6648, -27, -15); // tezgâhın üstüne de basılır
 duvar(5900, 6760, -240, -200); duvar(6720, 6760, -200, -90);
// 7 Makine dairesi: hıçkıran musluk suyu indirip kaldırır
zemin(6720, 7860, 440); duvar(6760, 7900, -420, -380); duvar(7860, 7900, -380, -110);
// 8 Koridor: sel arkadan gelir
zemin(7860, 8760, 40); duvar(7900, 10760, -280, -240); duvar(8440, 8480, -240, -110); izgara(8440, 8480, -110, 40); // kapak seli tutarken şapka ağdan geçer
zemin(8880, 9500, 40); blok('sandik', 9070, 9140, -16, 40);
zemin(9500, 9860, 330); duvar(9655, 9705, -240, 165); // su dolu çukur: duvarın altından dalınır
zemin(9860, 10760, 40); duvar(10300, 10340, -240, -110); izgara(10300, 10340, -110, 40);
zemin(10760, 10910, -30); zemin(10910, 11060, -100); zemin(11060, 11400, -170); duvar(10720, 10760, -520, -240); duvar(10760, 11260, -520, -480);
// 9 Baca: uyuyan dev manika; hapşırığı kaptan köşküne çıkarır
duvar(11210, 11260, -1000, -480); zemin(11400, 12500, -1000, 1000); zemin(10900, 11210, -1000, -960); yerler.push(yer(11260, -1000, 140, 'kart')); duvar(10900, 10960, -1500, -1000); duvar(10900, 12500, -1500, -1460);

/** İnci dizileri gidilecek yolu gösterir: her dizi bir hamlenin çizgisidir. */
const INCILER: [number, number][] = [
  [770, 214], [770, 174], [774, 134], [806, 104], [846, 94], [886, 102], [926, 120], [966, 144], [1006, 172], [1190, 290], [1232, 304], [1276, 308], [1320, 304], [1364, 296], // kayanın üstünden pruvaya
  [1965, 338], [1965, 296], [1965, 254], [1965, 140], // ızgara: yukarı
  [2590, -152], [2640, -148], [2690, -138], [2740, -130], [2790, -126], [2840, -124], // salon balkonu
  [3340, -141], [3386, -140], [3430, -139], [3474, -137], [3516, -136], [3560, -134], [3604, -132], [3648, -130], // birinci hapşırık
  [3828, -147], [3840, -192], [3853, -236], [3865, -279], [3879, -327], [3893, -372], [3907, -415], [3923, -460], [3940, -505], // ikinci
  [4127, -471], [4171, -453], [4213, -435], [4255, -417], [4295, -399], [4340, -380], [4382, -361], [4426, -341], [4466, -322], [4508, -301], // üçüncü
  [4615, -190], [4615, -140], [4615, -90], [4615, -40], [4615, 10], [4615, 60], [4615, 110], [4615, 160], [4615, 210], // kuyu
  [4890, 236], [4930, 262], [4972, 288], [5020, 302], [5068, 298], [5110, 274], [5146, 244], [5180, 212], // bölmenin altı
  [5330, 118], [5375, 102], [5420, 96], [5465, 96], [5510, 98], [5555, 108], [5600, 128], [5640, 156], [5672, 192], [5696, 232], [5740, 264], [5800, 272], [5862, 250], [5892, 206], [5922, 162], [5952, 120], [5984, 84], // bölmenin üstü, ağın ötesi
  [6912, 78], [6946, 60], [6980, 78], [7122, 66], [7156, 48], [7190, 66], [7338, 62], [7372, 44], [7406, 62], [7720, 6], [7764, -22], [7808, -38], // makine dairesi
  [8396, -26], [8446, -46], [8496, -52], [8546, -44], [8596, -26], [8758, -34], [8786, -72], [8820, -88], [8854, -72], [8882, -34], [9043, -34], [9071, -72], [9105, -88], [9139, -72], [9167, -34], // koridor: sandık, boşluk, sandık
  [9548, 60], [9580, 110], [9612, 160], [9644, 212], [9680, 246], [9722, 248], [9754, 222], [9786, 180], [9812, 136], [9832, 92], // su dolu çukur
  [10150, -24], [10200, -48], [10250, -60], [10320, -62], [10370, -48], // ağdan geçen şapka
  [10790, -74], [10834, -88], [10942, -154], [10986, -164], [11092, -224], [11140, -224], [11188, -224], // basamaklar
  ...Array.from({ length: 11 }, (_, i): [number, number] => [11330, -420 - i * 52]), // baca
];

export const BOLUM10: Bolum = {
  en: 12400, yerler, pullar: INCILER, havuzlar: [], kacis: 1e9, bitis: 11580, dusme: 760, gorus: 440, gecisler: [],
  derin: {
    sular: [
      { x: UZAK, x2: 1600, ust: ACIK, alt: 1200 }, { x: 1600, x2: 2330, ust: 184, alt: 1200 }, { x: 1660, x2: 2960, ust: 120, alt: 184 }, { x: 2985, x2: 4690, ust: ACIK, alt: 1200 },
      { x: 4690, x2: 5900, ust: 50, alt: 1200 }, { x: 5900, x2: 6080, ust: 90, alt: 1200 }, { x: 6720, x2: 7860, ust: 300, alt: 1200 }, { x: 9500, x2: 9860, ust: 62, alt: 1200 },
    ],
    musluklar: [{ x: 2540, y: -20, su: 2, duzey: [120, -66] }, { x: 7730, y: -36, su: 6, gelgit: true }],
    gelgit: { su: 6, duzey: [300, 100], akar: 1.25, durur: 1.15 },
    manikalar: [{ x: 3262, y: -143, aci: 5, hiz: 790, sure: 0.78 }, { x: 3800, y: -36, aci: 90, hiz: 790, sure: 0.8 }, { x: 4052, y: -503, aci: -17, hiz: 790, sure: 0.76, pay: 34 }, { x: 11330, y: -212, aci: 90, hiz: 800, sure: 2.4, dev: true, bitis: -1012 }],
    yuzenler: [
      { x: 2020, en: 90, su: 2, ust: -400, alt: 166, tur: 'simit' }, { x: 2220, en: 130, su: 2, ust: -400, alt: 160, tur: 'sira' }, { x: 2450, en: 90, su: 2, ust: -400, alt: 166, tur: 'simit' },
      { x: 6800, en: 90, su: 6, ust: -400, alt: 420, tur: 'simit' }, { x: 7010, en: 74, su: 6, ust: -400, alt: 420, tur: 'fici' }, { x: 7200, en: 130, su: 6, ust: -400, alt: 420, tur: 'sira' }, { x: 7440, en: 74, su: 6, ust: -400, alt: 420, tur: 'fici' }, { x: 7662, en: 104, su: 6, ust: -400, alt: 420, tur: 'simit' },
    ],
    kaynaklar: [{ x: 770, y: 290, ust: 90, tur: 'istiridye', tasir: true }, { x: 1500, y: 380, ust: 262, tur: 'istiridye' }, { x: 1745, y: 380, ust: 214, tur: 'istiridye' }, { x: 5270, y: 380, ust: 170, tur: 'caydanlik', tasir: true }],
    balonlar: [{ x: 3490, y: -130, dx: 0, dy: 90, hiz: 1.7 }, { x: 4270, y: -330, dx: 0, dy: 80, hiz: 1.9 }, { x: 4870, y: 190, dx: 0, dy: 80, hiz: 1.5 }, { x: 5390, y: 260, dx: 0, dy: 80, hiz: 1.4 }, { x: 7130, y: 380, dx: 150, dy: 0, hiz: 0.8 }],
    kapaklar: [{ x: 8290, tut: 0.9 }, { x: 9290, tut: 1.5 }, { x: 9990, tut: 2.2 }],
    nisanlar: [[1965, 150], [5880, 285]],
    dipler: [[880, 1330, 700], [3290, 4340, 660], [8700, 8900, 330]],
    tavanlar: [[UZAK, 1600, -170], [2985, 4690, -660]],
    tipa: 8200, tipaY: 40, selX: 7990,
    iplik: [[180, 430], [560, 424], [650, 270], [900, 300], [1105, 340], [1340, 366], [1580, 330], [1800, 360], [1965, 200], [2010, 120], [2300, 60], [2620, -100], [2980, -120], [3240, -108], [3480, -160], [3790, -10], [3810, -300], [3960, -464], [4300, -400], [4560, -210], [4610, 40], [4640, 340], [5020, 330], [5260, 330], [5500, 120], [5700, 260], [5880, 270], [5990, 100], [6120, 50], [6700, 50], [6850, 120], [7300, 60], [7840, 20], [7996, 6], [8400, -40], [8760, -60], [9280, -50], [9560, 60], [9680, 220], [9820, 80], [10060, -50], [10320, -30], [10740, -80], [11000, -160], [11240, -240], [11330, -330], [11330, -960], [11420, -1050], [11700, -1040]],
  },
  bayraklar: [{ x: 60, y: 440 }, { x: 1400, y: 380 }, { x: 2100, y: 180 }, { x: 3060, y: -90 }, { x: 4610, y: 380 }, { x: 6180, y: 60 }, { x: 7940, y: 40 }, { x: 9930, y: 40 }],
  // Hepsi yolun gözüktüğü yerdedir; almak için küçük bir hamle yeter.
  harfler: [
    { harf: 'M', x: 1105, y: 250 }, { harf: 'U', x: 2512, y: -178 }, { harf: 'A', x: 3985, y: -546 },
    { harf: 'L', x: 5250, y: 176 }, { harf: 'L', x: 7300, y: -14 }, { harf: 'A', x: 11490, y: -1098 },
  ],
};
