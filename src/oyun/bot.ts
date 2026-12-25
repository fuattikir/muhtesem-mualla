import { BOS, type Dunya, type Girdi } from './dunya';

type Oyna = Generator<Girdi, void, void>;
const SAG: Girdi = { ...BOS, sag: true };

/** Otomatik oyuncunun hareketleri. */
function eller(d: Dunya) {
  function* kos(x: number): Oyna { while (d.m.x < x) yield SAG; }
  function* dur(sn: number): Oyna { for (let t = 0; t < sn; t += 1 / 120) yield BOS; }
  function* in_(g = SAG): Oyna { yield g; while (!d.m.yerde) yield g; }
  function* zipla(): Oyna { yield { ...SAG, zipla: true }; while (!d.m.yerde) yield { ...SAG, zipla: d.m.vy < 0 }; }
  function* bas(g = BOS): Oyna { yield { ...g, sapka: true }; yield g; }
  /** Durup şapkayı atar, konunca içinden çıkar. */
  function* gec(g = SAG): Oyna { yield* dur(0.12); yield* bas(); while (d.s.durum === 'ucuyor') yield BOS; yield* dur(0.1); yield* bas(g); yield* in_(g); }
  /** Zıplamanın tepesinde atar. havada: şapka yere konmadan çıkar. */
  function* yuksek(havada = false, kosarak = false, ilerle = false): Oyna {
    const yon = kosarak ? SAG : BOS;
    yield { ...yon, zipla: true }; while (d.m.vy < -40) yield { ...yon, zipla: true };
    yield* bas(yon);
    while (d.s.durum === 'ucuyor' && !(havada && d.s.vy > 120)) yield BOS;
    const inis = ilerle ? SAG : BOS;
    yield* bas(inis); yield* in_(inis);
  }
  /** Gergin mendile (x) atlar, sekince sağdaki yüksek yere konar. */
  function* sek(x: number, buyuk = false, atla = true): Oyna {
    if (atla) yield { ...SAG, zipla: true };
    while (d.m.vy > -600) { if (d.durum !== 'oyun') return; yield { ...BOS, sag: d.m.x < x, sol: d.m.x > x + 8, zipla: d.m.vy < 0 ? atla : buyuk }; }
    while (!d.m.yerde) yield { ...SAG, zipla: buyuk };
  }
  /** Şelaleden kayar, x noktasında zıplar. */
  function* kay(x: number): Oyna { while (d.m.x < x) yield SAG; yield* zipla(); }
  /** Şapkayı kuşa atar, kuş x noktasını geçince içinden çıkar. */
  function* kusla(x: number, g = SAG, dursun = true): Oyna {
    if (dursun) yield* dur(0.14); yield* bas(); for (let t = 0; d.s.durum !== 'kusta'; t += 1 / 120) { if (t > 3 || d.durum !== 'oyun') return; yield BOS; }
    while (d.s.durum === 'kusta' && d.s.x < x) yield BOS; yield* bas(g);
  }
  return { kos, dur, in_, zipla, bas, gec, yuksek, sek, kay, kusla };
}

/** Bölümleri baştan sona oynayan otomatik oyuncular. Testlerde ve tanıtım videosunda kullanılır. */
function* oyna1(d: Dunya): Oyna {
  const { kos, dur, zipla, bas, gec, yuksek } = eller(d);
  yield* kos(385); yield* zipla(); yield* kos(505); yield* zipla(); yield* kos(610); yield* zipla(); // sandıklar ve M
  yield* kos(885); if (d.m.yerde) yield* zipla();
  yield* kos(1535); yield* dur(0.3); yield* kos(1605); // ağa in, U harfini al
  yield* kos(1680); yield* zipla();
  yield* kos(2030); yield* gec();
  yield* kos(2640); yield* yuksek();
  yield* kos(2990); yield* zipla(); yield* kos(3165);
  yield* dur(0.15); yield { ...BOS, zipla: true }; while (!d.m.yerde) yield { ...BOS, zipla: true }; // A harfi
  yield* kos(3215); yield* yuksek();
  yield* kos(3690); yield* zipla(); yield* kos(3880); yield* zipla();
  yield* kos(4390); // ilk havuz: koşarak geçilir
  yield* dur(0.2); yield* bas(); while (d.e.durum !== 'yoklar') yield BOS; yield* dur(0.25); // eldiveni şapkayla kandır
  yield* kos(4850); while (d.s.durum !== 'basta') yield BOS; yield* dur(0.8);
  yield* kos(4985); yield* gec();
  yield* kos(6285); yield* gec(BOS);
  yield* kos(6640); yield* dur(0.15); yield* yuksek();
  yield* kos(6930); while (!(d.yerler.find((y) => y.tur === 'hareketli')!.x < 7045 && d.t % 6.2 < 0.5)) yield BOS;
  yield* kos(6958); yield* zipla(); while (d.yerler.find((y) => y.tur === 'hareketli')!.x < 7185) yield BOS;
  yield* kos(7280); yield* gec(BOS); // şapka uçarken L harfini alır
  yield* kos(7728); yield* zipla();
  yield* kos(8490); yield* zipla(); yield* kos(8655); yield* zipla(); yield* kos(8808); yield* zipla();
  yield* kos(9010); yield* zipla(); yield* kos(9132); yield* yuksek(true, true, true); // son atlayış: şapka havadayken çıkar
  while (d.durum !== 'bitti') yield SAG;
}

