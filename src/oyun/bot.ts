import { ADA13 } from './bolum13';
import { ISLER9 } from './bolum9';
import { sarkacYeri } from './isik';
import { uzanis } from './kilic';
import { DUS_CARPAN, G, ISIK, KILIC, KOSU, SAPKA, TREN } from './olcu';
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
  /** Paşa'nın sırtında: önündeki engelin boşluğuna göre basılı tutar ya da bırakır. */
  function* uc(gecikme = 0): Oyna {
    const sira: boolean[] = [];
    while (d.ucus.aktif) {
      const S = d.ucus.aktif, m = d.m, on = S.engeller.filter((e) => e.x + e.en > m.x - 30), x = on[0]?.x, k = on.filter((e) => e.x === x), b = k.find((e) => e.tur === 'baca'), f = k.find((e) => e.tur === 'kafes');
      const y = x === undefined ? 190 : b && f ? (b.y + f.y) / 2 + 16 : b ? b.y - 74 : f!.y + 108; sira.push(m.y + m.vy * 0.17 > y); yield { ...BOS, zipla: sira.length > gecikme ? sira[sira.length - 1 - gecikme] : false };
    }
    yield* in_();
  }
  return { kos, dur, in_, zipla, bas, gec, yuksek, sek, kay, kusla, uc };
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
  const { kos, dur, in_, zipla, bas, kusla, uc } = eller(d), pasada = function* (): Oyna { while (d.kus.pasa!.durum !== 'tutar' || d.s.durum !== 'kusta') yield BOS; };
  yield* kos(370); yield* zipla(); // M
  yield* kos(450); yield* kusla(965); yield* in_(); // ilk kuş, karşı bina
  yield* kos(1180); yield* kusla(2040); yield* in_(); // boşluk ve U
  yield* kos(2300); yield* kusla(2690, BOS); yield* in_(BOS); // kulenin tepesi, A
  yield* kos(3200); yield* pasada(); yield* dur(0.4); yield* bas(BOS); yield* in_(BOS); // Paşa şapkayı kapar
  yield* kos(3920); while (!d.kus.tasiyan) yield BOS; yield* kos(4005); yield* zipla(); // simit
  while (d.kus.pasa!.x < 4595) yield BOS; yield* pasada(); yield* bas(BOS); yield* in_(BOS);
  yield* kos(4938); yield* dur(0.12); yield* bas(); while (d.e.durum !== 'yoklar') yield BOS; yield* dur(0.15); yield* kos(5365); yield* zipla(); // ışıklar ve L
  yield* kos(6000); while (d.s.durum !== 'basta') yield BOS; yield* kos(6240); yield* pasada(); yield* bas(BOS); yield* uc(); // mola, ilk uçuş ve L
  yield* kos(8930); yield* pasada(); yield* bas(BOS); yield* uc(); // Eldiven'li uçuş ve A
  while (d.durum !== 'bitti') yield SAG;
}

/** Kuleye tırmanan oyuncunun becerisi. tepki: karar verme gecikmesi (sn), sapma: zıplama yerindeki hata, erken: zıplamayı erken bırakma olasılığı. */
export interface Beceri { tepki: [number, number]; sapma: number; erken: number; harfler: boolean }
const USTA: Beceri = { tepki: [0.03, 0.03], sapma: 0, erken: 0, harfler: true };

/** Kuleyi kendi kararlarıyla tırmanır: basamağa göre yaklaşır, zıplar, kapalı karta şapka atar; düşerse yeniden dener. */
export function* tirman(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const K = d.kule!, m = d.m, dur = function* (sn: number): Oyna { for (let t = 0; t < sn && d.durum === 'oyun'; t += 1 / 120) yield BOS; }, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]);
  const orta = (q: { x: number; en: number }) => q.x + q.en / 2, basamaklar = [...d.b.kule!.kartlar.map((k) => ({ x: orta(k), y: k.y, k })), ...d.b.yerler.filter((y) => y.tur === 'kat').map((y) => ({ x: y.en > 400 ? -1 : orta(y), y: y.y, k: undefined }))].sort((p, q) => q.y - p.y || (d.b.kule!.kartlar.indexOf(p.k!) - d.b.kule!.kartlar.indexOf(q.k!)));
  let atildi = -1;
  while (d.durum !== 'bitti') {
    if (d.durum !== 'oyun') { yield BOS; continue; }
    if (K.dusuyor) { yield* dus(d, b, r); continue; }
    if (!m.yerde || K.kilitli) { yield BOS; continue; }
    // Bulunduğu basamağın sırası; aynı yükseklikte yan yana kartlar varsa bastığı.
    const su = basamaklar.findIndex((q) => Math.abs(q.y - m.y) < 3 && (q.x < 0 || Math.abs(q.x - m.x) < 82)), h = basamaklar[su + 1]; if (!h) { yield BOS; continue; }
    if (b.harfler) { const g = harfAt(su); if (g) { yield { ...BOS, sag: g > 0, sol: g < 0 }; yield { ...BOS, sapka: true }; continue; } }
    const hx = h.x < 0 ? m.x : h.x, q = K.kartlar.find((w) => w.k === h.k), yon = Math.sign(hx - m.x) || 1;
    if (q && (q.hal === 'duser' || q.hal === 'gelir' || q.hal === 'sakli' || q.hal === 'doner')) { yield BOS; continue; }
    if (q?.hal === 'kapali') {
      if (d.s.durum !== 'basta') { yield BOS; continue; }
      const u = Math.abs(hx - m.x); if (u > 215 || u < 62) { const git = u > 215 ? yon : -yon; yield { ...BOS, sag: git > 0, sol: git < 0 }; continue; }
      yield* dur(tepki()); if (!m.yerde && d.s.durum !== 'basta') continue;
      yield { ...BOS, sag: hx > m.x, sol: hx < m.x }; yield { ...BOS, sapka: true }; for (let t = 0; t < 1.4 && (d.s.durum as string) === 'ucuyor'; t += 1 / 120) yield BOS;
      if ((d.s.durum as string) === 'yerde' && Math.abs(d.s.y - h.y) < 4) { yield* dur(tepki()); yield { ...BOS, sapka: true }; yield BOS; while (!m.yerde && d.durum === 'oyun') yield BOS; }
      continue;
    }
    // Zıpla: hedefe yeterince yaklaşınca, havada ortasına doğru.
    const esik = 138 + (r() - 0.5) * 2 * b.sapma; if (atildi !== su) { atildi = su; yield* dur(tepki()); }
    let bekle = 0; while (Math.abs(hx - m.x) > esik && m.yerde && d.durum === 'oyun' && bekle < 3) { bekle += 1 / 120; yield { ...BOS, sag: hx > m.x, sol: hx < m.x }; }
    if (!m.yerde) continue;
    const birak = r() < b.erken ? 0.14 + r() * 0.1 : 9; let t = 0;
    do { t += 1 / 120; yield { zipla: t < birak && m.vy <= 0, sapka: false, sag: hx - m.x > 9, sol: hx - m.x < -9 }; } while (!m.yerde && d.durum === 'oyun' && !K.dusuyor);
  }
  /** Yol üstünde şapkayla alınan harfler: hangi basamakta, ne yöne atılacağı. */
  function harfAt(i: number) {
    const q = basamaklar[i]; if (!q?.k || d.s.durum !== 'basta') return 0;
    for (const [n, h] of d.b.harfler.entries()) if (!d.harfler[n] && n > 0 && n < 4 && h.y < q.y - 30 && h.y > q.y - 110 && Math.abs(h.x - m.x) > 60 && Math.abs(h.x - m.x) < 285 && Math.abs(h.x - 430) > 330) return Math.sign(h.x - m.x);
    return 0;
  }
}
/** Düşüşte işaretlerin yolunu izler. */
function* dus(d: Dunya, b: Beceri, r: () => number): Oyna {
  let hedef = d.m.x, bekle = 0;
  while (d.kule!.dusuyor) { if ((bekle -= 1 / 120) <= 0) { bekle = b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]); const y = d.m.y + d.m.vy * 0.22, n = [...d.b.kule!.pullar, ...d.b.harfler.slice(5).map((h) => [h.x, h.y] as [number, number])].filter((p) => p[1] > y).sort((p, q) => p[1] - q[1])[0]; hedef = n ? n[0] : 430; } yield { ...BOS, sag: hedef - d.m.x > 14, sol: hedef - d.m.x < -14 }; }
}
const oyna4 = (d: Dunya) => tirman(d);

