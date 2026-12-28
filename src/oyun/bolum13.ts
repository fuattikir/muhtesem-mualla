import { yer, type Bardak, type Bolum, type Halka, type Yer, type Yol } from './bolum';

/** Numaralar tersten: her ada, geçtiğimiz bir dünyanın söküntüden kalan parçası. Bir sonraki dünya öncekinin kenarından ölçülür. */
export interface Ada { x: number; x2: number; y: number; no: number }
const yerler: Yer[] = [], yol: [number, number][] = [], dip: [number, number][] = [[-1e9, 470]], cember: { no: number; x: number; y: number }[] = [];
const ada = (no: number, x: number, x2: number, y: number, boy = 74, alt = 165): Ada => { yerler.push(yer(x, y, x2 - x, 'zemin', boy)); yol.push([x, y], [x2, y]); dip.push([x, y + alt]); return { x, x2, y, no }; };
const h = (x: number, bar: number, ip = 190): Halka => ({ x, y: bar - ip, ip });

const dip12 = ada(12, -420, 430, 300, 200);
// 11 astar: Eldiven'in avcu yukarı atar; sökük başlar, küçük parçalardan koşulur; sonra çaprazlanan kılıçlar
const ilk = ada(11, 870, 1190, 60), p1 = ada(11, 1282, 1404, 30, 40), p2 = ada(11, 1496, 1614, -6, 40), kilicli = ada(11, 1704, 1990, -30);
// 10 deniz: can simitleri, altından fırlayan vapur
const deniz = ada(10, kilicli.x2 + 370, kilicli.x2 + 640, kilicli.y - 260), ust = deniz.y + 40;
const SIMIT: [number, number][] = [[deniz.x2 + 74, ust - 14], [deniz.x2 + 226, ust - 14]]; for (const [x, y] of SIMIT) { yerler.push(yer(x, y, 76, 'kart')); } dip.push([deniz.x2, ust + 20]); yol.push([deniz.x2 + 560, ust - 60]);
// 9 marangozhane: üç yaylı kasa
const tezgah = ada(9, deniz.x2 + 870, deniz.x2 + 1190, deniz.y - 360), Y9: [number, number][] = [0, 1, 2].map((i) => [tezgah.x2 + 65 + i * 210, tezgah.y - i * 105]);
// 8 tramvay
const durak = ada(8, tezgah.x2 + 700, tezgah.x2 + 1010, tezgah.y - 315), TRAM = { x: durak.x2 + 32, y: durak.y + 40, en: 600, dx: 1500, dy: -410, sure: 6.5, toplar: [1.2, 2.4, 3.3, 4.2] };
// 7 aynalar: ilki durur, ikincisi inip çıkar
const ayna = ada(7, TRAM.x + TRAM.dx + TRAM.en + 30, TRAM.x + TRAM.dx + TRAM.en + 330, TRAM.y + TRAM.dy - 30), ayna2 = ada(7, ayna.x2 + 360, ayna.x2 + 620, ayna.y - 260);
// 6 halkalar ve ay
const gece = ada(6, ayna2.x2 + 360, ayna2.x2 + 690, ayna2.y - 260), AY = { x: gece.x2 + 800, y: gece.y - 230, r: 104, hiz: 2.1 };
// 5 bardaklar
const kahve = ada(5, gece.x2 + 990, gece.x2 + 1400, gece.y - 285), B = (x: number, y: number, yon: Bardak['yon'], es: number, renk: number): Bardak => ({ x: kahve.x2 + x, y: kahve.y + y, yon, es, renk });
// 4 Karo Kızı'nın kartları: basamağın yerini oyuncu seçer
const kart = ada(4, kahve.x2 + 1170, kahve.x2 + 1460, kahve.y - 745), dam = ada(3, kart.x2 + 770, kart.x2 + 1080, kart.y - 560);
// 3 Paşa'nın sırtında yukarı
const X3 = dam.x2, mendil = ada(2, X3 + 530, X3 + 810, dam.y - 1280);
// 2 gergin mendiller ve bir köprü
const X2 = mendil.x2, YOL: Yol[] = [0, 1, 2].map((i): Yol => ({ x: X2 + 60 + i * 162, y: mendil.y + 30 - i * 160, x2: X2 + 170 + i * 162, y2: mendil.y + 30 - i * 160, tur: 'yay' }));
YOL.push({ x: X2 + 548, y: mendil.y - 455, x2: X2 + 860, y2: mendil.y - 455, tur: 'kopru', sark: 26 }); dip.push([X2, mendil.y + 190], [X2 + 300, mendil.y + 60], [X2 + 548, mendil.y - 270]);
// 1 ışığa giden zincir
const tepe = ada(1, X2 + 860, X2 + 1190, mendil.y - 455), T = (x: number, y: number) => ({ x: tepe.x2 + x, y: tepe.y + y }); yol.push([tepe.x2 + 160, tepe.y - 120], [tepe.x2 + 200, tepe.y - 1577]);
yol.splice(yol.findIndex(([x]) => x === mendil.x), 0, [X3 + 250, dam.y - 140], [X3 + 330, mendil.y]);

