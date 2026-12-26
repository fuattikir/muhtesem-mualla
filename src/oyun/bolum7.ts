import { yer, type Bolum, type Oda, type Yer } from './bolum';
import { AYNA, EN } from './olcu';

const zemin = (x: number, y: number, en: number, boy = 400) => yer(x, y, en, 'zemin', boy), sandik = (x: number, taban: number, en: number, boy: number) => yer(x, taban - boy, en, 'sandik', boy);
const YARI = 500, KAPI = AYNA.yari + EN / 2;

/** Bir odanın iki yarısı ayrı ayrı, eksene uzaklıkla yazılır: [uzak, yakın, yükseklik ya da -1 çukur]. Gerisi düz zemindir. */
type Parca = [number, number, number];
interface Tarif { sol: Parca[]; sag: Parca[]; /** Eksende boydan boya ayna: şapka geçer, beden geçmez. */ ayna?: boolean; /** Eksene bu uzaklıkta, iki yanda cam. */ cam?: number; /** Dolap ortada değil, iki uçta. */ uclarda?: boolean; /** Mualla'nın yanına perde iner. */ perde?: boolean; /** Soldan yürüyerek girilir, duvarı yoktur. */ yuruyerek?: boolean }
const Z = 440;
function oda(eksen: number, t: Tarif, cikis: { x: number; y: number }): { oda: Oda; yerler: Yer[] } {
  const yerler: Yer[] = [...(t.yuruyerek ? [] : [yer(eksen - YARI - 60, -400, 60, 'duvar', 1240)]), yer(eksen + YARI, -400, 60, 'duvar', 1240)], kat = [Z, Z];
  for (const [i, yan] of [t.sol, t.sag].entries()) {
    const k = i ? 1 : -1, koy = (uzak: number, yakin: number, f: (x: number, en: number) => Yer) => yerler.push(f(k < 0 ? eksen - uzak : eksen + yakin, uzak - yakin)); let son = YARI;
    for (const [uzak, yakin, h] of [...yan].sort((p, q) => q[0] - p[0])) {
      if (h < 0) { koy(son, uzak, (x, en) => zemin(x, Z, en)); son = yakin; }
      else if (yakin === 0) { koy(son, uzak, (x, en) => zemin(x, Z, en)); koy(uzak, 0, (x, en) => zemin(x, Z - h, en)); son = 0; kat[i] = Z - h; }
      else koy(uzak, yakin, (x, en) => sandik(x, Z, en, h));
    }
    if (son > 0) koy(son, 0, (x, en) => zemin(x, Z, en));
    if (t.cam) koy(t.cam + AYNA.cam, t.cam, (x, en) => yer(x, 40, en, 'cam', Z - 40));
  }
  if (t.ayna) yerler.push(yer(eksen - AYNA.cam / 2, -400, AYNA.cam, 'cam', Z + 400));
  if (!t.uclarda) yerler.push(yer(eksen - AYNA.yari, Math.min(...kat) - AYNA.boy, 2 * AYNA.yari, 'dolap', AYNA.boy + Math.abs(kat[0] - kat[1])));
  const uc = YARI - EN / 2, kapilar: Oda['kapilar'] = t.uclarda ? [{ x: eksen - uc, y: Z }, { x: eksen + uc, y: Z }] : [{ x: eksen - KAPI, y: kat[0] }, { x: eksen + KAPI, y: kat[1] }];
  return { oda: { x0: eksen - YARI, x1: eksen + YARI, eksen, kapilar, cikis, uclarda: !!t.uclarda, perde: !!t.perde }, yerler };
}
export const ODA_YARI = YARI;
const bas = (eksen: number) => ({ x: eksen - 450, y: Z });