/** 5. bölüm: her lambadan sonrası bir adım; yakalanan ya da düşen, lambadan yeniden dener. */
export function* bardakla(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, B = d.bardak, sasma = (k = 1) => (r() - 0.5) * 2 * b.sapma * k, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]);
  const oyunda = () => d.durum === 'oyun';
  function* kos(x: number): Oyna { while (oyunda() && m.x < x) yield SAG; }
  function* dur(sn: number): Oyna { for (let t = 0; t < sn && oyunda(); t += 1 / 120) yield BOS; }
  function* git(x: number): Oyna { while (oyunda() && Math.abs(m.x - x) > 7) yield { ...BOS, sag: m.x < x, sol: m.x > x }; }
  function* zipla(): Oyna { yield { ...SAG, zipla: true }; while (oyunda() && !m.yerde) yield { ...SAG, zipla: m.vy < 0 }; }
  function* bas(): Oyna { yield { ...BOS, sapka: true }; yield BOS; }
  /** Karşıya koş, bardağa gir (üstüne çıkmışsa geri in); çıkınca yere değene kadar sağa bas. */
  function* gir(): Oyna { let takildi = 0; while (oyunda() && !B.icinde) { takildi = m.yerde && Math.abs(m.vx) < 5 ? takildi + 1 : 0; if (takildi <= 10) { yield SAG; continue; } if (B.liste.some((q) => q.b.yon === 'sol' && m.x > q.x && m.x < q.x + 150)) yield* git(m.x - 190); else yield* zipla(); takildi = 0; } while (oyunda() && B.icinde) yield SAG; while (oyunda() && !m.yerde) yield SAG; }
  /** Önündeki şekerin üstünden atlar; geç kaldıysa dibinden zıplar. */
  function* engel(x: number): Oyna { yield* kos(Math.min(x - 16, x - 44 + sasma())); while (oyunda() && !m.yerde) yield SAG; if (m.x < x + 60) yield* zipla(); }
  function* giris(): Oyna { while (oyunda() && !B.icinde) yield SAG; while (oyunda() && B.icinde) yield BOS; }
  /** Havadayken x'e doğru süzülür. */
  function* suz(x: number): Oyna { const h = x + sasma(); while (oyunda() && !m.yerde && !B.icinde) yield { ...BOS, sag: h - m.x > 8, sol: h - m.x < -8 }; }
  /** Aşağıdaki dik bardağa nişan alarak düş. */
  function* dal(x: number): Oyna { const hedef = x + sasma(1.7); let t = 0; while (oyunda() && !B.icinde && t < 6) { t += 1 / 120; const u = hedef - m.x; if (m.yerde && Math.abs(m.x - x) < 90 && Math.abs(u) < 60) { yield* dur(tepki()); yield { ...BOS, zipla: true }; while (oyunda() && !m.yerde && !B.icinde) yield { zipla: m.vy < 0, sapka: false, sag: x - m.x > 6, sol: x - m.x < -6 }; continue; } yield { ...BOS, sag: u > 8, sol: u < -8 }; } while (oyunda() && B.icinde) yield SAG; while (oyunda() && !m.yerde) yield SAG; }
  function* fincanla(x: number): Oyna { for (let n = 0; n < 6 && oyunda(); n++) { yield* git(x + sasma(1.2)); yield* dur(tepki() + 0.05); yield { ...SAG }; yield* bas(); for (let t = 0; t < 2.4 && oyunda() && d.s.durum === 'ucuyor'; t += 1 / 120) yield BOS; if (oyunda() && Math.abs(d.s.x - m.x) > 330 && d.s.durum === 'yerde') { yield* dur(tepki()); yield* bas(); while (oyunda() && !m.yerde) yield BOS; return; } while (oyunda() && d.s.durum !== 'basta') yield BOS; } }
  /** Bul karayı: dikkatli oyuncu yıldızı gözüyle izler, acemi arada şaşırır. */
  function* bul(i: number): Oyna { const q = B.oyunlar[i]; yield* kos(q.o.x[1] - 300); while (oyunda() && q.hal !== 'dogru') { if (q.hal !== 'sec') { yield { ...BOS, sag: m.x < q.o.x[1] - 20, sol: m.x > q.o.x[1] + 20 }; continue; } const s = r() < b.erken ? Math.floor(r() * 3) : q.sira.indexOf(q.yildiz); yield* dur(tepki()); yield* git(q.o.x[s]); yield* bas(); while (oyunda() && (q.hal as string) === 'yanlis') yield BOS; } while (oyunda() && q.secilen >= 0) yield BOS; while (oyunda() && (B.icinde || !m.yerde)) yield SAG; }
  const adim: (() => Oyna)[] = [
    function* () { yield* kos(Math.min(230, 205 + sasma())); yield* zipla(); yield* kos(m.y < 380 ? 352 : 300); yield* zipla(); if (m.y < 380 && !d.harfler[0]) { yield* git(368); yield { ...BOS, zipla: true }; while (oyunda() && !m.yerde) yield { ...BOS, zipla: true }; } yield* gir(); yield* kos(1010); },
    function* () { yield* kos(1040); yield* fincanla(1130); yield* kos(2090); },
    function* () { yield* dur(tepki()); yield* dal(2430); yield* kos(3430); },
    function* () { yield* bul(0); yield* kos(4640); },
    function* () { yield* kos(5090); },
    function* () { // askılı tepsiler: kaçırırsa aşağıdan yeniden girer
      while (oyunda() && m.y > 180) { if (m.x > 5290) yield* git(5230); yield* giris(); yield* suz(5696); if (B.icinde) { while (oyunda() && B.icinde) yield BOS; yield* suz(6100); } yield* dur(tepki()); }
      yield* kos(6570);
    },
    function* () { while (oyunda() && m.y > 200) { yield* dur(tepki() * 0.5); yield* gir(); } while (oyunda() && !m.yerde) yield BOS; yield* dur(0.25); yield* git(7346); yield { ...SAG, zipla: true }; while (oyunda() && !m.yerde) yield { ...BOS, zipla: true, sag: m.x < 7362 }; yield* fincanla(7436); yield* kos(8220); },
    function* () { // fırlarken havada şapka at, karşı rafın üstündeyken çık
      yield* giris(); for (let u = 0, s = 0.08 + tepki(); u < s && oyunda(); u += 1 / 120) yield SAG; yield { ...SAG, sapka: true }; yield SAG;
      for (let g = tepki() * 0.6; oyunda() && !m.yerde && d.s.durum !== 'basta'; ) { const hazir = d.s.durum === 'yerde' || d.s.x > 9250 || m.y > 560; if (hazir && (g -= 1 / 120) <= 0) { yield { ...SAG, sapka: true }; break; } yield SAG; }
      while (oyunda() && !m.yerde) yield SAG; yield* kos(9350);
    },
    function* () { yield* engel(9700); yield* gir(); yield* kos(10530); },
    function* () { for (const x of [10630, 10800]) yield* engel(x); yield* gir(); yield* kos(11615); yield* dal(11770); yield* kos(12650); },
    function* () { yield* bul(1); },
  ];
  while (d.durum !== 'bitti') { if (!oyunda()) { yield BOS; continue; } const n = d.bayrak; yield* adim[n](); while (oyunda() && !m.yerde) yield SAG; if (oyunda() && d.bayrak === n) { yield { ...SAG }; } }
}
const oyna5 = (d: Dunya) => bardakla(d);

/** 6. bölüm: halkadan halkaya. Tutununca bir an bakar, öne savrulurken bırakır; uzak halkaya şapka atar. Haritadan yalnızca ekranda görünecek kadarını bilir. */
export function* halkala(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, H = d.halka, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = () => (r() - 0.5) * 2 * (b.sapma / 100), oyunda = () => d.durum === 'oyun';
  function* bas(): Oyna { yield { ...BOS, sapka: true, sag: m.yon > 0 }; yield SAG; }
  const tutamaklar = () => [...H.halkalar.map((q) => ({ x: q.x, sol: q.x, q, no: 0 })), ...H.dolunaylar.map((q, no) => ({ x: q.d.x, sol: q.d.x - q.d.r, q: undefined, no }))].sort((p, q) => p.x - q.x), sonraki = (x: number) => tutamaklar().find((q) => q.x > x + 60);
  const kursu = (x: number) => d.yerler.filter((y) => y.tur === 'zemin' && y.x > x).sort((p, q) => p.x - q.x)[0];
  let atti = 0;
  while (d.durum !== 'bitti') {
    if (!oyunda()) { yield BOS; atti = 0; continue; }
    const k = H.el;
    if (k?.tur === 'dolunay') { // sol yandan yukarı çıkarken, tepeye varmadan bırakır; uzaktaki halkaya şapka atar
      const q = H.dolunaylar[k.no], n = sonraki(q.d.x + q.d.r), z = kursu(q.d.x), uzak = n && n.sol - q.d.x > 430 && (!z || z.x - q.d.x > 430), hedef = (uzak ? -1.75 : -2.2) + sasma() * 1.4; yield* bekle(tepki());
      const aci = () => { let f = (q.a + k.fi) % (2 * Math.PI); if (f > 0.6) f -= 2 * Math.PI; return f; }; for (let t = 0; t < 6 && oyunda() && H.el === k && !(aci() > hedef && aci() < hedef + 0.5); t += 1 / 120) yield { ...BOS, sag: true };
      if (H.el !== k || !oyunda()) continue; if (uzak && d.s.durum === 'basta') { m.yon = 1; yield* sapkala(); continue; } yield { ...SAG, zipla: true }; yield* uc(); continue;
    }
    if (k) {
      const q = H.halkalar[k.no]; if (q.h.tel && q.u < 1) { yield SAG; continue; }
      const n = sonraki(q.x), z = kursu(q.x), uzak = n && n.sol - q.x > 470 && (!z || z.x - q.x > 470), esik = 0.62 + sasma(); yield* bekle(tepki()); if (r() < b.erken) { yield* bekle(r() * 1.6); if (H.el === k && oyunda()) { yield { ...SAG, zipla: true }; yield* uc(); } continue; }
      for (let t = 0; t < 8 && oyunda() && H.el === k && !(q.a > esik && q.w > -0.6); t += 1 / 120) yield SAG;
      if (H.el !== k || !oyunda()) continue;
      if (n?.q?.kilitli && (!z || z.x > n.sol)) { if (d.s.durum === 'basta') yield* bas(); while (oyunda() && H.el === k && (d.s.durum as string) !== 'basta') yield SAG; while (oyunda() && H.el === k && !n.q.kilitli && n.q.acildi < 1) yield SAG; continue; }
      if (uzak && d.s.durum === 'basta') { yield* sapkala(); continue; } yield { ...SAG, zipla: true }; yield* uc(); continue;
    }
    if (!m.yerde) { yield { ...SAG, zipla: m.vy < 0 }; continue; }
    // Kürsüde: kenara koş, zıpla; ilk halka uzaksa şapkayı ona at, geçmişse Eldiven'i bekle.
    const z = d.yerler.find((y) => Math.abs(y.y - m.y) < 3 && m.x > y.x - 14 && m.x < y.x + y.en + 14), kenar = z ? z.x + z.en : m.x, n = sonraki(m.x - 60);
    if (!z || !n) { yield SAG; continue; }
    if (z.y === 540 || z.tur === 'sandik') { while (oyunda() && m.y > 445) { if (m.yerde && m.x > 870) yield { ...BOS, sol: true }; else { yield { ...BOS, sol: true, zipla: true }; while (oyunda() && !m.yerde) yield { ...BOS, sol: true, zipla: m.vy < 0 }; } } for (let t = 0; t < 0.7; t += 1 / 120) yield { ...BOS, sol: true }; continue; } // çukurdan geri çıkar
    if (m.x < kenar - 330) { yield SAG; continue; }
    const uzak = n.sol - kenar > 190;
    if (uzak) {
      const hx = n.sol - 262 + sasma() * 30; while (oyunda() && Math.abs(m.x - Math.min(hx, kenar - 8)) > 7) yield { ...BOS, sag: m.x < hx, sol: m.x > hx }; yield* bekle(tepki()); if (!oyunda()) continue; m.yon = 1;
      if (d.s.durum !== 'basta') { yield BOS; continue; }
      if (n.q?.kilitli) { yield* bas(); while (oyunda() && d.s.durum !== 'basta') yield BOS; while (oyunda() && n.q.acildi < 0.95) yield BOS; } else yield* sapkala(); continue;
    }
    const zx = kenar - 18 + Math.min(0, sasma() * 60); while (oyunda() && m.yerde && m.x < zx) yield SAG; yield { ...SAG, zipla: true }; yield* uc();
  }
  function* bekle(sn: number): Oyna { for (let t = 0; t < sn && oyunda(); t += 1 / 120) yield m.yerde ? BOS : SAG; }
  /** Havada: tutunana ya da inene kadar sağa basar. */
  function* uc(): Oyna { for (let t = 0; t < 2.5 && oyunda() && !m.yerde && !H.el; t += 1 / 120) yield { ...SAG, zipla: m.vy < 0 }; }
  function* sapkala(): Oyna { atti++; const el = H.el; yield* bas(); for (let t = 0; t < 2.2 && oyunda() && d.s.durum === 'ucuyor'; t += 1 / 120) yield el ? SAG : BOS; if (oyunda() && d.s.durum === 'halkada') { yield* bekle(tepki()); if (oyunda() && d.s.durum === 'halkada') yield* bas(); } else while (oyunda() && d.s.durum !== 'basta' && H.el === el) yield el ? SAG : BOS; }
}
const oyna6 = (d: Dunya) => halkala(d);

