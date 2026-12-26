import { GOK } from './olcu';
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
const ROTA8: [number, number, ('s' | 'i')?][] = [[870, 420], [1390, 380], [1750, 400], [2025, 90, 's'], [2280, 180], [2708, 300], [2945, 150, 's'], [3240, 250], [3680, 420], [4380, 130], [5520, 60], [6490, 200], [6940, 250], [7410, 440], [8320, 440, 'i'], [8630, 90, 's'], [8950, 150], [9830, 130], [10230, 120], [10590, 500], [10715, 240, 's'], [11168, 380], [11640, 440]];
/** 8. bölüm: süzülür, uzaksa şapkasını havaya koyup basamak yapar, sütunda yükselir, Poyraz'ın susmasını bekler, provada ışıkları izler. */
export function* suzul(d: Dunya, b: Beceri = USTA, r: () => number = () => 0.5): Oyna {
  const m = d.m, s = d.s, K = d.gok, oyunda = () => d.durum === 'oyun', tepki = () => b.tepki[0] + r() * (b.tepki[1] - b.tepki[0]), sasma = (k = 1) => (r() - 0.5) * 2 * b.sapma * k;
  const yon = (x: number, pay = 7) => ({ sag: x - m.x > pay, sol: x - m.x < -pay }), yeri = (x: number, y: number) => d.yerler.find((q) => q.y === y && x > q.x - 2 && x < q.x + q.en + 2);
  function* bekle(sn: number): Oyna { for (let t = 0; t < sn && oyunda(); t += 1 / 120) yield K.ustunde >= 0 || m.yerde ? BOS : { ...BOS, zipla: true }; }
  /** Havadayken hedefe süzülür; yetişemeyecekse şapkayı koyup üstüne basar. */
  function* var_(hx: number, y: number, en: number): Oyna {
    const q = yeri(hx, y), pay = Math.min(46, en / 2 - 6), x = q ? Math.max(q.x + pay, Math.min(q.x + q.en - pay, m.x)) : hx; en = 2 * pay;
    const sap = sasma(0.8); let atildi = false, t = 0, bekleme = tepki() * 0.5;
    while (oyunda() && !m.yerde && t < 12 && (q || m.x < x + 30)) {
      t += 1 / 120; const u = Math.abs(x - m.x) - en / 2, dus = y - m.y, sure = m.vy < 0 ? -m.vy / 800 + 0.25 : 0, kalan = sure + Math.max(0, dus + (m.vy < 0 ? (m.vy * m.vy) / 1600 : 0)) / 134, yeter = u < kalan * 266 && !(dus < -8 && m.vy > -250 && (m.vy * m.vy) / 1600 < -dus) && !K.s!.poyrazlar.some((p, i) => m.x > p.x0 - 60 && m.x < p.x1 && K.poyraz(i) > 0.2 && u > 60);
      if (s.durum === 'havada' || s.durum === 'ucuyor') { const ust = m.y < s.y - 2 || m.vy < -60; yield { ...yon(s.x + sap * 0.4, 5), zipla: Math.abs(s.x - m.x) > 26 || m.vy < 0 || !ust, sapka: false }; if (!ust && m.vy > 0 && s.durum === 'havada') { yield { ...BOS, sapka: true }; yield BOS; } continue; }
      if (!yeter && !atildi && q && d.sapkaHazir && t > 0.1 + bekleme * 0.4) { const g = yon(x, 1); yield { ...g, zipla: true, sapka: false }; yield { ...g, zipla: true, sapka: true }; atildi = true; continue; }
      if (!q) { yield { ...BOS, sag: x - m.x > 8 && (x - m.x) / 262 > (y - 30 - m.y) / 370, zipla: m.vy < 0 || m.y > y - 50 }; if (m.y > y - 40 && Math.abs(m.x - x) < 26) return; continue; }
      if (m.y > y + 24 && m.vy > 0 && !d.sapkaHazir) { const l = K.s!.lodoslar.filter((o) => Math.abs(o.x + o.en / 2 - m.x) < ((o.y1 - m.y) / GOK.suzul) * GOK.kosu).sort((p, o) => Math.abs(p.x - m.x) - Math.abs(o.x - m.x))[0]; if (!l) { yield BOS; continue; } if (K.lodosta(m.x, m.y)) { while (oyunda() && !m.yerde && m.y > l.y0 + 14) yield { ...yon(l.x + l.en / 2, 16), zipla: true, sapka: false }; return; } yield { ...yon(l.x + l.en / 2, 12), zipla: true, sapka: false }; continue; } // kaçırdıysa en yakın lodosa ya da buluta döner
      const hrf = d.b.harfler.find((h, i) => !d.harfler[i] && h.x - m.x > 0 && h.x - m.x < 300 && m.x + 60 < x); if (hrf && b.harfler && m.vy > 0 && m.y - 30 + (hrf.x - m.x) * 0.46 < hrf.y - 14) { yield { ...yon(x), zipla: false, sapka: false }; continue; } // harfin yüksekliğine kadar bırakır kendini
      const tepede = Math.abs(x + sap - m.x) < Math.max(10, en / 2 - 24); yield { ...yon(x + sap, Math.max(8, en / 2 - 24)), zipla: m.vy < 0 || !tepede || m.y > y - 30, sapka: false };
    }
  }
  let son = -1;
  for (let i = 0; i < ROTA8.length && d.durum !== 'bitti'; ) {
    if (!oyunda() || d.t === son) { yield BOS; if (!oyunda()) continue; } son = d.t;
    if (m.yerde && K.ustunde < 0) { let k = i; while (k > 0 && ROTA8[k - 1][0] > m.x + 130) k--; while (k < ROTA8.length - 1 && ROTA8[k][0] < m.x - 60) k++; i = k; } // düşen, lambadan sonraki yere yeniden bakar
    if (m.yerde && m.y > 600 && K.ustunde < 0) { // alttaki buluta inen, en yakın lodosla geri çıkar
      const l = K.s!.lodoslar.reduce((p, q) => (Math.abs(q.x + q.en / 2 - m.x) < Math.abs(p.x + p.en / 2 - m.x) ? q : p)), lx = l.x + l.en / 2; while (oyunda() && m.yerde && Math.abs(m.x - lx) > 12) yield { ...BOS, ...yon(lx) }; yield { ...BOS, zipla: true }; while (oyunda() && m.y > l.y0 + 14 && !(m.yerde && m.y < 600)) yield { ...yon(lx, 16), zipla: true, sapka: false };
      const w = K.s!.poyrazlar.findIndex((q) => q.x0 > m.x && q.x0 - m.x < 260); while (oyunda() && !m.yerde && w >= 0 && (K.poyraz(w) > 0 || d.t % (K.s!.poyrazlar[w].dinlen + K.s!.poyrazlar[w].ufle) > 0.5)) yield { ...yon(lx, 16), zipla: m.y > l.y0 + 30, sapka: false }; continue; // sütunda oturup rüzgârın susmasını bekler
    }
    const [x, y, tur] = ROTA8[i];
    if (tur === 'i') { while (oyunda() && m.x < x) yield { ...BOS, sag: true }; i++; continue; }
    if (m.yerde && K.ustunde < 0 && yeri(m.x, m.y) === yeri(x, y) && yeri(x, y)) { i++; continue; }
    if (tur === 's') {
      if (m.yerde) { const q = yeri(m.x, m.y); while (oyunda() && q && m.yerde && m.x < q.x + q.en - 16 && K.ustunde < 0) yield { ...BOS, sag: true }; yield { ...BOS, sag: true, zipla: true }; }
      let t = 0; while (oyunda() && t < 9 && !(K.lodosta(m.x, m.y) || (Math.abs(m.x - x) < 40 && m.y < y + 60)) && !(m.yerde && t > 0.2)) { t += 1 / 120; yield { ...yon(x), zipla: true, sapka: false }; } if (m.yerde) continue;
      while (oyunda() && m.y > y + 34 && t < 14) { t += 1 / 120; yield { ...yon(x + sasma(0.2), 20), zipla: true, sapka: false }; } i++; const [hx, hy, ht] = ROTA8[i] ?? [m.x, m.y, undefined]; if (!ht) { yield* var_(hx, hy, yeri(hx, hy)?.en ?? 80); } continue;
    }
    if (m.yerde) {
      const q = K.ustunde >= 0 ? undefined : yeri(m.x, m.y), kenar = q ? q.x + q.en - 14 + Math.min(0, sasma(0.6)) : m.x;
      if (q && m.x < kenar && x > q.x + q.en) { yield { ...BOS, sag: true }; continue; }
      const p = K.s!.poyrazlar.findIndex((w) => x > w.x0 && m.x < w.x1); if (p >= 0 && K.poyraz(p) > 0) { yield BOS; continue; }
      if (K.ustunde >= 0) yield* bekle(tepki() * 0.5); yield { ...yon(x), zipla: true, sapka: false };
    }
    yield* var_(x, y, yeri(x, y)?.en ?? 60);
    if (!yeri(x, y)) i++;
  }
  // Prova
  while (d.durum !== 'bitti') {
    if (d.t === son) yield BOS; son = d.t; const h = K.isik, sonuncu = K.sonNumara; if (oyunda() && K.prova.tur < 0) { yield { ...BOS, sag: true }; continue; } if (!oyunda() || !h) { yield m.yerde ? BOS : { ...BOS, zipla: true }; continue; }
    const [x, y] = h, ayak = y + 32;
    if (K.kart) { // kartın karşısına geçer; kart yüksekse zıplayıp atar
      if (s.durum !== 'basta' || !m.yerde) { yield BOS; continue; }
      const hx = x - (x > 11860 ? 1 : -1) * 200 + sasma(0.6); let t = 0; while (oyunda() && Math.abs(m.x - hx) > 40 && t < 2) { t += 1 / 120; yield yonlu(hx); } if ((x - m.x) * m.yon < 0) yield { ...BOS, ...yon(x, 0) };
      yield* bekle(tepki() * 0.4); if (!K.menzilde) { yield { ...yon(x), zipla: true, sapka: false }; for (t = 0; t < 1.6 && oyunda() && !K.menzilde && (!m.yerde || t < 0.1); t += 1 / 120) yield { ...BOS, zipla: m.vy < 0 }; if (!m.yerde) for (t = tepki() * 0.2; t > 0; t -= 1 / 120) yield { ...BOS, zipla: true }; }
      yield BOS; yield { ...BOS, sapka: true }; yield BOS; continue;
    }
    if (m.yerde) {
      if (sonuncu && K.ustunde >= 0 && m.y < K.s!.prova!.yuksek) { yield BOS; continue; }
      if (K.ustunde < 0 && Math.abs(m.x - x) > 170 && m.y > 400) { yield yonlu(x); continue; } yield* bekle(tepki() * 0.4); yield { ...yon(x), zipla: true, sapka: false };
    }
    let t = 0, at = false; while (oyunda() && !m.yerde && K.isik === h && t < 6) {
      t += 1 / 120; const yukari = m.y - ayak, erisir = yukari < 30 || (m.vy < 0 && (m.vy * m.vy) / 1600 > yukari - 40);
      if (s.durum === 'havada' || s.durum === 'ucuyor') { const alt = m.vy > 0 && m.y > s.y + 4; yield { ...yon(s.x, 5), zipla: true, sapka: false }; if (alt && s.durum === 'havada') { yield { ...BOS, sapka: true }; yield BOS; } continue; }
      if ((!erisir || (sonuncu && t > 0.12)) && !at && d.sapkaHazir && t > 0.08) { const g = m.x > x ? { ...BOS, sol: true, zipla: true } : { ...BOS, sag: true, zipla: true }; yield g; yield { ...g, sapka: true }; at = true; continue; }
      yield { ...yon(x, 10), zipla: m.vy < 0 || m.y < ayak + 10, sapka: false };
    }
  }
  function yonlu(x: number): Girdi { return { ...BOS, ...yon(x) }; }
}
const oyna8 = (d: Dunya) => suzul(d);

const BOTLAR = [oyna1, oyna1, oyna2, oyna3, oyna4, oyna5, oyna6, oyna7, oyna8];
/** Orta halli bir oyuncu: geç tepki verir, yerini şaşırır, bazen yanlış anda bırakır. */
const ORTA: Beceri = { tepki: [0.16, 0.5], sapma: 28, erken: 0.1, harfler: true }, INSANLAR: Record<number, typeof tirman> = { 4: tirman, 5: bardakla, 6: halkala, 7: aynala, 8: suzul };
/** insan: 0 dışında bir tohum verilirse kusursuz değil, orta halli oyuncu oynar. */
export const oyna = (d: Dunya, bolum = 1, insan = 0) => { let s = insan * 7919; return insan && INSANLAR[bolum] ? INSANLAR[bolum](d, ORTA, () => (s = (s * 16807) % 2147483647) / 2147483647) : (BOTLAR[bolum] ?? oyna1)(d); };
