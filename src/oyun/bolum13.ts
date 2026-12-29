import { yer, type Bolum, type Gecit, type Yer } from './bolum';
import { CIKIS } from './olcu';
import { rayda, yolU } from './yay';

/**
 * Kumpanya ışığa kadar merdiven olmuştur. Her dost Mualla'yı bir kat kaldırır, kendisi orada kalır.
 * Katlar aşağıdan yukarı: vapur, tramvay, Karo Kızı, Paşa, Eldiven.
 */
export interface Ada { x: number; x2: number; y: number; no: number }
const yerler: Yer[] = [], ada = (no: number, x: number, x2: number, y: number, boy = 74): Ada => { yerler.push(yer(x, y, x2 - x, 'zemin', boy)); return { x, x2, y, no }; };
const gecit = (kim: Gecit['kim'], a: Ada, b: Ada, bekler: [number, number], yukari: [number, number], pay: number, sol = false): Gecit => ({ kim, x: a.x - (sol ? 40 : 0), x2: a.x2 + (sol ? 0 : 40), ada: a.y, yer: [bekler[0], a.y + bekler[1]], tepe: [bekler[0] + yukari[0], a.y + bekler[1] + yukari[1]], hedef: [sol ? b.x2 - 80 : b.x + 80, b.y], pay });

// 1. Vapur: rıhtım, deniz, karşıda yukarıda durak
const rihtim = ada(10, -620, 60, 300, 200), ust = rihtim.y + 62, durak = ada(8, 470, 820, 20);
// 2. Tramvay: inişli çıkışlı ray, son durakta biter
const RAY = { x: durak.x2 + 8, y: durak.y + 10, en: 600, dx: 2500, dy: -430, sure: 7, dalga: 54 }, catida = (t: number) => { const q = rayda(RAY, yolU(t, RAY.sure, CIKIS.tramRampa)); return { x: q.x + 300, y: q.y }; };
const TRAM = { ...RAY, yolcular: ([['valiz', 1.45], ['davul', 2.45], ['kitap', 4.45], ['koltuk', 5.45]] as const).map(([ad, t]) => { const q = catida(t); return { ad, x: q.x, y: q.y - 116 }; }) };
// 3. Karo Kızı: destesindeki son karta kadar basamak dizer; en son cebindekini
const kart = ada(4, TRAM.x + TRAM.dx + TRAM.en + 8, TRAM.x + TRAM.dx + TRAM.en + 330, TRAM.y + TRAM.dy + 10), KX = kart.x2, KARTLAR: [number, number][] = [[130, -30], [285, -112], [420, -196], [275, -280], [130, -364], [280, -446]].map(([x, y]) => [KX + x, kart.y + y]);
const dam = ada(3, KX + 430, KX + 770, kart.y - 520), X3 = dam.x2, UST = dam.y - 980;
// 5. Eldiven: karanlık, iki basamak, sonra açık avuç
const kulis = ada(1, X3 + 540, X3 + 880, UST - 20), m1 = ada(1, kulis.x - 660, kulis.x - 370, kulis.y - 230, 50), m2 = ada(1, kulis.x + 20, kulis.x + 310, kulis.y - 460, 50), m3 = ada(1, m1.x, m1.x2, kulis.y - 690, 50), OX = kulis.x - 165;
export const ADA13 = { rihtim, durak, kart, dam, kulis, m1, m2, m3 };
/** Katların basıldığı yerler: buraya varınca alttaki dostla vedalaşılmıştır. */
export const KAT13 = [rihtim, durak, kart, dam, kulis];

const CATI = catida(3.45);

export const BOLUM13: Bolum = {
  en: kulis.x2 + 900, sol: -420, yerler, havuzlar: [], kacis: 1e9, bitis: 1e9, dusme: 4000, gorus: 480, gecisler: [],
  cikis: {
    katlar: KAT13.map((a) => ({ x: a.x, x2: a.x2, y: a.y })), denizUst: ust, tramvay: TRAM, kartlar: KARTLAR, kiz: [KX + 150, kart.y - 60],
    gecitler: [gecit('gemi', rihtim, durak, [300, -124], [16, -84], 90), gecit('eldiven', kulis, m1, [OX, 26], [0, -70], 90, true), gecit('eldiven', m1, m2, [OX - 10, 26], [0, -70], 90), gecit('eldiven', m2, m3, [OX, 26], [0, -70], 90, true)],
    ucus: { x: X3 + 10, x2: X3 + 510, ust: UST, pasa: [X3 + 165, dam.y - 74], ada: dam.y, kalkis: dam.x, hedef: [kulis.x + 90, kulis.y] },
    tepe: { x: OX - 130, y: m3.y - 210, en: 270, isik: { x: OX, y: m3.y - 210 - 330 } }, sonAda: { x: m3.x, x2: m3.x2, y: m3.y },
  },
  bayraklar: [{ x: -330, y: 300 }, { x: durak.x + 130, y: durak.y }, { x: kart.x + 90, y: kart.y }, { x: dam.x + 110, y: dam.y }, { x: kulis.x + 140, y: kulis.y }],
  harfler: [
    { harf: 'M', x: rihtim.x2 - 190, y: rihtim.y - 122 }, { harf: 'U', x: durak.x2 - 40, y: durak.y - 118 }, { harf: 'A', x: CATI.x, y: CATI.y - 124 },
    { harf: 'L', x: KX + 452, y: kart.y - 304 }, { harf: 'L', x: X3 + 430, y: dam.y - 560 }, { harf: 'A', x: m1.x + 50, y: m1.y - 60 },
  ],
};