function* oyna2(d: Dunya): Oyna {
  const { kos, dur, zipla, bas, gec, sek, kay } = eller(d);
  yield* kos(800); yield* zipla(); // köprü ve M
  yield* kos(1185); yield* sek(1290, true); // gergin mendil, ilk direk
  yield* kos(1770); yield* zipla(); // kayarken U
  yield* kos(2365); yield* sek(2470);
  yield* kay(3135); // uçurumun üstünden, A
  yield* kos(3852); yield* dur(0.12); yield* bas(); while (d.s.durum === 'ucuyor' && !(d.s.x > 4090 && d.s.vy < 0)) yield BOS; yield* bas(); yield* sek(4150, true, false);
  yield* kos(4455); yield* dur(0.2); yield* bas(); while (d.e.durum !== 'yoklar') yield BOS; yield* dur(0.2); yield* kos(4700); yield* zipla(); // köprüde Eldiven'i kandır, L
  yield* kos(5700); while (d.s.durum !== 'basta') yield BOS; yield* dur(0.1);
  yield* sek(5810);
  yield* kay(6485); while (d.m.x < 7028) yield SAG; yield* sek(7290, true);
  yield* kos(7625); yield* zipla();
  yield* kay(8735); yield* kay(9385);
  yield* kos(9790); yield* zipla();
  while (d.durum !== 'bitti') yield SAG;
  void gec;
}

function* oyna3(d: Dunya): Oyna {
  const { kos, dur, in_, zipla, bas, kusla } = eller(d), pasada = function* (): Oyna { while (d.kus.pasa!.durum !== 'tutar' || d.s.durum !== 'kusta') yield BOS; };
  yield* kos(370); yield* zipla(); // M
  yield* kos(450); yield* kusla(965); yield* in_(); // ilk kuş, karşı bina
  yield* kos(1180); yield* kusla(2040); yield* in_(); // boşluk ve U
  yield* kos(2300); yield* kusla(2690, BOS); yield* in_(BOS); // kulenin tepesi, A
  yield* kos(3200); yield* pasada(); yield* dur(0.4); yield* bas(BOS); yield* in_(BOS); // Paşa şapkayı kapar
  yield* kos(3920); while (!d.kus.tasiyan) yield BOS; yield* kos(4005); yield* zipla(); // simit
  while (d.kus.pasa!.x < 4595) yield BOS; yield* pasada(); yield* bas(BOS); yield* in_(BOS);
  yield* kos(4938); yield* dur(0.12); yield* bas(); while (d.e.durum !== 'yoklar') yield BOS; yield* dur(0.15); yield* kos(5365); yield* zipla(); // ışıklar ve L
  yield* kos(6235); while (d.s.durum !== 'basta') yield BOS;
  yield* kusla(7255); yield* in_(); // L, ikinci boşluk
  yield* kos(7505); yield* kusla(8140, BOS); yield* in_(BOS);
  yield* kos(8215); yield* kusla(8790, BOS); yield* in_(BOS); // sakin prova
  yield* kos(9180); yield* kusla(9760, BOS); yield* in_(BOS); yield* dur(0.8); // gökyüzü: tünekten tüneğe
  yield* kos(9815); yield* kusla(10380, BOS); yield* in_(BOS); yield* dur(0.8); yield* kos(10440); yield* kusla(11010); yield* in_();
  while (d.durum !== 'bitti') yield SAG;
}

const BOTLAR = [oyna1, oyna1, oyna2, oyna3];
export const oyna = (d: Dunya, bolum = 1) => (BOTLAR[bolum] ?? oyna1)(d);