/** 7. bölüm: odalarda iki bedeni birden düşünür; engele yaklaşan hangisiyse onun için zıplar. Salonda ve kaçışta basamaktan basamağa. */
export function* aynala(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, A = d.ayna!, oyunda = () => d.durum === 'oyun', tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = (k = 1) => (r() - 0.5) * 2 * b.sapma * k;
  function* bekle(sn: number): Oyna { for (let t = 0; t < sn && oyunda() && !A.kilitli; t += 1 / 120) yield BOS; }
  function* zipla(): Oyna { const birak = r() < b.erken ? 0.12 + r() * 0.12 : 9; let t = 0; do { t += 1 / 120; yield { ...SAG, zipla: t < birak && t < 0.34 }; } while (oyunda() && !A.kilitli && !(m.yerde && (!A.ikiz || A.ikiz.m.yerde)) && t < 1.4); }
  function* sapka(): Oyna { yield { ...BOS, sapka: true }; yield BOS; }
  while (d.durum !== 'bitti') {
    if (!oyunda() || A.kilitli) { yield BOS; continue; }
    const o = A.oda, z = A.ikiz;
    if (o && z) { // iki beden: her birinin önündeki engele kalan yol
      const ayna = d.yerler.find((y) => y.tur === 'cam' && y.x > o.x0 && y.x < o.x1), cam = !!ayna, disa = o.uclarda && m.x > o.eksen;
      const onde = (w: Dunya) => { const gx = w === d ? m.x : 2 * o.eksen - w.m.x; if (o.kapilar.some((q) => Math.abs(q.x - gx) < 60 && Math.abs(q.y - w.m.y) < 4)) return 999; const yer = w.yerler.find((y) => Math.abs(y.y - w.m.y) < 3 && w.m.x > y.x - 14 && w.m.x < y.x + y.en + 14); let en = 999; for (const y of w.yerler) { if ((y.tur === 'sandik' || y.tur === 'zemin') && y.y < w.m.y - 4 && y.y > w.m.y - 104 && y.x > w.m.x) en = Math.min(en, y.x - w.m.x - 14); } if (yer) { const son = yer.x + yer.en, devam = w.yerler.some((y) => y !== yer && y.x <= son + 2 && y.x + y.en > son + 2 && Math.abs(y.y - w.m.y) < 46 && y.tur !== 'cam'); if (!devam) en = Math.min(en, son - w.m.x + 6); } return en; };
      const u = Math.min(onde(d), onde(z)), camda = cam && !disa && d.yerler.some((y) => y.tur === 'cam' && y.x - m.x > 0 && y.x - m.x - 14 < (o.uclarda ? 12 : 60) && y.y + y.boy > m.y - 60);
      if (camda && d.s.durum === 'basta' && m.yerde) { yield* bekle(tepki()); if (d.s.durum === 'basta') yield* sapka(); for (let t = 0; t < 1.4 && oyunda() && (d.s.durum as string) === 'ucuyor'; t += 1 / 120) yield BOS; yield* bekle(tepki()); if ((d.s.durum as string) === 'yerde') { yield* sapka(); for (let t = 0; t < 1 && oyunda() && !(m.yerde && z.m.yerde && t > 0.1); t += 1 / 120) yield o.uclarda ? SAG : BOS; } continue; }
      if (m.yerde && z.m.yerde && u < 34 + sasma(0.6)) { yield* zipla(); continue; }
      yield SAG; continue;
    }
    // Salon ve kaçış: kenarda ya da engelin önünde zıplar, havada sıradaki basamağa süzülür.
    const yer = d.yerler.find((y) => Math.abs(y.y - m.y) < 3 && m.x > y.x - 14 && m.x < y.x + y.en + 14); if (!yer) { yield SAG; continue; }
    const camda = d.yerler.some((y) => y.tur === 'cam' && y.x > m.x && y.x - m.x < 34 && y.y + y.boy > m.y - 60); if (camda && d.s.durum === 'basta') { yield* bekle(tepki() * 0.6); const x0 = m.x; yield* sapka(); for (let t = 0; t < 1.4 && oyunda() && (d.s.durum as string) === 'ucuyor' && d.s.x < x0 + 130; t += 1 / 120) yield BOS; yield* bekle(tepki() * 0.6); if ((d.s.durum as string) !== 'basta') yield* sapka(); while (oyunda() && !m.yerde) yield SAG; continue; }
    if (yer.y > 500 && yer.tur === 'zemin') { // çukura inen, kutudan geri çıkar
      const k = d.yerler.filter((y) => y.tur === 'sandik' && y.x < m.x && y.x > yer.x - 4).at(-1); if (k) { while (oyunda() && m.x > k.x + k.en + 24) yield { ...BOS, sol: true }; yield { ...BOS, sol: true, zipla: true }; while (oyunda() && !m.yerde) yield { zipla: m.vy < 0, sapka: false, sag: false, sol: m.x > k.x + k.en / 2 }; continue; }
    }
    const son = yer.x + yer.en, engel = d.yerler.filter((y) => (y.tur === 'sandik' || y.tur === 'zemin') && y.y < m.y - 4 && y.y > m.y - 100 && y.x > m.x && y.x - m.x < 160).sort((p, q) => p.x - q.x)[0], devam = !(yer.tur === 'sandik' && yer.y > 480) && d.yerler.some((y) => y !== yer && y.x <= son + 2 && y.x + y.en > son + 2 && y.y >= m.y - 4 && y.y - m.y < 110 && y.tur !== 'dolap');
    const kal = Math.min(engel ? engel.x - m.x - 14 : 999, devam ? 999 : son - m.x + 8);
    if (kal > 22 + sasma(0.5)) { yield SAG; continue; }
    const hedef = d.yerler.filter((y) => y.tur !== 'duvar' && y.tur !== 'dolap' && y.x > son - 4 && y.x < son + 330 && y.y > m.y - 104 && y.y < m.y + 150).sort((p, q) => +(p.y > m.y + 70) - +(q.y > m.y + 70) || p.x - q.x)[0], uzak = hedef && !engel && hedef.x - son > 128 + Math.max(0, hedef.y - m.y) * 0.5;
    if (uzak) { yield* bekle(tepki() * 0.4); yield { ...SAG, sapka: true }; while (oyunda() && d.s.durum === 'ucuyor') yield BOS; if (d.s.durum === 'yerde') { yield* bekle(tepki() * 0.4); yield* sapka(); while (oyunda() && !m.yerde) yield SAG; } continue; }
    yield { ...SAG, zipla: true }; const orta = hedef && !engel ? Math.min(hedef.x + hedef.en / 2, hedef.x + 60) + sasma() : 1e9; while (oyunda() && !m.yerde) yield { zipla: m.vy < 0, sapka: false, sag: orta - m.x > 6, sol: orta - m.x < -10 };
  }
}
const oyna7 = (d: Dunya) => aynala(d);

/** 8. bölümün yolu: sırayla varılacak yerler. s: sütunda bu yüksekliğe çık, i: vagonun içinden yürü. */
/** 8. bölüm: tramvayın çatısında öne koşar; bariyerin üstünden atlar, alçak kapıda aralığa iner, kola ve kancada arkaya şapka atar. */
export function* trenle(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const KP = TREN.kapi / 2 + 14, m = d.m, T = d.tren!, V = T.s.vagonlar, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = () => (r() - 0.5) * 2 * b.sapma, gordu = new Map<object, number>(), pay = new Map<object, number>(); let kenarPay = sasma() * 0.4, attiT = -9, kancaT = -1;
  while (d.durum !== 'bitti') {
    if (d.durum !== 'oyun') { gordu.clear(); kancaT = -1; yield BOS; continue; }
    // Yalnız ekranda görünen ve fark ettiği engellere bakar.
    for (const k of T.engeller) if (!gordu.has(k) && k.x - m.x < (k.tur === 'kapi' ? 700 : 520)) { gordu.set(k, d.t + tepki()); pay.set(k, sasma()); }
    const bilir = T.engeller.filter((k) => (gordu.get(k) ?? 1e9) <= d.t), n = T.vagonda(m.x), v = V[n], son = T.vagonX(n) + v.en, asagida = m.y > 500, kapi = bilir.find((k) => k.tur === 'kapi' && k.x > m.x - KP - 24 && !(k.x < m.x && !asagida)), g: Girdi = { ...BOS, sag: true };
    const kapiSure = kapi ? (kapi.x - KP - m.x) / (KOSU + T.v) : 9;
    if (T.evre === 'bosluk') { if (T.t > TREN.sonErken + 0.1 + tepki()) g.zipla = true; yield g; continue; }
    // Kancanın vagonunda Eldiven arkadayken şapkayı arkaya atar.
    if (T.arkaya >= 0) { if (kancaT < 0) kancaT = d.t + tepki(); else if (d.t >= kancaT && m.yerde && r() > b.erken * 0.02) { kancaT = d.t + 1.5; yield { ...g, sapka: true }; continue; } } else if (d.e.durum !== 'kovala') kancaT = -1;
    // Makas kolu yaklaşınca şapkayı atar.
    const kol = bilir.find((k) => k.tur === 'makas' && !k.oldu); if (kol) { const dx = kol.x - m.x + (pay.get(kol) ?? 0) * 1.5; if (dx > 60 && dx < 330 && d.s.durum === 'basta' && d.sapkaHazir && d.t - attiT > 0.6) { attiT = d.t; yield { ...g, sapka: true }; continue; } if (dx < 420 && m.yerde && !asagida && kol.x > m.x && v.ara === 'bos' && son - m.x < 90) { yield BOS; continue; } }
    if (asagida && m.yerde && v.tur !== 'yuk' && v.tur !== 'salon') { // sahanlıkta: kapı geçene kadar bekler, sonra tırmanır
      if (kapi && kapi.x > m.x - KP - 16 && (kapi.x - m.x) / Math.max(60, T.v) < 0.62) { const orta = son + 48; yield { ...BOS, sag: m.x < orta - 8, sol: m.x > orta + 8 }; continue; }
      const orta = son + 40; if (m.x > orta + 6 && V[n + 1].tur !== 'yuk' && V[n + 1].tur !== 'salon') { yield { ...g, zipla: true }; for (let q = 0; q < 34 && d.durum === 'oyun'; q++) yield { ...g, zipla: true }; continue; } yield g; continue;
    }
    if (m.yerde && !asagida && kapi && v.tur !== 'yuk') { // aralığa yetişir mi, yoksa geri mi döner?
      const git = (son + 24 - m.x) / KOSU + 0.2, geri = n ? (m.x - T.vagonX(n) + 24) / KOSU + 0.2 : 9;
      if (v.ara === 'sahanlik' && git < kapiSure + 0.12) { yield g; continue; }
      if (n && V[n - 1].ara === 'sahanlik' && geri < (kapi.x - KP - m.x) / Math.max(30, T.v - KOSU)) { yield { ...BOS, sol: true }; continue; }
      if (v.ara === 'bos' && son - m.x < 60) { yield { ...BOS, sol: kapiSure < 0.5 }; continue; }
    }
    // Uzun aralıkta kenarda durur, şapkayı karşıya atar, konunca içinden çıkar.
    if (v.ara === 'uzun' && m.yerde && !asagida && son - m.x < 46) { const S = d.s; if (S.durum === 'basta') { if (d.t - attiT > 0.5) { attiT = d.t; yield { ...BOS, sag: m.yon < 0, sapka: false }; for (let q = tepki() * 0.4; q > 0; q -= 1 / 120) yield BOS; yield { ...BOS, sapka: true }; } else yield BOS; } else if (S.durum === 'yerde' && S.x > son + 60) { for (let q = tepki() * 0.5; q > 0; q -= 1 / 120) yield BOS; yield { ...BOS, sapka: true }; attiT = d.t; } else yield BOS; continue; }
    const bar = bilir.find((k) => k.tur === 'bariyer' && !k.oldu && k.x > m.x - 10), carpma = bar ? (bar.x - 40 - m.x + (pay.get(bar) ?? 0) * 1.6) / (KOSU + T.v) : 9;
    if (m.yerde && !asagida) {
      const kenar = son - 12 + kenarPay - m.x, inecek = kapi && v.ara === 'sahanlik' && kapiSure < 1.1;
      if (carpma > 0 && carpma < 0.2) g.zipla = true;
      else if (kenar < 0 && kenar > -40 && !inecek && v.ara !== 'yok') { g.zipla = true; kenarPay = sasma() * 0.4; }
    } else if (!m.yerde) g.zipla = m.vy < 0;
    if (m.yerde && asagida && carpma < 0.2 && carpma > 0) g.zipla = false;
    // Önünde sandık varsa üstüne çıkar.
    if (m.yerde && d.yerler.some((q) => (q.tur === 'sandik' || (asagida && q.tur === 'zemin' && q.y < m.y - 20)) && q.x > m.x && q.x - m.x < 40 && q.y < m.y - 4 && q.y + q.boy > m.y - 40)) g.zipla = true;
    if (d.yol?.tur === 'yay') g.zipla = true;
    yield g;
  }
}
const oyna8 = (d: Dunya) => trenle(d);