export const ADA13 = { dip12, ilk, p1, p2, kilicli, deniz, tezgah, durak, ayna, ayna2, gece, kahve, kart, dam, mendil, tepe };
for (const [a, x, y] of [[ilk, -20, -80], [deniz, -15, -90], [tezgah, 10, -92], [durak, 10, -84], [ayna, 20, -84], [gece, 130, -84], [kahve, 14, -96], [kart, -12, -92], [dam, 40, -84], [mendil, 0, -84], [tepe, -40, -84]] as const) cember.push({ no: a.no, x: a.x + x, y: a.y + y });
/** Sahnenin sönük ampulleri: toplananlar bitişte Mualla'nın adının çevresinde yanar. Adanın sağ ucundan ölçülür. */
const ampul: [number, number][] = []; const as = (a: Ada, ...l: [number, number][]) => { for (const [x, y] of l) ampul.push([a.x2 + x, a.y + y]); };
as(dip12, [290, -200], [330, -296], [385, -350]); as(ilk, [44, -122]); as(p1, [44, -124]); as(p2, [44, -120]); as(kilicli, [262, -150], [298, -245], [342, -336]); as(deniz, [38, -120], [190, -124], [738, -424], [796, -476], [850, -494]);
as(tezgah, [206, -184], [250, -216], [294, -200], [414, -288], [458, -322], [504, -304], [600, -382], [648, -424]);
{ const V = 1 / (TRAM.sure - 0.9), u = (t: number) => (t < 0.9 ? (V * t * t) / 1.8 : t < TRAM.sure - 0.9 ? V * (t - 0.45) : 1 - (V * (TRAM.sure - t) ** 2) / 1.8), koy = (t: number, x: number, y: number) => ampul.push([TRAM.x + TRAM.dx * u(t) + x, TRAM.y + TRAM.dy * u(t) - y]); koy(1, 330, 40); koy(1.5, 330, 118); koy(2.45, 330, 122); koy(2.95, 330, 40); koy(3.65, 330, 122); koy(4.1, 330, 40); koy(4.55, 330, 124); koy(5, 330, 40); koy(5.45, 330, 122); koy(5.85, 330, 40); koy(6.3, 330, 118); }
as(gece, [404, -112], [668, -172], [728, -224], [800, -336], [1002, -356]); as(kahve, [330, -344], [396, -371], [650, -652], [730, -660], [1032, -838], [1096, -868]); as(kart, [290, -230], [240, -500], [470, -380], [620, -540]);
as(dam, [240, -210], [212, -330], [255, -418], [292, -500], [262, -590], [236, -670], [290, -748], [336, -814], [402, -890], [450, -968], [456, -1062], [456, -1156]);
as(mendil, [148, -146], [176, -200], [208, -231], [300, -274], [326, -340], [356, -374], [452, -400], [488, -496], [532, -540], [640, -482], [720, -486], [800, -482]);
ampul.sort((a, b) => a[0] - b[0]);
const lamba = (a: Ada, x = 60) => ({ x: a.x + x, y: a.y });

