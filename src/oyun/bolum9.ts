import { yer, type Asma, type Bant, type Bolum, type Kapi, type Testere, type Yer } from './bolum';

const Z = 440;
/** Yalnız bacakların geçebildiği yerler ve öteki işler; otomatik oyuncu buradan okur. */
export interface Is { tur: 'alcak' | 'basamak' | 'cukur' | 'sandik' | 'kapi' | 'testere' | 'tahta'; x: number; x2: number; /** Bacakların tek başına geçmesi gerekir. */ bacak: boolean; asma?: number }
export const ISLER9: Is[] = [];
const yerler: Yer[] = [], testereler: Testere[] = [], asmalar: Asma[] = [], kapilar: Kapi[] = [], bantlar: Bant[] = [], tahtalar: { x: number; y: number }[] = [];
const is = (tur: Is['tur'], x: number, x2: number, bacak = false, asma?: number) => { ISLER9.push({ tur, x, x2, bacak, asma }); };

const zemin = (x: number, x2: number, y = Z) => { yerler.push(yer(x, y, x2 - x, 'zemin', 400)); };
/** Yukarıdan inen blok: altında yalnız bacakların sığacağı kadar yer kalır. */
const alcak = (x: number, x2: number, y = Z) => { yerler.push(yer(x, -400, x2 - x, 'duvar', y - 40 + 400)); is('alcak', x, x2, true); };
const sandik = (x: number, boy: number, en = 60, y = Z) => { yerler.push(yer(x, y - boy, en, 'sandik', boy)); is('sandik', x, x + en, boy > 96); };
const cukur = (x: number, x2: number) => is('cukur', x, x2, x2 - x > 150);
/** Zeminden bacakların çıkabileceği kadar yüksek basamak. */
const basamak = (x: number, x2: number, y: number, once = Z) => { zemin(x, x2, y); is('basamak', x, x + 40, once - y > 96); };
/** Üstünden atlanamayan geçit; ortasında göğüs hizasında testere. */
const gecit = (x: number, x2: number, y = Z, ek: Partial<Testere> = {}) => { yerler.push(yer(x, -400, x2 - x, 'duvar', y - 86 + 400)); const t = { x: (x + x2) / 2, y: y - 46, yari: 26, ...ek }; testereler.push(t); is('testere', t.x - 40, t.x + 40); };
const tahta = (x: number, y = Z) => { tahtalar.push({ x, y: y - 20 }); is('tahta', x - 88, x + 88); };
/** İp: üst yarı asılınca (x)'teki kapı açılır. */
const ipKapi = (ax: number, ay: number, x: number, y = Z) => { yerler.push(yer(x - 34, -400, 94, 'duvar', y - 170 + 400)); asmalar.push({ x: ax, y: ay, kapi: kapilar.length }); kapilar.push({ x, en: 26, ust: y - 172, alt: y }); is('kapi', x, x + 26, true, asmalar.length - 1); };

// 1 Yıldızlı kutu: girer, ikiye ayrılır; yürüyünce birleşir
zemin(-60, 1430);
// 2 Alçak geçit: üst yarı burada kalır, bacaklar altından geçer
alcak(860, 1010);
// 3 Yüksek basamak: hafifleyen bacaklar çıkar
basamak(1430, 2560, 282);
// 4 İpli kapı
ipKapi(1850, 132, 2010, 282);
// 5 Testere: çarpınca böler
gecit(2230, 2430, 282);
// 6 Geniş çukur
zemin(2560, 2940); cukur(2940, 3118); zemin(3118, 4760);
// 7 Arka arkaya: testere, alçak geçit, basamak
gecit(3290, 3410); alcak(3450, 3570); sandik(3700, 146, 250);
// 8 Bant: üst yarı bıçkıya gidiyor, bacaklar yetişmeli
gecit(4180, 4310, Z, { bant: 0 }); bantlar.push({ x: 4440, x2: 6830, y: 168, hiz: 178, buton: { x: 6560, y: Z } });
sandik(4560, 56); cukur(4760, 4910); zemin(4910, 5440); alcak(5040, 5200); sandik(5310, 104, 66); cukur(5440, 5590); zemin(5590, 5860, 350); is('basamak', 5590, 5630); zemin(5860, 7900); alcak(5960, 6090); sandik(6190, 60); sandik(6250, 126, 70);
// 9 Mola: 6860-7760; Karo Kızı'nın çay sandığına da basılır
sandik(7345, 84, 150); sandik(7090, 44); // yaylı kasa: kaçıştan önce burada tanışılır
// 10 Çukurun üstündeki ip
cukur(7900, 8060); zemin(8060, 8690); ipKapi(7985, 262, 8260);
// 11 Tahterevalli: üst yarı ağır, bacaklar hafif; dama uçulur
tahta(8520); yerler.push(yer(8690, 142, 850, 'zemin', 700)); is('basamak', 8690, 8720, true); alcak(8930, 9060, 142);
// 12 Damdan iniş: gezen testere, sonra yüksek sandık
zemin(9540, 11160); gecit(9760, 9980, Z, { gezer: 56, hiz: 2.3 }); sandik(10080, 130, 160);
// 13 Kaçış: her testereden sonra üst yarı geride kalır; Eldiven ona uzanmadan çağırmalı
gecit(10760, 10870); sandik(11010, 44); cukur(11160, 11280); zemin(11280, 11960);
gecit(11400, 11500, Z, { x: 11468 }); alcak(11512, 11584); // testere, hemen ardından alçak geçit
gecit(11820, 11920); basamak(11960, 12380, 344); // testere, sonra basamak
zemin(12380, 12640); gecit(12520, 12620, Z, { x: 12588 }); cukur(12640, 12778); zemin(12778, 15100); // testere, sonra çukur
sandik(12970, 44); sandik(13110, 44); sandik(13300, 74);
// Yolun sonu: yere kadar inen istif. Geri dönüş yok.
sandik(13480, 60); yerler.push(yer(14210, -400, 160, 'duvar', Z + 400));
ISLER9.sort((a, b) => a.x - b.x);