/** 9. bölüm: neyin yalnız bacaklarla geçildiğini görünce üst yarıyı bırakır, geçince çağırır. */
export function* bolunen(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, I = d.ikiye!, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = () => (r() - 0.5) * 2 * b.sapma; let kenarPay = sasma() * 0.5, sandikPay = sasma() * 0.5, hazir = -1, tut = 0, takili = 0, erkenDendi = false;
  const say = (sn: number) => sn - 1 / 120;
  while (d.durum !== 'bitti') {
    tut = say(tut); if (d.durum !== 'oyun' || I.kilitli) { hazir = -1; tut = 0; yield BOS; continue; }
    const kacis = d.e.durum === 'kovala' || d.e.durum === 'oyalanir', on = ISLER9.filter((q) => q.x2 > m.x - 16), k = on[0], icinde = !!k && m.x > k.x - 14 && m.x < k.x2 + 16;
    const g: Girdi = { ...BOS, sag: true };
    if (!I.ayri) {
      // Sırada bacak işi varsa şapkayı atıp içinden çıkar.
      const ip = (q: (typeof on)[0]) => (q.asma === undefined ? undefined : I.s.asmalar[q.asma]), bacakIsi = on.find((q) => q.bacak && q.x - m.x < (q.tur === 'kapi' ? 460 : 130) && q.x2 > m.x + 10 && !on.some((w) => w.tur === 'testere' && w.x2 > m.x + 40 && w.x < q.x) && !(q.tur === 'basamak' && I.tahtalar.some((w) => w.x > m.x - 260 && w.x < q.x && m.y > w.y - 80)) && !(q.tur === 'kapi' && I.kapilar[I.s.asmalar[q.asma!].kapi].acik > 0.5));
      if (bacakIsi && m.yerde && d.s.durum === 'basta' && !(bacakIsi.tur === 'sandik' && m.y < 400)) {
        const A = ip(bacakIsi);
        if (A ? A.x - m.x > 210 : bacakIsi.x - m.x > 96) { yield g; continue; }
        if (A && Math.sign(A.x - m.x) !== m.yon) { yield { ...BOS, sol: A.x < m.x, sag: A.x > m.x }; continue; }
        if (hazir < 0) hazir = tepki() * (kacis ? 0.6 : 1); hazir = say(hazir); if (hazir > 0) { yield kacis ? g : BOS; continue; } hazir = -1;
        yield { ...BOS, sapka: true }; const havada = () => (d.s.durum as string) === 'ucuyor'; for (let q = 0.1 + tepki() * 0.4; q > 0 || (A && I.sapkaAsma < 0 && havada()); q -= 1 / 120) yield BOS; yield { ...BOS, sapka: true }; continue;
      }
    } else {
      // Bacak işi bitince çağırır; arada acele edip sığmayacağı yerde de basabilir.
      const sirada = on.find((q) => q.bacak && q.tur !== 'kapi' && (q.tur === 'cukur' && !m.yerde ? q.x + (q.x2 - q.x) * 0.7 > m.x : q.x2 > m.x - 18) && q.x - m.x < 190), bantta = I.u.hal === 'bant', asiliKapi = I.u.hal === 'asili' ? I.kapilar[I.s.asmalar[I.u.asma].kapi].k : undefined, gerek = sirada || bantta || (asiliKapi && m.x < asiliKapi.x + asiliKapi.en + 18) || (I.s.testereler.some((q) => Math.abs(m.x - I.testereX(q)) < q.yari + 26));
      if (!gerek && !(m.x < 520 && d.bayrak === 0)) { if (hazir < 0) hazir = tepki(); hazir = say(hazir); if (hazir <= 0) { hazir = -1; erkenDendi = false; yield { ...g, sapka: true }; continue; } }
      else { hazir = -1; if (!erkenDendi && b.erken > 0 && icinde && r() < b.erken * 0.01) { erkenDendi = true; yield { ...g, sapka: true }; continue; } }
    }
    // Tahterevalli: sol ucuna çıkar, şapkayı öbür uca atar, konunca içinden çıkar; bacaklar uçar.
    const T = I.tahtalar.find((q) => m.x > q.x - 190 && m.x < q.x + 60 && m.y > q.y - 60);
    if (T && !I.ayri && m.yerde) { if (d.tasiyan !== T.yer) { yield { ...BOS, sag: m.x < T.x - 58, zipla: m.x > T.x - 140, sol: m.x > T.x - 30 }; continue; } if (m.x > T.x - 24) { yield { ...BOS, sol: true }; continue; } if (hazir < 0) hazir = tepki(); hazir = say(hazir); if (hazir > 0) { yield BOS; continue; } hazir = -1; yield { ...BOS, sapka: true }; while ((d.s.durum as string) === 'ucuyor') yield BOS; for (let q = tepki() * 0.6; q > 0; q -= 1 / 120) yield BOS; yield { ...BOS, sapka: true }; while (d.durum === 'oyun' && I.ayri && (d.tasiyan === T.yer || !m.yerde) && m.x < T.x + 420) yield d.tasiyan === T.yer ? BOS : { ...BOS, sag: true }; continue; }
    // Harf, sandık, basamak ve çukur
    if (m.yerde) {
      if (b.harfler && (!kacis || !b.erken) && d.b.harfler.some((h, i) => !d.harfler[i] && Math.abs(h.x - m.x - 66) < 7 && h.y < m.y - d.boy - 14 && h.y > m.y - (I.ayri ? 230 : 190))) tut = 0.5;
      const engel = d.yerler.find((q) => (q.tur === 'sandik' || q.tur === 'zemin') && q.y < m.y - 6 && q.x > m.x - 4 && q.x - m.x < 34 + sandikPay * 0.6 + (I.ayri ? 12 : 0) && q.y > m.y - 180), c = on.find((q) => q.tur === 'cukur' && q.x > m.x - 24);
      if (engel && (I.ayri || m.y - engel.y < 100)) { tut = 0.5; sandikPay = sasma() * 0.5; } else if (c && c.x - m.x < 16 + kenarPay && c.x - m.x > -14 && (I.ayri || !c.bacak)) { tut = 0.5; kenarPay = sasma() * 0.5; }
      takili = Math.abs(m.vx) < 6 ? takili + 1 / 120 : 0; if (takili > 0.35 + tepki()) { tut = 0.5; takili = 0; }
    }
    if (!m.yerde && !I.ayri && I.yayT > 1.2 && I.s.yaylilar.some((x) => m.x > x + 8 && m.x < x + 60)) { yield BOS; continue; } // yaylı kasanın üstüne iner
    yield { ...g, zipla: tut > 0 && (m.yerde || m.vy < 0) };
  }
}
const oyna9 = (d: Dunya) => bolunen(d);