export const BOLUM13: Bolum = {
  en: tepe.x2 + 700, sol: -400, yerler, havuzlar: [], kacis: 1e9, bitis: 1e9, dusme: 4000, gorus: 460, gecisler: [],
  bardaklar: [
    { x: ayna.x2 + 130, y: ayna.y - 60, yon: 'sol', es: 1, tur: 'fincan', renk: 0 }, { x: ayna.x2 + 305, y: ayna.y - 300, yon: 'sag', es: 0, tur: 'fincan', renk: 0 },
    { x: ayna2.x2 + 150, y: ayna2.y - 210, yon: 'sol', es: 3, tur: 'fincan', renk: 0, gezer: { x: ayna2.x2 + 150, y: ayna2.y - 62, dur: 0.75 } }, { x: ayna2.x2 + 305, y: ayna2.y - 300, yon: 'sag', es: 2, tur: 'fincan', renk: 0 },
    B(110, 65, 'yukari', 5, 1), B(290, -195, 'yukari', 4, 1), B(440, -255, 'yukari', 7, 2), B(620, -515, 'yukari', 6, 2), B(770, -575, 'yukari', 9, 0), B(930, -735, 'capraz', 8, 0),
  ],
  halkalar: [h(gece.x2 + 130, gece.y - 15), h(gece.x2 + 450, gece.y - 105)], dolunaylar: [AY], yollar: YOL,
  pullar: ampul,
  cikis: {
    omurga: yol, taban: dip.sort((a, b) => a[0] - b[0]), sokulme: ilk.x + 60,
    hizlar: [[0, 112], [deniz.x, 78], [tezgah.x, 128], [TRAM.x + 100, 225], [ayna.x, 108], [gece.x2, 165], [kart.x, 100], [dam.x2, 190], [mendil.x, 150], [tepe.x2, 76]],
    avuclar: [{ x: 500, x2: 840, y: 300, at: 726, guc: 330 }, { x: kilicli.x2 + 60, x2: kilicli.x2 + 330, y: kilicli.y, at: kilicli.x2 + 212, guc: 350, salin: 58 }],
    kapilar: [{ x: kilicli.x2 + 5, x2: kilicli.x2 + 366, y: kilicli.y - 170, acik: 1.3, kapali: 0.9 }],
    deniz: { x: deniz.x2 + 6, x2: tezgah.x - 6, ust, orta: tezgah.x - 108, tepe: tezgah.y + 30 }, yaylilar: Y9, tramvay: TRAM,
    kartlar: { x: kart.x2 + 5, x2: dam.x - 5, y: kart.y + 110, ust: dam.y - 170 },
    ucus: { x: X3 + 10, x2: X3 + 510, ust: mendil.y - 20, pasa: [X3 + 150, dam.y - 100], kafesler: [[370, -330], [130, -500], [395, -660], [170, -800], [330, -960], [90, -1010]].map(([x, y]) => [X3 + x, dam.y + y]) },
    zincir: { x: tepe.x + 20, tutanlar: [{ ...T(130, -150), kim: 'testere' }, { ...T(250, -320), kim: 'tokmak', sal: [66, 0, 2.6] }, { ...T(130, -490), kim: 'kiz' }, { ...T(262, -650), kim: 'tramvay', sal: [58, 0, 3.4] }, { ...T(116, -868), kim: 'vapur', sal: [0, 60, 2.3] }, { ...T(262, -1232), kim: 'bardak' }, { ...T(150, -1397), kim: 'pasa', sal: [62, 20, 3] }], avuc: { ...T(96, -1557), en: 240 }, isik: T(280, -1887) },
    cemberler: cember,
  },
  bayraklar: [{ x: 40, y: 300 }, lamba(ilk), lamba(kilicli), lamba(deniz), lamba(tezgah), lamba(durak), lamba(ayna), lamba(ayna2), lamba(gece), lamba(kahve), lamba(kart), lamba(dam), lamba(mendil), lamba(tepe)],
  harfler: [
    { harf: 'M', x: 765, y: -28 }, { harf: 'U', x: tezgah.x - 100, y: tezgah.y - 140 }, { harf: 'A', x: TRAM.x + 1390, y: TRAM.y - 460 },
    { harf: 'L', x: gece.x2 + 932, y: gece.y - 424 }, { harf: 'L', x: kart.x2 + 150, y: kart.y - 400 }, { harf: 'A', x: X3 + 452, y: dam.y - 815 },
  ],
};