const X = [500, 1700, 2900, 5900, 7100, 8300, 10250];
const ODALAR = [
  // 1 Tanışma: iki yan birbirinin aynı
  oda(X[0], { sol: [[270, 190, 40]], sag: [[270, 190, 40]] }, bas(X[1])),
  // 2 Fark: birinde sandık, ötekinde çukur
  oda(X[1], { sol: [[380, 300, 40]], sag: [[180, 90, -1]] }, bas(X[2])),
  // 3 Yükseklik: dolap yukarıda, yollar farklı
  oda(X[2], { sol: [[370, 280, -1], [170, 0, 90]], sag: [[330, 250, 40], [170, 0, 90]] }, { x: 3560, y: Z }),
  // 4 Cam: şapka geçer, beden geçmez
  oda(X[3], { sol: [], sag: [[350, 270, 40]], cam: 200, yuruyerek: true }, bas(X[4])),
  // 5 Perde: Mualla'nın yanı örtülü, yalnızca yansıması görünür
  oda(X[4], { sol: [[370, 290, 40], [200, 110, -1]], sag: [[370, 290, 40], [200, 110, -1]], perde: true }, bas(X[5])),
  // 6 Yer değiştirme: ortada ayna, dolaplar uçlarda ve yanlış yanda: soldaki ikizi, sağdaki Mualla'yı ister
  oda(X[5], { sol: [[390, 310, 40]], sag: [[384, 318, -1]], ayna: true, uclarda: true }, { x: 9000, y: Z }),
  // 7 Hepsi birden: çukur, sandık, cam ve yüksek kapı
  oda(X[6], { sol: [[400, 310, -1], [180, 0, 60]], sag: [[390, 310, 40], [180, 0, 60]], cam: 190, yuruyerek: true }, { x: 10980, y: Z }),
];

/** Kaçışta yolu boydan boya kesen cam: şapka geçer, beden geçmez. */
const camlik = (x: number, taban: number) => yer(x, taban - 400, AYNA.cam, 'cam', 400);
/** Yalnızca aynada görünen basamak. */
const gizli = (x: number, y: number, en = 116): Yer => ({ ...yer(x, y, en, 'yumusak', 12), gizli: true });
export const BOLUM7: Bolum = {
  en: 17600,
  yerler: [
    ...ODALAR.flatMap((o) => o.yerler),
    // Aynalar salonu: basamaklar yalnızca aynada görünür
    zemin(3440, Z, 480), gizli(4025, 408), zemin(4235, Z, 330), gizli(4660, 400), gizli(4872, 336), gizli(5086, 396), zemin(5250, Z, 150),
    // Mola
    zemin(8860, Z, 900),
    // İkinci salon: aynada karşılığı olmayan basamak basılınca dağılır
    zemin(10810, Z, 550), zemin(11360, 560, 420, 300), sandik(11364, 560, 70, 60), yer(11470, 420, 110, 'yumusak'), zemin(11780, Z, 260), gizli(12130, 396), yer(12340, 330, 110, 'yumusak'), gizli(12550, 400), zemin(12760, Z, 420),
    // Aynanın içi: kaçış
    zemin(13180, Z, 700), camlik(13440, Z), zemin(13990, Z, 462), sandik(14190, Z, 80, 40), gizli(14562, 404, 112), zemin(14790, Z, 445), sandik(14960, Z, 80, 40), sandik(15040, Z, 80, 80), gizli(15325, 400), gizli(15530, 350), zemin(15740, 380, 460, 460), camlik(15850, 380),
    zemin(16490, 420, 400, 420), sandik(16700, 420, 80, 40), zemin(16990, Z, 900),
  ],
  yalancilar: [{ x: 11620, y: 372, en: 110 }, { x: 12336, y: 408, en: 118 }],
  odalar: ODALAR.map((o) => o.oda), havuzlar: [], tersten: [12990, 17180],
  bayraklar: [{ ...bas(X[0]) }, { ...bas(X[1]) }, { ...bas(X[2]) }, { x: 3560, y: Z }, { ...bas(X[3]) }, { ...bas(X[4]) }, { ...bas(X[5]) }, { x: 9000, y: Z }, { x: 10980, y: Z }, { x: 11840, y: Z }, { x: 13010, y: Z }, { x: 14850, y: Z }],
  harfler: [
    { harf: 'M', x: 730, y: 320 }, { harf: 'U', x: 3985, y: 300 }, { harf: 'A', x: 5745, y: 330 },
    { harf: 'L', x: 8300, y: 362 }, { harf: 'L', x: 12292, y: 285 }, { harf: 'A', x: 16345, y: 300 },
  ],
  kacis: 13180, kacisSonu: 17050, kovala: { hiz: 188, enUzak: 170, yetis: 380, ucar: true, isinla: 300, geri: 330, nefes: 0.9 },
  bitis: 17420, dusme: 700, gorus: 440, gecisler: [],
};