/** 10. bölüm: sırayla bir yere yüzer, şapkayı ızgaradan, musluğa ya da ağdan atar, içinden çıkar. Yandığı lambadan sürdürür. */
interface Durak { b: number; tur: 'git' | 'at' | 'yuz' | 'kos'; x: number; y?: number; /** Şapka buraya varınca çıkılır. */ cik?: (d: Dunya) => boolean; /** Musluk: çıkılmaz, suyun yükselmesi beklenir. */ bekle?: (d: Dunya) => boolean; harf?: number; pay?: number }
export const DURAKLAR10: Durak[] = [
  { b: 0, tur: 'git', x: 590, y: 440 }, { b: 0, tur: 'yuz', x: 660, y: 270 }, { b: 0, tur: 'yuz', x: 1105, y: 290, harf: 0 }, { b: 0, tur: 'yuz', x: 1400, y: 370 },
  { b: 1, tur: 'git', x: 1790, y: 380 }, { b: 1, tur: 'at', x: 1800, cik: (d) => d.s.durum === 'yerde' && d.s.y < 170 },
  { b: 2, tur: 'yuz', x: 2260, y: 130 }, { b: 2, tur: 'at', x: 2260, bekle: (d) => d.derin!.sular[2].ust < -60 }, { b: 2, tur: 'yuz', x: 2510, y: -120, harf: 1 }, { b: 2, tur: 'yuz', x: 2720, y: -90 },
  { b: 3, tur: 'git', x: 3240, y: -90 }, { b: 3, tur: 'yuz', x: 3800, y: 20 }, { b: 3, tur: 'yuz', x: 3940, y: -470, pay: 40 }, { b: 3, tur: 'yuz', x: 3985, y: -480, harf: 2 }, { b: 3, tur: 'yuz', x: 4040, y: -450 }, { b: 3, tur: 'yuz', x: 4610, y: -150, pay: 40 },
  { b: 4, tur: 'yuz', x: 4610, y: 330 }, { b: 4, tur: 'yuz', x: 5060, y: 370 }, { b: 4, tur: 'yuz', x: 5250, y: 215, harf: 3 }, { b: 4, tur: 'yuz', x: 5440, y: 150 }, { b: 4, tur: 'yuz', x: 5550, y: 150 }, { b: 4, tur: 'yuz', x: 5680, y: 320 }, { b: 4, tur: 'at', x: 5690, cik: (d) => d.s.x > 5840 }, { b: 4, tur: 'yuz', x: 5960, y: 130 }, { b: 4, tur: 'yuz', x: 6130, y: 60 },
  { b: 5, tur: 'git', x: 6700, y: 60 }, { b: 5, tur: 'yuz', x: 6845, y: 294 }, { b: 5, tur: 'yuz', x: 7296, y: 30, harf: 4 }, { b: 5, tur: 'yuz', x: 7500, y: -2 }, { b: 5, tur: 'at', x: 7500, bekle: (d) => d.derin!.sular[6].ust < 112 }, { b: 5, tur: 'yuz', x: 7900, y: 40 },
];
export function* dalan(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, N = d.derin!, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = () => (r() - 0.5) * 2 * b.sapma; let i = 0, son = -1, tut = 0, pay = sasma() * 0.5, takili = 0, atildi = -1, harfT = 0, basili = false, engelNo = -1;
  const bekle = function* (sn: number, g = BOS): Oyna { for (let q = sn; q > 0; q -= 1 / 120) yield g; };
  while (d.durum !== 'bitti') {
    if (d.durum !== 'oyun') { yield BOS; son = -1; continue; }
    if (son < 0) { i = DURAKLAR10.findIndex((q) => q.b >= d.bayrak); if (i < 0) i = DURAKLAR10.length; while (i < DURAKLAR10.length && DURAKLAR10[i].x < m.x - 40 && DURAKLAR10[i].tur !== 'at') i++; son = 0; tut = 0; engelNo = -1; yield* bekle(tepki()); continue; }
    tut -= 1 / 120; const q = DURAKLAR10[i];
    if (N.kilitli) { yield BOS; continue; }
    // Nefesi azalınca şapkadaki havayı hatırlar
    if (N.suda && N.basi && N.nefes < 0.3 && d.s.durum === 'basta' && b.tepki[0] > 0 && d.sapkaHazir) { yield* bekle(tepki()); if (d.durum !== 'oyun' || !d.sapkaHazir) continue; yield { ...BOS, sapka: true }; yield* bekle(0.15 + tepki()); if (d.durum === 'oyun' && (d.s.durum as string) !== 'basta') yield { ...BOS, sapka: true }; yield BOS; continue; }
    if (q && (q.harf === undefined || (b.harfler && !d.harfler[q.harf]))) {
      if (q.tur === 'at') {
        if (d.s.durum === 'basta' && d.sapkaHazir) { if (m.yon < 0) { yield SAG; continue; } if (N.suda && m.y > (q.y ?? m.y) + 20) { yield { ...BOS, zipla: true }; continue; } yield* bekle(tepki() * 0.5); yield { ...BOS, sapka: true }; atildi = d.t; yield BOS; continue; }
        if (q.bekle) { if (q.bekle(d) || d.t - atildi > 5) { i++; continue; } yield { ...BOS, zipla: N.suda && m.y > (N.su(m.x, m.y - 28)?.ust ?? 0) + 40 }; continue; }
        if (q.cik!(d)) { yield* bekle(tepki() * 0.4); if (q.cik!(d)) { yield { ...BOS, sapka: true }; yield BOS; i++; } continue; }
        if (d.s.durum === 'yerde' && d.t - atildi > 2) { yield { ...BOS, sapka: true }; yield BOS; i = Math.max(0, i - 1); } else yield { ...BOS, zipla: N.suda && m.y > 340 && q.b === 4 }; continue;
      }
      const y = q.y ?? m.y, dx = q.x - m.x, dy = m.y - y, var_ = Math.abs(dx) < (q.pay ?? 14) + b.sapma * 0.2 && (q.tur === 'git' || Math.abs(dy) < 34 || (m.yerde && dy < 0)); if (q.harf !== undefined ? d.harfler[q.harf] || (harfT += 1 / 120) > 10 : var_ || (dx < -30 && Math.abs(dy) < 60)) { i++; harfT = 0; if (b.tepki[0] > 0 && r() < 0.3) yield* bekle(tepki() * 0.5, SAG); continue; }
      const g: Girdi = { ...BOS, sag: dx > 7, sol: dx < -7 };
      if (N.ucus) { yield { ...g, zipla: N.ucus.m.x < 3500 ? N.ucus.t > 0.05 + Math.abs(pay) * 0.006 && m.x < 3560 : dy > 0 }; continue; }
      if (N.suda) { const duvar = Math.abs(m.vx) < 5 && Math.abs(dx) > 20, siz = dy > 6 + pay * 0.2 || (duvar && dy > -40 && q.tur !== 'git' && takili > 0.1); takili = duvar ? takili + 1 / 120 : 0; g.zipla = siz && !(dy < 60 && N.kulacT < 0.3 && N.kulacT > 0.02 && r() < 0.5 && false); if (takili > 1.2) { g.sol = takili % 1 < 0.4; g.sag = !g.sol; g.zipla = true; } yield g; continue; }
      if (m.yerde && q.harf !== undefined && Math.abs(dx) < 26 && d.b.harfler[q.harf].y < m.y - 76) tut = m.y - 172 < d.b.harfler[q.harf].y ? 0.45 : 0;
      else if (m.yerde) { const kalk = d.tasiyan && d.yerler.find((w) => w === d.tasiyan), kenar = kalk ? (dx > 0 ? kalk.x + kalk.en - m.x : m.x - kalk.x) : 99; if (dy > 8 && (Math.abs(dx) < 90 || kenar < 14 + Math.abs(pay) * 0.3)) { if (kenar > 14 && Math.abs(dx) > 60) { yield g; continue; } tut = 0.42; } else if (q.tur !== 'git' && kenar < 10 && m.x > 6800 && dy > -60) tut = 0.4; }
      const z: boolean = tut > 0 && !(m.yerde && basili); basili = z; yield { ...g, zipla: z }; continue;
    }
    if (q) { i++; continue; }
    // Kaçış: koşar, sandığı ve çukuru atlar, su dolu çukurda duvarın altından dalar, ağdan şapkayla geçer
    // İlk kez gördüğü her engelde bir an duraksar
    const gorulen = [8700, 8980, 9440, 9660, 10120, 10380, 10700].filter((x) => x < m.x).length; if (gorulen > engelNo) { if (engelNo >= 0 && b.tepki[0] > 0 && r() < 0.45) yield* bekle(tepki(), N.suda ? { ...BOS, zipla: false } : BOS); engelNo = gorulen; continue; }
    const g: Girdi = { ...BOS, sag: true };
    if (N.ucus?.m.dev) { yield { ...BOS, sag: m.y < -900, sol: m.y > -900 && m.x > 11336 }; continue; }
    if (b.harfler && !d.harfler[5] && m.yerde && m.y < -900 && Math.abs(m.x - d.b.harfler[5].x) < 16 && harfT < 12) { harfT += 3; tut = 0.42; }
    if (N.suda) { g.zipla = m.x > 9705 + 18 ? true : m.y > 322 + pay * 0.2 || (m.x < 9500); yield g; continue; }
    const AG = [8440, 10300].find((x) => m.x > x - 190 + pay * (x > 9000 ? 1 : 0.4) && m.x < x - 10); if (m.yerde && AG) {
      if (d.s.durum === 'basta') { if (m.x > AG - 34) { yield { ...BOS, sol: true }; continue; } yield* bekle(tepki() * 0.35, m.x < AG - 110 ? SAG : BOS); if (d.durum !== 'oyun' || m.x > AG - 25) continue; yield { ...BOS, sapka: true }; yield BOS; continue; }
      if (d.s.x > AG + 70 && (d.s.durum === 'yerde' || d.s.vy > 100)) { yield* bekle(tepki() * 0.35); yield { ...BOS, sapka: true }; yield SAG; continue; }
      if (d.s.durum === 'yerde') { yield { ...BOS, sapka: true }; yield BOS; continue; } yield BOS; continue;
    }
    if (m.yerde) {
      const engel = d.yerler.find((w) => (w.tur === 'sandik' || w.tur === 'zemin') && w.x > m.x - 4 && w.x - m.x < 40 + pay * 0.6 && w.y < m.y - 6 && w.y > m.y - 100), kalk = d.tasiyan, kenar = kalk ? kalk.x + kalk.en - m.x : 99, karsi = kalk && d.yerler.some((w) => w.tur === 'zemin' && Math.abs(w.x - kalk.x - kalk.en) < 3);
      if (engel || (kalk?.tur === 'zemin' && !karsi && kenar < 16 + pay * 0.4)) { tut = 0.4; pay = sasma() * 0.5; }
      takili = Math.abs(m.vx) < 5 ? takili + 1 / 120 : 0; if (takili > 0.3) { tut = 0.4; takili = 0; }
    }
    yield { ...g, zipla: tut > 0 };
  }
}
const oyna10 = (d: Dunya) => dalan(d);

