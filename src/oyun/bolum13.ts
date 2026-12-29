import { yer, type Bolum, type Gecit, type Yer } from './bolum';
import { CIKIS } from './olcu';
import { rayda, yolU } from './yay';

/**
 * Kumpanya ışığa kadar merdiven olmuştur. Her dost Mualla'yı bir kat kaldırır, kendisi orada kalır.
 * Katlar aşağıdan yukarı: vapur, tramvay, Karo Kızı, Paşa, Eldiven.
 */
export interface Ada { x: number; x2: number; y: number; no: number }
const yerler: Yer[] = [], ada = (no: number, x: number, x2: number, y: number, boy = 74): Ada => { yerler.push(yer(x, y, x2 - x, 'zemin', boy)); return { x, x2, y, no }; };
const gecit = (kim: Gecit['kim'], a: { x: number; x2: number; y: number; alt?: number }, hedef: [number, number], bekler: [number, number], yukari: [number, number], pay: number): Gecit => ({ kim, x: a.x, x2: a.x2 + 40, ada: a.y, alt: a.alt, yer: [bekler[0], a.y + bekler[1]], tepe: [bekler[0] + yukari[0], a.y + bekler[1] + yukari[1]], hedef, pay });

// 1. Vapur: rıhtım, deniz, karşıda yukarıda durak
const rihtim = ada(10, -620, 60, 300, 200), ust = rihtim.y + 62, durak = ada(8, 470, 820, 20);
// 2. Tramvay: inişli çıkışlı ray, son durakta biter
const RAY = { x: durak.x2 + 8, y: durak.y + 10, en: 600, dx: 2350, dy: -360, sure: 4.8, dalga: 30 }, catida = (t: number) => { const q = rayda(RAY, yolU(t, RAY.sure, CIKIS.tramRampa)); return { x: q.x + 300, y: q.y }; };
/** Kolların çatıya vardığı an ve yüksekliği. Alçak kısa, yüksek uzun zıplayış ister; başının üstünden geçen (ust) zıplamamayı: alçağın hemen ardından gelir, uzun zıplayan ona çarpar. */
const KOL_T: [number, number, true?][] = [[0.95, CIKIS.kolBoy], [1.47, CIKIS.kolUst, true], [2.3, CIKIS.kolYuksek], [3.1, CIKIS.kolBoy], [3.62, CIKIS.kolUst, true]], TRAM = { ...RAY, kollar: KOL_T.map(([t, yuk, ust]) => { const q = catida(t); return { x: q.x, y: q.y, yuk, ust }; }), yolcular: ['valiz', 'davul', 'kitap', 'koltuk'] };
// 3. Karo Kızı: koşanın önüne merdiven gibi basamak dizer; destesi bitince kollarını açar, şapkayı kendisi tutar
const kart = ada(4, TRAM.x + TRAM.dx + TRAM.en + 8, TRAM.x + TRAM.dx + TRAM.en + 330, TRAM.y + TRAM.dy + 10), KX = kart.x2, KARTLAR: [number, number][] = [0, 1, 2, 3, 4].map((i) => [KX + 172 + i * 172, kart.y - 34 - i * 80]), SK = KARTLAR[4];
const dam = ada(3, KX + 1214, KX + 1554, kart.y - 516), X3 = dam.x2, UST = dam.y - 1450;
// 5. Son koşu: söküğün hemen üstünde sola doğru, basınca çöken tahtalar. Üç hızlı atış: Eldiven yanına gelir, şapkayı tutar, yukarı fırlatır; düştüğü tek tahtadan açık avuca, avuçtan ışığa
const kulis = ada(1, X3 + 540, X3 + 880, UST - 20), KS = CIKIS.tahtaDurur, KU = CIKIS.tahtaSon, TAHTALAR = ([[122, 34, KS], [318, 84, KS], [514, 128, KU], [992, 372, KU]] as const).map(([x, y, s]): [number, number, number] => [kulis.x - x, kulis.y - y, s]);
const TA = TAHTALAR[2], TB = TAHTALAR[3], OX = TB[0] - 254, YARI = CIKIS.tahtaEn / 2;
export const ADA13 = { rihtim, durak, kart, dam, kulis };
/** Katların basıldığı yerler: buraya varınca alttaki dostla vedalaşılmıştır. */
export const KAT13 = [rihtim, durak, kart, dam, kulis];

const CATI = catida(KOL_T[2][0]);
/** Paşa'nın yolundaki dam parçaları: bir sağda, bir solda, sık sık; her biri başka bir dünyadan kopmuştur. */
const DAMLAR = [-290, -610, -930, -1250].map((y, i) => (i % 2 ? { x: X3 - 260, x2: X3 + 10 + 258, y: dam.y + y, acik: 1 as const } : { x: X3 + 10 + 242, x2: X3 + 770, y: dam.y + y, acik: -1 as const }));

export const BOLUM13: Bolum = {
  en: kulis.x2 + 900, sol: -420, yerler, havuzlar: [], kacis: 1e9, bitis: 1e9, dusme: 4000, gorus: 480, gecisler: [],
  cikis: {
    katlar: KAT13.map((a) => ({ x: a.x, x2: a.x2, y: a.y })), denizUst: ust, tramvay: TRAM, kartlar: KARTLAR, kiz: [KX + 52, kart.y - 158],
    tahtalar: TAHTALAR,
    gecitler: [gecit('gemi', rihtim, [durak.x + 80, durak.y], [300, -124], [16, -84], 90), gecit('kiz', { x: KARTLAR[3][0] - 58, x2: SK[0] + 100, y: SK[1], alt: 110 }, [dam.x + 90, dam.y], [SK[0] + 186, -128], [6, -34], 96), gecit('eldiven', { x: TA[0] - YARI - 80, x2: TAHTALAR[1][0] + YARI, y: TA[1], alt: 170 }, [TB[0], TB[1]], [TA[0] - 246, -178], [-14, -26], 84)],
    ucus: { catilar: DAMLAR, x: X3 + 10, x2: X3 + 510, ust: UST, pasa: [X3 + 165, dam.y - 74], ada: dam.y, kalkis: dam.x, hedef: [kulis.x + 90, kulis.y] },
    tepe: { x: OX - 130, y: TB[1] - 206, en: 270, isik: { x: OX, y: TB[1] - 206 - 330 } }, sonAda: { x: TB[0] - YARI - 40, x2: TB[0] + YARI + 40, y: TB[1], alt: 170 },
  },
  bayraklar: [{ x: -330, y: 300 }, { x: durak.x + 130, y: durak.y }, { x: kart.x + 90, y: kart.y }, { x: dam.x + 110, y: dam.y }, { x: kulis.x + 96, y: kulis.y }],
  harfler: [
    { harf: 'M', x: rihtim.x2 - 190, y: rihtim.y - 122 }, { harf: 'U', x: durak.x2 - 40, y: durak.y - 118 }, { harf: 'A', x: CATI.x + 6, y: CATI.y - 124 },
    { harf: 'L', x: KX + 516, y: kart.y - 280 }, { harf: 'L', x: X3 + 384, y: DAMLAR[1].y + 24 }, { harf: 'A', x: TAHTALAR[1][0], y: TAHTALAR[1][1] - 66 },
  ],
};
