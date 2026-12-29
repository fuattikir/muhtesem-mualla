import { yer, type Bolum, type Gecit, type Yer } from './bolum';
import { CIKIS } from './olcu';
import { rayda, yolU } from './yay';

/**
 * Kumpanya ışığa kadar merdiven olmuştur. Her dost Mualla'yı bir kat kaldırır, kendisi orada kalır.
 * Katlar aşağıdan yukarı: vapur, tramvay, Karo Kızı, Paşa, Eldiven.
 */
export interface Ada { x: number; x2: number; y: number; no: number }
const yerler: Yer[] = [], ada = (no: number, x: number, x2: number, y: number, boy = 74): Ada => { yerler.push(yer(x, y, x2 - x, 'zemin', boy)); return { x, x2, y, no }; };
const gecit = (kim: Gecit['kim'], a: Ada, b: Ada, bekler: [number, number], yukari: [number, number], pay: number): Gecit => ({ kim, x: a.x, x2: a.x2 + 40, ada: a.y, yer: [bekler[0], a.y + bekler[1]], tepe: [bekler[0] + yukari[0], a.y + bekler[1] + yukari[1]], hedef: [b.x + 80, b.y], pay });

// 1. Vapur: rıhtım, deniz, karşıda yukarıda durak
const rihtim = ada(10, -620, 60, 300, 200), ust = rihtim.y + 62, durak = ada(8, 470, 820, 20);
// 2. Tramvay: inişli çıkışlı ray, son durakta biter
const RAY = { x: durak.x2 + 8, y: durak.y + 10, en: 600, dx: 2350, dy: -360, sure: 5, dalga: 30 }, catida = (t: number) => { const q = rayda(RAY, yolU(t, RAY.sure, CIKIS.tramRampa)); return { x: q.x + 300, y: q.y }; };
/** Kolların çatıya vardığı an ve yüksekliği: iki, sonra üç; yüksek olan uzun zıplayış ister. */
const KOL_T: [number, number][] = [[1, CIKIS.kolBoy], [1.78, CIKIS.kolBoy], [2.74, CIKIS.kolYuksek], [3.5, CIKIS.kolBoy], [4.26, CIKIS.kolYuksek]], TRAM = { ...RAY, kollar: KOL_T.map(([t, yuk]) => { const q = catida(t); return { x: q.x, y: q.y, yuk }; }), yolcular: ['valiz', 'davul', 'kitap', 'koltuk'] };
// 3. Karo Kızı: koşanın önüne merdiven gibi basamak dizer; destesi bitince cebindekini
const kart = ada(4, TRAM.x + TRAM.dx + TRAM.en + 8, TRAM.x + TRAM.dx + TRAM.en + 330, TRAM.y + TRAM.dy + 10), KX = kart.x2, KARTLAR: [number, number][] = [0, 1, 2, 3, 4, 5].map((i) => [KX + 130 + i * 172, kart.y - 30 - i * 80]);
const dam = ada(3, KX + 1112, KX + 1452, kart.y - 512), X3 = dam.x2, UST = dam.y - 1450;
// 5. Son koşu: söküğün üstünde sola doğru, basınca çöken tahtalar; sonunda Eldiven'in açık avcu
const kulis = ada(1, X3 + 540, X3 + 880, UST - 20), TAHTALAR = [30, 78, 96, 150, 172, 226].map((y, i): [number, number] => [kulis.x - 122 - i * 196, kulis.y - y]), son = ada(1, kulis.x - 1484, kulis.x - 1236, kulis.y - 262, 50), OX = son.x + 124;
export const ADA13 = { rihtim, durak, kart, dam, kulis, son };
/** Katların basıldığı yerler: buraya varınca alttaki dostla vedalaşılmıştır. */
export const KAT13 = [rihtim, durak, kart, dam, kulis];

const CATI = catida(KOL_T[1][0]);
/** Paşa'nın yolundaki dam parçaları: bir sağda, bir solda, sık sık; her biri başka bir dünyadan kopmuştur. */
const DAMLAR = [-290, -610, -930, -1250].map((y, i) => (i % 2 ? { x: X3 - 260, x2: X3 + 10 + 258, y: dam.y + y, acik: 1 as const } : { x: X3 + 10 + 242, x2: X3 + 770, y: dam.y + y, acik: -1 as const }));

export const BOLUM13: Bolum = {
  en: kulis.x2 + 900, sol: -420, yerler, havuzlar: [], kacis: 1e9, bitis: 1e9, dusme: 4000, gorus: 480, gecisler: [],
  cikis: {
    katlar: KAT13.map((a) => ({ x: a.x, x2: a.x2, y: a.y })), denizUst: ust, tramvay: TRAM, kartlar: KARTLAR, kiz: [KX + 6, kart.y - 150],
    gecitler: [gecit('gemi', rihtim, durak, [300, -124], [16, -84], 90)], tahtalar: TAHTALAR,
    ucus: { catilar: DAMLAR, x: X3 + 10, x2: X3 + 510, ust: UST, pasa: [X3 + 165, dam.y - 74], ada: dam.y, kalkis: dam.x, hedef: [kulis.x + 90, kulis.y] },
    tepe: { x: OX - 130, y: son.y - 226, en: 270, isik: { x: OX, y: son.y - 226 - 330 } }, sonAda: { x: son.x, x2: son.x2, y: son.y },
  },
  bayraklar: [{ x: -330, y: 300 }, { x: durak.x + 130, y: durak.y }, { x: kart.x + 90, y: kart.y }, { x: dam.x + 110, y: dam.y }, { x: kulis.x + 96, y: kulis.y }],
  harfler: [
    { harf: 'M', x: rihtim.x2 - 190, y: rihtim.y - 122 }, { harf: 'U', x: durak.x2 - 40, y: durak.y - 118 }, { harf: 'A', x: CATI.x + 6, y: CATI.y - 124 },
    { harf: 'L', x: KX + 474, y: kart.y - 276 }, { harf: 'L', x: X3 + 384, y: DAMLAR[1].y + 24 }, { harf: 'A', x: TAHTALAR[2][0], y: TAHTALAR[2][1] - 64 },
  ],
};