// --- 11. bölüm: kılıçların vuruşunu tartar, sarkan yamaya şapka atar, iğneye biner, sandıkta dans eder ---
/** Zıplayınca yakalanacak harfler: [harf, zıplanan x, en az bu yükseklikte] */
const HARF11: [number, number, number][] = [[0, 748, 460], [1, 2846, 380], [2, 4555, 260], [3, 5705, 130], [4, 6066, 300]];
export function* kilicla(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, N = d.kilic!, S = N.s, insan = b.tepki[0] > 0, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = () => (r() - 0.5) * 2 * b.sapma;
  let tut = 0, pay = 0, zaman = 0, son = -1, engel = -1, adim = -1, hedefX = 0, basili = false, sapkaT = 0, harfT = 0; const denedi: Record<number, number> = {};
  const bekle = function* (sn: number, g = BOS): Oyna { for (let q = sn; q > 0; q -= 1 / 120) yield g; }, bas = function* (g = BOS): Oyna { yield { ...g, sapka: true }; yield g; }, vur = (sn: number) => N.vurus + sn / KILIC.vurus;
  /** Zıplarsa nereye, ne zaman iner? */
  const inis = (y: number) => 0.36 + Math.sqrt(Math.max(0, 2 * (104 + y - m.y)) / (G * DUS_CARPAN)), yol = (y: number) => m.x + KOSU * inis(y) * 0.985;
  /** Şu an zıplasa, bulunduğundan daha ileride bir yere inebilir mi? */
  const inilir = (sag: number) => {
    for (const q of N.liste) if (q.k.tur === 'kos' && q.yer !== d.tasiyan && q.k.y > m.y - 96 && q.k.x + 100 > m.x) { const x = q.k.x + q.k.hamle * N.ileride(q, inis(q.k.y) + zaman), X = yol(q.k.y); if (X > x + 6 && X < x + KILIC.kos - 6 && x + KILIC.kos > sag + 40) return true; }
    return d.yerler.some((y) => (y.tur === 'zemin' || y.tur === 'kart') && y.boy !== 0 && y !== d.tasiyan && !N.liste.some((q) => q.yer === y) && y.x > sag - 2 && y.y > m.y - 96 && y.y < m.y + 170 && yol(y.y) > y.x + 2 && yol(y.y) < y.x + y.en);
  };
  while (d.durum !== 'bitti') {
    if (d.durum !== 'oyun') { yield BOS; son = -1; continue; }
    if (son < 0) { son = 0; tut = 0; engel = -1; adim = -1; pay = sasma() * 0.4; zaman = 0; yield* bekle(tepki()); continue; }
    tut -= 1 / 120; const D = S.sandik, B = N.sandik;
    if (N.sersem > 0) { yield BOS; continue; }
    // --- Sandık ---
    if (B.hal === 'dans') {
      const bekleyen = B.kiliclar.filter((q) => q.e < 1 && q.vurus > N.vurus), ilk = Math.min(...bekleyen.map((q) => q.adim)), S1 = bekleyen.filter((q) => q.adim === ilk), no = bekleyen.length ? ilk + S1[0].dogus / 1000 : adim;
      if (no !== adim) { // sıradaki adımın boş bıraktığı en yakın yer
        adim = no; const tehlike = S1.filter((q) => q.yon === 0 || (q.en < 300 && D.alt - q.y < 90)).map((q): [number, number] => (q.yon === 0 ? [q.x - 27, q.x + 27] : [q.x - 16, q.x + q.en + 16])); let en = 1e9; hedefX = m.x; const P = d.pullar!, pul = P.yerler.find(([, , f], i) => f === ilk && !P.alindi[i]), git = pul ? pul[0] : m.x; for (let x = D.x + 18; x <= D.x + 384; x += 3) if (!tehlike.some(([p, q]) => x > p && x < q) && Math.abs(x - git) < en) { en = Math.abs(x - git); hedefX = x; }
        yield* bekle(tepki() * 0.7); hedefX = Math.max(D.x + 16, Math.min(D.x + 384, hedefX + sasma() * 0.3)); zaman = insan ? (r() - 0.5) * 0.18 * (b.sapma / 28) : 0; continue;
      }
      const alcak = S1.find((q) => q.en > 300 && q.yon !== 0), kalan = alcak ? (alcak.vurus - N.vurus) * KILIC.vurus : 9; if (alcak && m.yerde && kalan < 0.24 + zaman && kalan > -0.05) tut = 0.3;
      yield { ...BOS, sag: hedefX - m.x > 7, sol: hedefX - m.x < -7, zipla: tut > 0 }; continue;
    }
    if (B.hal === 'bitti') { // saplı kalan kılıçlardan tırmanır, kapaktaki delikten şapkasını yollar
      if (d.s.durum === 'ucuyor') { yield BOS; continue; } if (d.s.durum === 'yerde') { yield* bekle(tepki() * 0.5); yield* bas(); continue; }
      const kat = D.alt - m.y, h = d.b.harfler[5], al = b.harfler && !d.harfler[5] && harfT < 6 && kat > 130; if (!m.yerde) { yield BOS; continue; }
      const [x, g]: [number, Girdi] = kat < 20 ? [D.x + 204, SAG] : kat < 70 ? [D.x + 238, { ...BOS, sol: true }] : kat < 130 ? [D.x + 162, SAG] : [al ? h.x : D.delik, BOS], dx = x - m.x;
      if (Math.abs(dx) > (insan ? 9 : 5)) { yield { ...BOS, sag: dx > 0, sol: dx < 0 }; continue; } if (kat > 130) { if (al) { harfT++; yield BOS; continue; } yield* bekle(tepki() * 0.5); yield* bas(); continue; }
      yield { ...g, zipla: true }; const sol = kat > 40 && kat < 70; while (!m.yerde && d.durum === 'oyun') yield { ...BOS, zipla: m.vy < 0, sag: g.sag && m.x < D.x + (kat < 20 ? 290 : 300), sol: sol && m.x > D.x + 110 }; continue;
    }
    if (d.s.durum !== 'basta') sapkaT += 1 / 120; else sapkaT = 0;
    // --- Harfler ---
    const H = b.harfler && m.yerde ? HARF11.find(([i, x, y]) => !d.harfler[i] && m.y < y && Math.abs(m.x - x) < (insan ? 16 : 7)) : undefined;
    if (H && (denedi[H[0]] ?? 0) < 3) { denedi[H[0]] = (denedi[H[0]] ?? 0) + 1; tut = 0.36; const g = N.ignede ? BOS : { ...BOS, sag: H[1] > m.x + 3, sol: H[1] < m.x - 3 }; yield { ...g, zipla: true }; while (!m.yerde && d.durum === 'oyun') yield { ...BOS, zipla: m.vy < 0, sag: N.igne.hal === 'gider' }; yield BOS; continue; }
    if (b.harfler && !d.harfler[3] && m.x > 5480 && m.x < 5900 && harfT < 9) { // makaraların üstüne çıkar
      if (m.yerde) { const [x, y] = m.y > 280 ? [5530, 206] : m.y > 180 ? [5630, 122] : [5705, 20], dx = x - m.x; if (Math.abs(dx) < 9) { harfT += 0.5; tut = 0.38; yield { ...BOS, zipla: true, sag: y !== 20 }; } else { yield { ...BOS, sag: dx > 0, sol: dx < 0 }; continue; } } yield { ...BOS, zipla: tut > 0, sag: m.y > 122 - 20 && m.x < 5700 && m.vx > 20 }; continue;
    }
    if (harfT >= 3 && m.x > 5080 && m.x < 5300) harfT = 0;
    const K = N.liste.filter((q) => q.k.tur === 'dik' && !q.k.kapan && q.k.x > m.x - 20 && q.k.x - m.x < 230 && m.y > q.k.y - 170 && m.y < q.k.y + 60).sort((p, q) => p.k.x - q.k.x)[0], uzak = K ? K.k.x - 24 - m.x : 1e9;
    /** Bu hızla gidince kılıcın altından geçerken kılıç yukarıda mı? */
    const gecer = (v: number) => { if (!K) return true; for (let x = uzak; x <= uzak + 50; x += 10) if (uzanis(K.k, vur(Math.max(0, x) / v + zaman)) > 0.85) return false; return true; };
    if (K && m.yerde && K.k.x !== engel) { engel = K.k.x; zaman = insan ? (r() - 0.5) * 0.2 * (b.sapma / 28) : 0; if (insan && r() < 0.35) yield* bekle(tepki() * 0.5, N.ignede ? BOS : SAG); continue; }
    // --- İğnenin üstünde: taşınırken kılıca sürtünmemek için geri yürür ---
    const onde = N.igne.hal === 'gider' ? N.yamalar.find((q) => q.y.igne && q.hal === 'sarkik' && q.y.x - m.x > 60 && q.y.x - m.x < 400 + pay) : undefined; if (onde && d.s.durum === 'basta' && d.sapkaHazir) { yield* bekle(tepki() * 0.4); if (d.durum === 'oyun' && d.s.durum === 'basta') { m.yon = 1; yield* bas(); } continue; }
    if (N.ignede && N.igne.hal === 'gider') { const v = N.igne.v; if (uzak < 200 && uzak > -48) { const h: [number, Girdi][] = [[v + KOSU, SAG], [v, BOS], [v - KOSU + 1, { ...BOS, sol: true }]]; const q = h.find(([hiz]) => gecer(Math.max(30, hiz))); yield (q ?? h[2])[1]; } else yield m.x > N.igneYol.x + 150 && !K ? BOS : SAG; continue; }
    if (!m.yerde) { const q = N.liste.find((z) => z.k.tur === 'kos' && m.x > z.yer.x + 20 && m.x < z.yer.x + KILIC.kos && z.k.y > m.y - 4 && z.k.y - m.y < 130 && m.vy > 0 && z.k.x > son); yield { ...BOS, sag: !(q && m.x > q.yer.x + 100), zipla: tut > 0 }; continue; }
    if (K && uzak < 46 + Math.abs(pay) * 0.5 && uzak > -2 && !gecer(KOSU * 0.9)) { yield uzak < 8 ? { ...BOS, sol: !insan } : BOS; continue; }
    // --- Kenar: karşıda inilecek yer varsa zıplar, yama sarkıyorsa şapkayı atar ---
    const t = d.tasiyan, sag = t && !d.yol ? t.x + t.en : 1e9, kenar = sag - m.x, devam = t && !d.yol && ((m.x > 5500 && m.x < 5760) || d.yollar.some((k) => k.x > sag - 30 && k.x < sag + 6 && Math.abs(k.y - m.y) < 12) || d.yerler.some((y) => y.tur === 'zemin' && Math.abs(y.x - sag) < 3 && y.y >= t.y && y.y < t.y + 3)), duvar = t && d.yerler.find((y) => (y.tur === 'sandik' || y.tur === 'zemin') && y.x > m.x && y.x - m.x < 40 && y.y < m.y - 6 && y.y > m.y - 102);
    const yama = N.yamalar.find((q) => !q.y.igne && q.y.x > m.x + 60 && q.y.x - m.x < (insan ? 400 + pay : 440) && Math.abs(q.y.y - m.y) < 180 && !!t && !d.yol);
    if (yama) {
      if (d.s.durum === 'basta' && d.sapkaHazir) { yield* bekle(tepki() * 0.4, N.kaciyor && kenar > 80 ? SAG : BOS); if (d.durum === 'oyun' && d.s.durum === 'basta') { m.yon = 1; yield* bas(N.kaciyor ? SAG : BOS); } continue; }
      if ((yama.hal !== 'sarkik' && d.s.x === yama.y.x) || sapkaT > 2.5) { yield* bekle(tepki() * 0.3); if (d.s.durum !== 'basta') yield* bas(); while (d.s.durum !== 'basta' && d.durum === 'oyun') yield BOS; while (!m.yerde && d.durum === 'oyun') yield BOS; } else yield BOS; continue;
    }
    if (m.x > 1660 && m.x < 1960 && m.y > 500) { while (m.x > 1600 && m.y > 480 && d.durum === 'oyun') yield { ...BOS, sol: true, zipla: m.x < 1690 && (d.t * 6) % 1 < 0.6 }; tut = 0; yield BOS; continue; } // çukura düştü, sandıktan çıkar
    { const dip = m.x > -240 && m.x < -30 && m.y > 430 ? -320 : m.x > 3890 && m.x < 4100 && m.y > 390 ? 3800 : 0; if (dip) { while (m.x > dip && d.durum === 'oyun') yield { ...BOS, sol: true }; m.yon = 1; yield BOS; continue; } } // yamadan düştü, geri dönüp yeniden atar
    if (duvar) { tut = 0.36; yield { ...SAG, zipla: !basili }; basili = !basili; continue; }
    if (t && !d.yol && !devam && kenar < 90) {
      if (kenar > -14 && inilir(sag) && kenar < (N.liste.some((q) => q.yer === t) ? 64 : 24) + pay * 0.7) { if (insan && r() < 0.3) yield* bekle(tepki() * 0.2, SAG); if (!m.yerde) continue; const kos_ = N.liste.find((q) => q.yer === t); son = kos_ ? kos_.k.x : son; tut = 0.38; pay = sasma() * 0.4; zaman = insan ? (r() - 0.5) * 0.16 * (b.sapma / 28) : 0; yield { ...SAG, zipla: true }; continue; }
      yield kenar > 16 ? SAG : BOS; continue;
    }
    yield SAG;
  }
}
const oyna11 = (d: Dunya) => kilicla(d);

