import { BOS, type Dunya, type Girdi } from './dunya';

type Oyna = Generator<Girdi, void, void>;
const SAG: Girdi = { ...BOS, sag: true };

/** Bölümü baştan sona oynayan otomatik oyuncu. Testlerde ve tanıtım videosunda kullanılır. */
export function* oyna(d: Dunya): Oyna {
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
