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
gecit(4180, 4310, Z, { bant: 0 }); bantlar.push({ x: 4440, x2: 6830, y: 236, hiz: 178, buton: { x: 6560, y: Z } });
sandik(4560, 56); cukur(4760, 4910); zemin(4910, 5440); alcak(5040, 5200); sandik(5310, 104, 66); cukur(5440, 5590); zemin(5590, 5860, 350); is('basamak', 5590, 5630); zemin(5860, 7900); alcak(5960, 6090); sandik(6190, 60); sandik(6250, 126, 70);
// 9 Mola: 6860-7760; Karo Kızı'nın çay sandığına da basılır
sandik(7345, 84, 150);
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

export const BOLUM9: Bolum = {
  en: 15100, yerler, havuzlar: [], ikiye: { kutu: { x: 400, y: Z }, testereler, asmalar, kapilar, bantlar, tahtalar, son: 13664 },
  bayraklar: [{ x: 60, y: Z }, { x: 1070, y: Z }, { x: 1520, y: 282 }, { x: 2600, y: Z }, { x: 3160, y: Z }, { x: 4040, y: Z }, { x: 6880, y: Z }, { x: 8110, y: Z }, { x: 9130, y: 142 }, { x: 10440, y: Z }, { x: 11700, y: Z }],
  harfler: [
    { harf: 'M', x: 1600, y: 168 }, { harf: 'U', x: 2490, y: 190 }, { harf: 'A', x: 3825, y: 200 },
    { harf: 'L', x: 5725, y: 240 }, { harf: 'L', x: 9300, y: 34 }, { harf: 'A', x: 12150, y: 232 },
  ],
  kacis: 10580, kovala: { hiz: 190, enUzak: 146, yetis: 380, geri: 330, isinla: 380, nefes: 1 },
  bitis: 1e9, dusme: 700, gorus: 440, gecisler: [],
};