// --- 12. bölüm: karanlıktaki siluetlere şapka atar, ışığını askıda bırakıp nöbetçinin altından geçer, pervanelerin peşinden koşar ---
/** Durduğu yerde zıplayınca alınan harfler: [harf, x, bastığı yer]. */
const HARF12: [number, number, number][] = [[0, 1400, 300], [1, 2540, 306], [2, 3985, 186], [3, 6058, 300], [4, 9148, 240], [5, 10700, 300]];
/** Durduğu yerden atılan şapkanın dy kadar aşağıdaki yere varana dek aldığı yol. */
export const atisYolu = (dy: number) => ((SAPKA.vy + Math.sqrt(Math.max(0, SAPKA.vy ** 2 + 2 * SAPKA.g * (SAPKA.elYuksekligi + dy)))) / SAPKA.g) * SAPKA.vx + 8;
export function* isikla(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, N = d.isik!, S = N.s, insan = b.tepki[0] > 0, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = () => (r() - 0.5) * 2 * b.sapma, denedi: Record<number, number> = {};
  const bekle = function* (sn: number, g = BOS): Oyna { for (let q = sn; q > 0; q -= 1 / 120) yield g; }, bas = function* (g = BOS): Oyna { yield { ...g, sapka: true }; yield g; }, atla = (dy: number) => KOSU * (0.36 + Math.sqrt(Math.max(0, 2 * (104 + dy)) / (G * DUS_CARPAN)));
  const rota = [...d.b.yerler.filter((y) => y.tur === 'zemin' && y.x !== 5960 && y.x !== 5560), ...S.kayiplar.filter((k) => !k.sahne && k.x < S.dip.x)].map(({ x, y, en }) => ({ x, y, en })).sort((p, q) => p.x - q.x);
  let tut = 0, pay = 0, son = -1, basilan = 0;
  /** x'e yürür, orada durur. */
  const git = function* (x: number, pay2 = 7): Oyna { let sure = 0; while (Math.abs(x - m.x) > pay2 && d.durum === 'oyun' && m.yerde && (sure += 1 / 120) < 4) yield { ...BOS, sag: x > m.x, sol: x < m.x }; let q = 0.3; while (Math.abs(m.vx) > 12 && (q -= 1 / 120) > 0) yield BOS; };
  /** Yüzünü döner, atar, konunca içinden çıkar, x'e doğru süzülüp iner. */
  const atCik = function* (yon: 1 | -1, x: number): Oyna {
    yield { ...BOS, sag: yon > 0, sol: yon < 0 }; yield* bas(); while (d.s.durum === 'ucuyor' && d.durum === 'oyun') yield BOS; if (d.s.durum !== 'yerde') return; yield* bekle(tepki() * 0.6); yield* bas();
    while (!m.yerde && d.durum === 'oyun') yield { ...BOS, sag: x - m.x > 8, sol: x - m.x < -8 };
  };
  while (d.durum !== 'bitti') {
    if (d.durum !== 'oyun' || N.kilitli || N.son.evre === 'aydinlik') { yield BOS; son = -1; continue; }
    if (son < 0) { son = 0; tut = 0; pay = sasma() * 0.4; yield* bekle(tepki()); continue; } tut -= 1 / 120;
    // --- Dip: Karo Kızı, Paşa, sonra ışık ---
    if (N.karanlik) {
      const D = S.dip, [, P] = D.hedefler, G2 = N.son.geri; if (!m.yerde) { yield BOS; continue; }
      if (N.son.kaldirma >= 0) { yield* bekle(tepki()); yield* bas(); while (N.son.evre === 'karanlik' && d.durum === 'oyun') yield BOS; continue; }
      if (d.s.durum !== 'basta') { yield* bas(); continue; }
      const sag = m.x < 11300 ? 11400 : 11700; if (!G2[0] || (!G2[1] && m.x < 11600)) { yield* git(sag - atisYolu(0) + sasma() * 0.4, 8); yield* bekle(tepki() * 0.7); yield* atCik(1, sag); continue; }
      if (!G2[1]) { const yon = m.x < P.x - 100 ? 1 : -1; yield* git(P.x - yon * atisYolu(P.y - 300) + sasma() * 0.4, 8); yield* bekle(tepki() * 0.7); yield* atCik(yon, P.x); continue; }
      yield* bekle(tepki()); yield* bas(); yield* bekle(0.3); continue;
    }
    if (!m.yerde) { const h = rota.find((q) => q.x > son - 1 && m.x < q.x + q.en); yield { ...BOS, sag: !h || m.x < h.x + h.en * 0.62 || h.en > 200, zipla: tut > 0 }; continue; }
    { const c = [5560, 5960].find((q) => m.x > q - 10 && m.x < q + 330 && m.y > 350); if (c !== undefined) { while (m.y > 320 && d.durum === 'oyun') { const x = m.y > 400 ? c + 80 : c + 22; yield { ...BOS, sol: m.x > x + 4, sag: m.x < x - 4, zipla: m.x < c + 96 && (d.t * 3) % 1 < 0.7 }; } while (m.x > c - 14 && m.y < 360 && d.durum === 'oyun') yield { ...BOS, sol: true, zipla: m.vy < 0 }; yield BOS; continue; } } // çukurdan sandıkla çıkar
    // --- Harfler ---
    const H = b.harfler ? HARF12.find(([i, x, y]) => !d.harfler[i] && Math.abs(m.y - y) < 4 && Math.abs(m.x - x) < (insan ? 14 : 7)) : undefined;
    if (H && (denedi[H[0]] ?? 0) < 3) { denedi[H[0]] = (denedi[H[0]] ?? 0) + 1; let t2 = 0.38; yield { ...BOS, zipla: true }; while (!m.yerde && d.durum === 'oyun') yield { ...BOS, zipla: (t2 -= 1 / 120) > 0, sag: m.x < H[1] - 6, sol: m.x > H[1] + 6 }; continue; }
    // --- Nöbetçi: ışığı askıya bırakır, o uyuyunca geçer ---
    const n = N.nobetciler.find((q) => q.n.x > m.x - 20 && q.n.x - m.x < 460 && Math.abs(q.n.y - m.y) < 8), a = n && S.askilar.findIndex((q) => q.x < n.n.x && n.n.x - q.x < 460);
    if (n && a !== undefined && a >= 0) {
      const A = S.askilar[a], X = n.n.x;
      if (d.s.durum === 'basta') { if (insan && (denedi[100 + a] ??= r() < 0.7 ? 1 : 2) === 1 && !n.uyanik) { yield SAG; continue; } denedi[100 + a] = 2; yield* bekle(tepki()); if (m.x > 5790 && X === 5885) { yield SAG; continue; } yield* git(Math.min(A.x + 112 + sasma() * 0.8, X === 5885 ? 5548 : 1e9), 10); yield { ...BOS, sol: true }; if (d.durum === 'oyun' && m.x > A.x + 30) yield* bas(); while ((d.s.durum as string) === 'ucuyor' && d.durum === 'oyun') yield BOS; yield* bekle(tepki() * 0.5); continue; }
      const L = S.sarkaclar.find((q) => Math.abs(q.x - X) < 160), bosluk = X === 5885 && m.x < 5790; if (bosluk) { // lamba sola dönünce davula, oradan karşıya
        const davulda = m.x > 5610, kenar = (davulda ? 5730 : 5560) - m.x, K2 = N.kayiplar.find((q) => q.k.x === 5630)!; if (!davulda && kenar < 26 + pay * 0.5) { const y = sarkacYeri(L!, d.t), y2 = sarkacYeri(L!, d.t + 0.1); if (!K2.var || !(insan ? y.x < 5800 + sasma() * 2 : y2.x < y.x && y.x < 5790)) { yield kenar < 8 ? { ...BOS, sol: true } : BOS; continue; } if (insan) yield* bekle(tepki() * 0.3); }
        if (kenar < 24 + pay * 0.5) { tut = 0.34; pay = sasma() * 0.4; son = davulda ? 5790 : 5630; yield { ...SAG, zipla: true }; continue; } yield SAG; continue; }
      if (m.x < X - 66 || (n.uyanik && m.x < X - 46)) { yield m.x < X - 66 ? SAG : BOS; continue; }
      if (n.uyanik) { yield BOS; continue; }
      if (L && m.x < X - 30) { const gecer = (sn: number) => { const y = sarkacYeri(L, d.t + sn); return Math.hypot(y.x - X, y.y - n.n.y + 62) > L.r + ISIK.nobetPay + 4; }; if (insan ? n.t > 0.12 + r() * 0.4 : ![0, 0.15, 0.3, 0.45, 0.55].every(gecer)) { yield BOS; continue; } if (insan) yield* bekle(tepki() * 0.4); }
      { let q = 0.9; while (m.x < X + 62 && (q -= 1 / 120) > 0 && d.durum === 'oyun') yield SAG; } continue;
    }
    if (d.s.durum === 'ucuyor' || N.getiren) { yield N.getiren && m.x < 5900 ? SAG : BOS; continue; }
    if (d.s.durum === 'yerde' && N.askida < 0) { yield* bekle(tepki() * 0.5); yield* bas(); continue; }
    // --- Yol ---
    const i = rota.findIndex((q) => Math.abs(q.y - m.y) < 4 && m.x > q.x - 14 && m.x < q.x + q.en + 14 && !rota.some((w) => w !== q && w.x > q.x && Math.abs(w.y - m.y) < 4 && m.x > w.x - 14 && m.x < w.x + w.en + 14)), cur = rota[i], h = rota[i + 1]; if (!cur || !h) { yield SAG; continue; }
    if (insan && N.kosuda && cur.x !== basilan) { basilan = cur.x; if (cur.en > 90 && cur.en < 200 && r() < 0.45) { yield* bekle(tepki() * 0.9); if (!m.yerde || d.durum !== 'oyun') continue; } } // yeni bastığı yerde bir an şaşırır
    const sag = cur.x + cur.en, dy = h.y - cur.y, icice = h.x < sag - 20, bosluk = h.x - sag, kenar = sag - m.x; son = h.x;
    if (!icice && bosluk < 14 && dy >= 0 && dy < 160) { yield SAG; continue; }
    if (!icice && bosluk + 16 < atla(dy) * 0.92) { if (kenar < 24 + pay) { if (insan && r() < 0.25) yield* bekle(tepki() * 0.15, SAG); if (!m.yerde) continue; tut = 0.38; pay = sasma() * 0.4; yield { ...SAG, zipla: true }; } else yield SAG; continue; }
    const orta = h.x + h.en / 2, x = Math.max(cur.x + 12, Math.min(sag - 6, orta - atisYolu(dy) + sasma() * 0.8)); if (N.kosuda) { yield SAG; continue; }
    yield* git(x); if (!m.yerde || d.durum !== 'oyun') continue; yield* bekle(tepki() * 0.6); if (d.s.durum === 'basta' && m.yerde) yield* atCik(1, orta);
  }
}
const oyna12 = (d: Dunya) => isikla(d);