/** Kutudan dökülen yıldız pullar: her dizi bir hamlenin çizgisidir; kimini bacaklar, kimini şapka toplar. */
const PULLAR: [number, number][] = [
  [880, 420], [920, 420], [960, 420], [1000, 420], [1396, 380], [1404, 336], [1414, 292], [1432, 256], [1468, 244], // alçak geçit, yüksek basamak
  [1700, 186], [1735, 160], [1772, 138], [1808, 122], [1960, 262], [2000, 262], [2040, 262], // ipe giden şapka, kapının altı
  [2950, 352], [2975, 306], [3010, 268], [3046, 258], [3080, 276], [3106, 312], [3672, 372], [3682, 326], [3694, 282], [3716, 250], [3930, 238], [3958, 282], [3990, 330],
  [4535, 362], [4556, 316], [4590, 290], [4624, 300], [4778, 300], [4806, 268], [4842, 258], [4878, 270], [4908, 306], [5060, 422], [5100, 422], [5140, 422], [5180, 422], [5284, 372], [5294, 326], [5312, 284], [5345, 266], [5378, 284], // bandın altı
  [5468, 330], [5490, 290], [5524, 262], [5560, 276], [5980, 422], [6020, 422], [6060, 422], [6160, 376], [6180, 326], [6208, 288], [6250, 268], [6292, 282], [6440, 424], [6480, 424], [6520, 424],
  [7141, 326], [7163, 286], [7186, 247], [7213, 212], [7247, 188], [7289, 196], [7312, 238], // moladaki yaylı kasa
  [7850, 352], [7890, 316], [7930, 288], [7968, 268], [8006, 260], [8044, 284], // ikinci ip
  [8470, 330], [8490, 286], [8512, 240], [8534, 196], [8558, 152], [8588, 112], [8626, 82], [8664, 76], [8950, 124], [8990, 124], [9030, 124], [9566, 130], [9592, 172], [9612, 216], [9630, 262], // tahterevalliden dama, damdan aşağı
  [10056, 362], [10066, 314], [10080, 270], [10110, 246], [10146, 262],
  [10986, 380], [11010, 340], [11044, 324], [11078, 340], [11176, 338], [11204, 308], [11240, 312], [11266, 346], [11530, 422], [11566, 422], [11938, 350], [11950, 304], [11974, 268], // kaçış
  [12650, 330], [12676, 286], [12712, 262], [12748, 282], [12966, 330], [13000, 316], [13032, 334], [13161, 326], [13183, 286], [13206, 247], [13233, 212], [13267, 188], [13309, 196], [13330, 238], [13350, 290],
];

export const BOLUM9: Bolum = {
  en: 15100, yerler, pullar: PULLAR, havuzlar: [], ikiye: { kutu: { x: 400, y: Z }, testereler, asmalar, kapilar, bantlar, tahtalar, yaylilar: [7090, 13110], son: 13664 },
  bayraklar: [{ x: 60, y: Z }, { x: 1070, y: Z }, { x: 1520, y: 282 }, { x: 2600, y: Z }, { x: 3160, y: Z }, { x: 4040, y: Z }, { x: 6880, y: Z }, { x: 8110, y: Z }, { x: 9130, y: 142 }, { x: 10440, y: Z }, { x: 11700, y: Z }],
  harfler: [
    { harf: 'M', x: 1600, y: 168 }, { harf: 'U', x: 2490, y: 190 }, { harf: 'A', x: 3825, y: 200 },
    { harf: 'L', x: 5725, y: 240 }, { harf: 'L', x: 9300, y: 34 }, { harf: 'A', x: 12196, y: 274 },
  ],
  kacis: 10580, kovala: { hiz: 190, enUzak: 146, yetis: 380, geri: 330, isinla: 380, nefes: 1 },
  bitis: 1e9, dusme: 700, gorus: 440, gecisler: [],
};