// --- 13. bölüm: boşluğa atar, tutan dost onu yukarı fırlatır; aynı kural her dünyada başka bir elle sürer ---
export function* yuksel(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, C = d.cikis!, S = C.s, A = ADA13, insan = b.tepki[0] > 0, tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = () => (r() - 0.5) * 2 * b.sapma;
  const oyunda = () => d.durum === 'oyun' && !C.kurtar, bardaklar = d.b.bardaklar!.filter((q) => q.yon === 'yukari'), Z = S.zincir;
  const bekle = function* (sn: number, g = BOS): Oyna { for (let q = sn; q > 0 && oyunda(); q -= 1 / 120) yield g; }, bas = function* (g = BOS): Oyna { yield { ...g, sapka: true }; yield g; };
  const git = function* (x: number, pay = 7): Oyna { let sure = 0; while (Math.abs(x - m.x) > pay && oyunda() && m.yerde && (sure += 1 / 120) < 5) yield { ...BOS, sag: x > m.x, sol: x < m.x }; let q = 0.3; while (Math.abs(m.vx) > 12 && (q -= 1 / 120) > 0 && oyunda()) yield BOS; };
  /** Havada x'e doğru süzülür, bir yere basana kadar. */
  const suz = function* (x: () => number, zipla = false): Oyna { while (!m.yerde && oyunda() && !d.halka.el && !d.bardak.icinde) yield { ...BOS, sag: x() - m.x > 8, sol: x() - m.x < -8, zipla: zipla && m.vy < 0 }; };
  const uzak = (g: Girdi, e: () => boolean, en = 4) => (function* (): Oyna { for (let q = en; q > 0 && oyunda() && !e(); q -= 1 / 120) yield g; })();
  /** Yerinde zıplar; x verilirse ona doğru. */
  const hop = function* (x?: number): Oyna { yield { ...BOS, zipla: true }; let q = 0.36; while (!m.yerde && oyunda()) yield { ...BOS, zipla: (q -= 1 / 120) > 0, sag: x !== undefined && m.x < x - 6, sol: x !== undefined && m.x > x + 6 }; };
  let son = '', harfDene = 0;
  while (d.durum !== 'bitti') {
    if (d.durum !== 'oyun' || C.kurtar || C.son.hal === 'toplanir') { yield BOS; if (d.durum !== 'oyun') son = ''; continue; }
    if (C.ucus.hal === 'ucar') { // kafeslerin arasından
      const X = S.ucus.x, k = S.ucus.kafesler.filter(([, y]) => y < m.y + 20 && y > m.y - 250).sort((p, q) => q[1] - p[1])[0]; let x = X + 250; if (b.harfler && !d.harfler[5] && m.y < A.dam.y - 560 && m.y > A.dam.y - 860) x = X + 440; else if (k) x = k[0] > X + 240 ? k[0] - 150 : k[0] + 150; if (insan && C.ucus.sersem > -0.3) x = m.x; const e = x + (insan ? sasma() * 0.05 : 0) - m.x; yield { ...BOS, sag: e > 10, sol: e < -10, zipla: !k && !insan }; continue;
    }
    if (C.son.hal === 'hazir') { yield* bekle(0.35 + tepki()); yield* bas(); yield* uzak(BOS, () => C.son.hal === 'isikta'); yield* bekle(tepki()); yield* bas(); continue; }
    if (d.halka.el) { // öne savrulunca bırakır
      const no = d.halka.el.no, ay = d.halka.el.tur === 'dolunay', iyi = () => (ay ? d.halka.iyiAn && m.vx > 118 : d.halka.iyiAn && d.halka.halkalar[no].a > 0.62); yield* uzak(SAG, () => !d.halka.el || iyi(), 6); if (insan) yield* bekle(tepki() * 0.35, SAG); yield { ...SAG, zipla: true }; const hedef = ay ? A.kahve.x + 90 : no ? d.b.dolunaylar![0].x : d.b.halkalar![1].x; while (!m.yerde && !d.halka.el && oyunda()) yield { ...BOS, sag: hedef - m.x > 10, sol: hedef - m.x < -10 }; continue;
    }
    if (m.x > Z.x && m.y < A.tepe.y + 10 && (m.x > A.tepe.x2 - 60 || m.y < A.tepe.y - 20)) { // zincir: at, çık, at, çık
      if (d.s.durum === 'tutuldu') { if (Z.tutanlar[C.zincir.no]?.kim === 'vapur') yield* uzak(BOS, () => C.dostYeri(C.zincir.no).y < Z.tutanlar[C.zincir.no].y - (insan ? 26 : 50), 3); yield* bekle(tepki() * 0.4 + 0.04); yield* bas(); continue; } if (d.s.durum === 'yerde') { yield* bekle(tepki() * 0.5); yield* bas(); yield* suz(() => Z.avuc.x + 78); continue; } if (d.s.durum === 'ucuyor') { yield BOS; continue; }
      const V = C.zincir.no >= 0 ? Z.tutanlar[C.zincir.no].kim : ''; if (m.yerde || m.vy > (V === 'vapur' ? -90 : -160)) { if (insan) yield* bekle(tepki() * 0.5); yield* bas(); yield BOS; if ((d.s.durum as string) === 'basta') yield* suz(() => Z.tutanlar[2].x); continue; } yield BOS; continue;
    }
    if (d.bardak.icinde) { yield BOS; continue; }
    if (!m.yerde) { // bardaklar arasında ve inişte
      const c = m.x > A.kahve.x2 + 10 && m.x < A.kart.x - 200 ? bardaklar.filter((_, i) => i % 2 === 0).find((q) => m.x < q.x + 160 && m.y < q.y + 40) : undefined; if (c) { const e = c.x + (insan ? sasma() * 0.03 : 0) - m.x; yield { ...BOS, sag: e > 7, sol: e < -7 }; continue; } const q = Object.values(A).find((a) => a.x + 40 > m.x) ?? A.tepe; yield { ...BOS, sag: m.x < q.x + 60 }; continue;
    }
    const ustte = d.tasiyan, ad = (Object.entries(A).find(([, a]) => ustte?.tur === 'zemin' && ustte.x === a.x) ?? [''])[0] as keyof typeof A | '', kart = C.kartlar.some((q) => q.yer === ustte), sag = ustte ? ustte.x + ustte.en : 0;
    if (ustte === C.tram.yer) { // çatıda topların üstünden atlar, sonda karşıya
      const T = C.tram; if (T.hal === 'durdu') { if (sag - m.x < 26) { yield { ...SAG, zipla: true }; yield* suz(() => A.ayna.x + 60, true); } else yield SAG; continue; }
      const top = T.toplar.find((q) => q.x > m.x && q.x - m.x < 104 + (insan ? sasma() * 0.5 : 0)); if (top) { if (insan) yield* bekle(tepki() * 0.18); yield* hop(); continue; }
      const H = d.b.harfler[2]; if (T.hal === 'gider' && b.harfler && !d.harfler[2] && Math.abs(m.x - H.x) < 60 && m.y - H.y < 200) { yield* hop(); continue; } const x = T.yer.x + 330; yield { ...BOS, sag: x - m.x > 14, sol: x - m.x < -14 }; continue;
    }
    if (d.yol?.tur === 'kopru') { yield SAG; continue; }
    if (!ustte) { yield SAG; continue; } if (ad !== son) { son = ad; if (ad) harfDene = 0; if (ad && ad !== 'p1' && ad !== 'p2') yield* bekle(tepki() * 0.7); if (!m.yerde) continue; }
    if (kart || ad === 'kart') { // kartları kendi dizer
      const K2 = A.dam, son2 = () => K2.x + 60; if (d.s.durum === 'yerde') { yield* bekle(tepki() * 0.4); const sx = d.s.x; yield* bas(); yield* suz(() => (sx > K2.x ? son2() : sx)); continue; } if (d.s.durum === 'ucuyor') { yield BOS; continue; }
      if (sag > K2.x - 150 && m.y < K2.y + 96) { if (sag - m.x > 24) { yield SAG; continue; } yield { ...SAG, zipla: true }; yield* suz(son2, true); continue; }
      const H = d.b.harfler[4]; if (b.harfler && !d.harfler[4] && harfDene < 2 && Math.abs(m.x - H.x) < 140 && m.y > H.y && m.y - H.y < 190) { harfDene++; yield* hop(H.x); continue; }
      const dik = b.harfler && !d.harfler[4] && harfDene < 2 && m.y > H.y + 130 && m.x > H.x - 100, yon: 1 | -1 = dik && m.x > H.x + 40 ? -1 : 1; yield* git(yon < 0 ? ustte.x + 30 : ad ? (dik ? m.x : sag - 150 + sasma() * 0.5) : Math.min(sag - 18, ustte.x + 66)); if (!m.yerde) continue; yield { ...BOS, zipla: true, sag: yon > 0, sol: yon < 0 }; const v = insan ? -60 - r() * 160 : -40; let ip = 0.4; while (m.vy < v && !m.yerde && (ip -= 1 / 120) > 0) yield { ...BOS, zipla: true }; yield* bas(); yield* uzak(BOS, () => d.s.durum !== 'ucuyor'); if ((d.s.durum as string) === 'yerde') { yield* bekle(tepki() * 0.3); const sx = d.s.x; yield* bas(); yield* suz(() => (sx > K2.x ? son2() : sx)); } continue;
    }
    if (d.s.durum === 'ucuyor') { yield BOS; continue; }
    if (d.s.durum === 'yerde') { yield* bekle(tepki() * 0.4); const sx = d.s.x; yield* bas(); yield* suz(() => sx); continue; }
    const at = function* (x: number): Oyna { yield* git(x); if (!m.yerde || !oyunda()) return; yield* bekle(tepki() * 0.5); yield { ...SAG, sapka: true }; yield BOS; };
    if (ad === 'dip12' || ad === 'kilicli') { // avuç
      if (d.s.durum === 'tutuldu') {
        if (ad === 'dip12') yield* bekle(tepki()); else { const k = C.kapilar[0]; yield* uzak(BOS, () => k.acik && k.kalan > 0.45 && (insan || C.avuc.x > A.kilicli.x2 + 190), 6); yield* bekle(tepki() * 0.35); } yield* bas(); if (ad === 'dip12' && b.harfler && !d.harfler[0]) while (m.vy < -60 && !d.harfler[0] && oyunda()) yield { ...BOS, sol: m.x > 752, sag: m.x < 736 }; yield* suz(() => (ad === 'dip12' ? A.ilk.x + 70 : A.deniz.x + 70)); continue;
      }
      yield* at(sag - 60 + sasma()); continue;
    }
    const simit = ustte.tur === 'kart' && ustte.en === 76; if (ad === 'deniz' || simit) { // simitten simide, vapurun tepesinde çıkar
      if (d.s.durum === 'tutuldu') { yield* uzak(BOS, () => C.gemi.yuk && C.gemi.t > 0.92 + (insan ? sasma() * 0.008 : 0), 9); if (insan) yield* bekle(tepki() * 0.3); yield* bas(); yield* suz(() => A.tezgah.x + 60); continue; }
      if (ustte.x > A.deniz.x2 + 200) { yield* at(ustte.x + 38); continue; } if (sag - m.x > 20) { yield SAG; continue; } yield { ...SAG, zipla: true }; yield* suz(() => (m.x < A.deniz.x2 + 112 + (ad ? 0 : 1e9) && ad ? A.deniz.x2 + 112 : A.deniz.x2 + 264), true); continue;
    }
    if (ad === 'ayna') { yield* at(sag - 30 + sasma() * 0.7); continue; }
    if (ad === 'ayna2') { yield* git(sag - 34 + sasma() * 0.7); const q = d.bardak.liste[2]; yield* uzak(BOS, () => q.y > A.ayna2.y - 70 && !q.kayar && (q.kalan ?? 0) > 0.42, 5); if (insan) yield* bekle(tepki() * 0.4); if (!m.yerde || !oyunda()) continue; yield { ...SAG, sapka: true }; yield BOS; continue; }
    if (ad === 'dam') { if (d.s.durum === 'tutuldu') { yield* bekle(tepki()); yield* bas(); continue; } yield* at(sag - 40 + sasma()); continue; }
    if (ad === 'mendil') { if (sag - m.x > 24 + (insan ? sasma() * 0.4 : 0)) { yield SAG; continue; } yield { ...SAG, zipla: true }; const Y = d.b.yollar!; while (!m.yerde && oyunda()) { const h = Y.find((q, i) => (i === 3 || !(m.vy < 0 && m.y < q.y - 60)) && m.x < q.x2 + 30 && (i === 3 || m.y < q.y + 30)) ?? Y[3], x = h.tur === 'kopru' ? h.x + 70 : (h.x + h.x2) / 2; yield { ...BOS, sag: x - m.x > 7, sol: x - m.x < -7, zipla: true }; } continue; }
    // Kenardan atlar: yaylı kasaya, tramvaya, halkaya, bardağa
    if (sag - m.x > 20 + (insan ? sasma() * 0.3 : 0) || ad === 'tepe') { yield SAG; continue; } if (insan && r() < 0.3) yield* bekle(tepki() * 0.3); if (!m.yerde) continue;
    yield { ...SAG, zipla: true }; if (ad === 'tezgah') yield* suz(() => { const q = S.yaylilar.find(([x, y]) => m.x < x + 40 && m.y < y + 20); return q ? q[0] + 48 : A.durak.x + 70; }, true); else if (ad === 'durak') yield* suz(() => S.tramvay.x + 90, true); else if (ad === 'kahve') yield* suz(() => bardaklar[0].x, true); else if (ad === 'gece') yield* suz(() => d.b.halkalar![0].x, true); else yield* suz(() => (ad === 'ilk' ? A.p1.x + 50 : ad === 'p1' ? A.p2.x + 48 : A.kilicli.x + 50), true);
  }
}
const oyna13 = (d: Dunya) => yuksel(d);

const BOTLAR = [oyna1, oyna1, oyna2, oyna3, oyna4, oyna5, oyna6, oyna7, oyna8, oyna9, oyna10, oyna11, oyna12, oyna13];
/** Orta halli bir oyuncu: geç tepki verir, yerini şaşırır, bazen yanlış anda bırakır. */
const ORTA: Beceri = { tepki: [0.16, 0.5], sapma: 28, erken: 0.1, harfler: true }, INSANLAR: Record<number, typeof tirman> = { 4: tirman, 5: bardakla, 6: halkala, 7: aynala, 8: trenle, 9: bolunen, 10: dalan, 11: kilicla, 12: isikla, 13: yuksel };
/** insan: 0 dışında bir tohum verilirse kusursuz değil, orta halli oyuncu oynar. */
export const oyna = (d: Dunya, bolum = 1, insan = 0) => { let s = insan * 7919; return insan && INSANLAR[bolum] ? INSANLAR[bolum](d, ORTA, () => (s = (s * 16807) % 2147483647) / 2147483647) : (BOTLAR[bolum] ?? oyna1)(d); };
