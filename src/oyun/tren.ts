import type { TrenOlay, TrenSahnesi } from './bolum';
import type { Dunya } from './dunya';
import { ADIM, BOY, EN, KOSU, TREN } from './olcu';

const A = TREN.aralik;

const yaklas = (v: number, hedef: number, adim: number) => (v < hedef ? Math.min(hedef, v + adim) : Math.max(hedef, v - adim));

export interface Engel8 { tur: TrenOlay['tur']; x: number; no: number; /** Makas kolu döndü, bariyere çarpıldı ya da kapı Mualla'yı ezdi. */ oldu: boolean; /** Eldiven'e çarptı. */ tokat: number; /** Eldiven bariyeri kırdı. */ kirik?: boolean }

/** Tramvay yerinde durur; şehir, alçak kapılar, bariyerler ve makaslar ona doğru akar. */
export class Tren {
  /** Tramvayın hızı ve başından beri gittiği yol. */
  v = 0; yol = 0;
  engeller: Engel8[] = [];
  /** Kaçırılan makasta tramvay fren yapar, geri alır. */
  evre: 'dur' | 'gider' | 'fren' | 'geri' | 'bosluk' = 'dur';
  t = 0;
  /** Bariyere çarpınca kısa süre sersemler. */
  sersem = 0;
  /** Alçak evin altında yassıldı: ev geçip kalkana kadar kımıldamaz, yakalanmaz. */
  ezik = 0; private ezikY = 0;
  /** Bu vagondan öncekiler koptu; kay: her vagon ne kadar geride kaldı. */
  kopuk = 0; kay: number[]; private kayHiz: number[];
  /** Basılan kancalar. */
  basildi: boolean[];
  /** Eldiven kopan vagonda kaldı mı, kaçıncı kez geliyor? */
  goturdu = false; tur = 0;
  private oldu: boolean[]; private sendeler = -1;

  constructor(private d: Dunya, readonly s: TrenSahnesi) { this.oldu = s.olaylar.map(() => false); this.basildi = s.kancalar.map(() => false); this.kay = s.vagonlar.map(() => 0); this.kayHiz = [...this.kay]; }

  sifirla() {
    const bas = this.d.b.bayraklar[this.d.bayrak].x; this.kay.forEach((k, i) => this.kaydir(i, -k)); this.kay.fill(0); this.kayHiz.fill(0); this.kopuk = 0; this.engeller = []; this.sersem = this.t = this.ezik = 0; this.goturdu = false;
    this.oldu = this.s.olaylar.map((o) => o.x < bas); this.basildi = this.s.kancalar.map((n) => this.kanca(n) < bas); this.tur = Math.max(0, this.s.gelisler.filter((x) => x < bas - 60).length - 1);
    this.evre = this.d.bayrak ? 'gider' : 'dur'; this.v = this.d.bayrak ? this.hedefHiz : 0;
  }

  get hedefHiz() { let h = this.s.hizlar[0][1]; for (const [x, v] of this.s.hizlar) if (this.d.m.x >= x) h = v; return h; }
  /** Kanca pedalının yeri: vagonun arka ucundan biraz içeride. */
  kanca(n: number) { return this.s.vagonlar[n].x + TREN.kanca; }
  /** Vagonun ve ondan sonraki aralığın kenarları; kopmuşsa kaymış yeri. */
  vagonX(n: number) { return this.s.vagonlar[n].x - this.kay[n]; }
  vagonda(x: number) { let n = 0; this.s.vagonlar.forEach((_, i) => { if (x >= this.vagonX(i) - 12) n = i; }); return n; }
  /** Kovalanırken kancanın olduğu vagona konmuş: şapka buradan arkaya atılır. */
  get arkaya() { const { m, e, s } = this.d; return e.durum === 'kovala' && s.durum === 'basta' && m.y < TREN.cati + 6 ? this.s.kancalar.findIndex((n, i) => !this.basildi[i] && m.x > this.s.vagonlar[n].x - 12 && m.x < this.kanca(n) + 10) : -1; }
  /** Alçak ev Mualla'ya yaklaşırken Eldiven çekinir, geriden gelir. */
  get cekinir() { return this.engeller.some((k) => k.tur === 'kapi' && k.x > this.d.m.x - 60 && k.x - this.d.m.x < 420); }
  /** Eldiven şu an gelebilir mi? */
  get gelir() { const x = this.s.gelisler[this.tur]; return !this.goturdu && x !== undefined && this.d.m.x >= x && this.evre !== 'bosluk'; }

  /** Kopan vagonlar ve üstündekiler geride kalır. */
  private kaydir(n: number, dx: number) { if (!dx) return; for (const y of this.d.yerler) if (y.vagon === n) y.x -= dx; for (const k of this.d.yollar) if (k.vagon === n) { k.x -= dx; k.x2 -= dx; } }
  /** n'den önceki vagonları ayırır. */
  private kopar(n: number) { if (n <= this.kopuk) return false; this.kopuk = n; return true; }

  /** Hareketten önce: hız, engeller, kopan vagonlar. */
  once() {
    const { d } = this, { m, e, s } = d; this.t += ADIM; this.sersem -= ADIM; this.ezik -= ADIM; if (d.durum === 'bitti') return;
    if (this.evre === 'dur') { if (m.x > this.d.b.bayraklar[0].x + 70 || this.t > 2.2) { this.gec('gider'); d.duyur('kalkti'); } }
    else if (this.evre === 'gider' || this.evre === 'bosluk') this.v = yaklas(this.v, this.evre === 'bosluk' ? TREN.sonHiz : this.hedefHiz, (this.v < 0 ? 520 : 150) * ADIM);
    else if (this.evre === 'fren') { this.v = yaklas(this.v, 0, 620 * ADIM); if (this.v <= 0 && this.t > 0.7) this.gec('geri'); }
    else { this.v = yaklas(this.v, -TREN.geri, 900 * ADIM); const k = this.engeller.find((q) => q.tur === 'makas' && !q.oldu); if (!k || k.x > m.x + 400) this.gec('gider'); }
    this.yol += this.v * ADIM;
    if (this.evre === 'gider') this.s.olaylar.forEach((o, i) => { if (!this.oldu[i] && m.x >= o.x) { this.oldu[i] = true; this.engeller.push({ tur: o.tur, x: m.x + o.uzak, no: i, oldu: false, tokat: 0 }); d.duyur(o.tur === 'kapi' ? 'kapiGeliyor' : o.tur === 'makas' ? 'makasGeliyor' : 'bariyerGeliyor'); } });
    for (const k of this.engeller) k.x -= this.v * ADIM;
    this.engeller = this.engeller.filter((k) => k.x > m.x - 1100);
    // Eldiven üstünden geçtiği vagonu söker.
    if (e.durum === 'kovala' && !this.goturdu) { const n = this.vagonda(e.x - 30); if (n < this.vagonda(m.x) && this.s.vagonlar[n].tur !== 'salon' && this.kopar(n)) d.duyur('sokuldu'); }
    for (let n = 0; n < this.kopuk; n++) if (this.kay[n] < 1700) {
      this.kayHiz[n] = Math.min(this.v, this.kayHiz[n] + (this.goturdu && n === this.kopuk - 1 ? 240 : 170) * ADIM); const dx = this.kayHiz[n] * ADIM; this.kay[n] += dx; this.kaydir(n, dx);
      if (d.tasiyan?.vagon === n && m.yerde) m.x -= dx; if (s.durum === 'yerde' && d.sapkaTasiyan?.vagon === n) s.x -= dx;
      if (this.goturdu && n === this.kopuk - 1) { e.x -= dx; if (this.kay[n] > 60 && s.durum !== 'basta') d.sapkaDon(); if (this.kay[n] > 780) { e.durum = 'yok'; this.goturdu = false; this.tur++; } }
    }
    if (this.kopuk && d.durum === 'oyun' && m.x < this.s.vagonlar[this.kopuk].x - 330) d.ikizDustu();
  }
  private gec(e: Tren['evre']) { this.evre = e; this.t = 0; }

  /** Mualla'nın altındaki yüzey; boşluktaysa en yakın çatının kenarına alınır. */
  private yasla() {
    const { m, yerler, yollar } = this.d, bul = (x: number) => Math.min(...yerler.filter((y) => x > y.x && x < y.x + y.en && y.y >= m.y - 8).map((y) => y.y), ...yollar.filter((y) => y.vagon !== undefined && x >= y.x - 1 && x <= y.x2 + 1 && y.y >= m.y - 8).map((y) => y.y));
    let y = bul(m.x); if (y > 900) { const n = this.vagonda(m.x), son = this.vagonX(n) + this.s.vagonlar[n].en, ileri = n + 1 < this.s.vagonlar.length && m.x - son > this.vagonX(n + 1) - m.x; m.x = ileri ? this.vagonX(n + 1) + 18 : Math.min(m.x, son - 18); y = bul(m.x); }
    return y;
  }
  /** Hareketten sonra: alçak ev yassıltır, bariyer çarpar, pedal kancayı çözer. */
  sonra() {
    const { d } = this, { m, e } = d; if (d.durum !== 'oyun') return;
    if (this.ezik > 0) { m.vx = m.vy = 0; m.y = this.ezikY; m.yerde = true; }
    for (const k of this.engeller) {
      const dx = k.x - m.x;
      if (k.tur === 'kapi') {
        const pay = TREN.kapi / 2 + EN / 2;
        if (k.oldu && Math.abs(dx) < pay + 6 && this.ezik > 0) this.ezik = TREN.kalkis; // ev geçene kadar yerde yatar
        else if (Math.abs(dx) < pay && m.y - BOY < TREN.kapiAlt && m.y > TREN.kapiUst) {
          if (m.y > TREN.cati + 42) { m.y = TREN.kapiAlt + BOY; m.vy = Math.max(0, m.vy); } // aralıktan zıplayan, kapının altına başını vurur
          else if (this.yasla() > TREN.cati + 42) { m.vx = 0; m.vy = Math.max(m.vy, 420); } // aralığın üstündeyse aşağı bastırılır
          else { this.ezikY = this.yasla(); m.y = this.ezikY; m.vx = m.vy = 0; m.yerde = true; this.ezik = TREN.kalkis; if (!k.oldu) { k.oldu = true; d.duyur('ezildi'); } }
        }
        if (d.s.durum !== 'basta' && Math.abs(k.x - d.s.x) < TREN.kapi / 2 && d.s.y - 14 < TREN.kapiAlt) d.sapkaDon();
        if ((e.durum === 'kovala' || e.durum === 'oyalanir') && !this.goturdu && k.tokat < 1.15 && k.x - e.x < TREN.kapi / 2 + 50 && k.x - e.x > -40) { if (!k.tokat) d.duyur('tokat'); k.tokat += ADIM; e.x = k.x - TREN.kapi / 2 - 50; if (e.durum === 'oyalanir') { d.sapkaDon(); e.durum = 'kovala'; } }
      } else if (k.tur === 'bariyer') {
        if (!k.kirik && e.durum === 'kovala' && Math.abs(k.x - e.x) < 34 && k.x < m.x - 40) { k.kirik = k.oldu = true; d.duyur('kirildi'); }
        if (!k.oldu && this.ezik <= 0 && Math.abs(dx) < TREN.kol + EN / 2 && m.y > TREN.kolUst + 2 && m.y - BOY < TREN.kolAlt) { k.oldu = true; const n = this.vagonda(m.x), son = this.vagonX(n) + this.s.vagonlar[n].en; this.sendeler = m.x < son ? n : -1; m.vx = m.x > son + A / 2 ? 220 : -250; m.vy = -230; m.yerde = false; this.sersem = TREN.sersem; d.duyur('bariyereCarpti'); }
      } else if (!k.oldu && this.evre === 'gider' && dx < -50) { this.gec('fren'); d.duyur('frenledi'); d.sapkaDon(); } // ikinci denemede şapka elde olsun
    }
    this.s.kancalar.forEach((n, i) => {
      if (this.basildi[i] || !m.yerde || Math.abs(m.x - this.kanca(n)) > 16) return;
      this.basildi[i] = true; this.kopar(n);
      this.goturdu = e.durum === 'oyalanir' || (d.s.durum !== 'basta' && e.durum === 'kovala' && e.x < this.s.vagonlar[n].x - TREN.aralik); if (this.goturdu) e.durum = 'oyalanir'; d.duyur(this.goturdu ? 'kancaAldi' : 'kancaCozuldu');
    });
    if (this.sersem > 0 && this.sendeler >= 0) { const x = this.vagonX(this.sendeler); m.x = Math.max(x + 16, Math.min(x + this.s.vagonlar[this.sendeler].en - 16, m.x)); } // çarpan, çatıdan aşağı savrulmaz
    const son = this.s.vagonlar.at(-1)!; m.x = Math.min(m.x, son.x + son.en - 34); if (this.evre === 'bosluk') m.x = Math.max(m.x, son.x + 130);
    if (this.evre === 'gider' && m.x > this.s.son) { this.gec('bosluk'); this.kopar(this.s.vagonlar.length - 1); d.duyur('rayBitti'); }
    if (this.evre === 'bosluk' && ((!m.yerde && this.t > TREN.sonErken) || this.t > TREN.sonBekle)) d.bitir();
  }

  /** Uçan ya da çatıda duran şapka makas koluna değerse kol döner. */
  sapka() {
    const { s } = this.d; if (s.durum !== 'ucuyor' && s.durum !== 'yerde') return;
    for (const k of this.engeller) if (k.tur === 'makas' && !k.oldu && Math.abs(k.x - s.x) < 44 && s.y > TREN.makasUst && s.y - 18 < TREN.makasAlt) { k.oldu = true; this.d.duyur('makasDondu'); this.d.sapkaDon(false); if (this.evre !== 'gider') this.gec('gider'); }
  }
  /** Son kovalamaca: Eldiven daha hızlı ve daha yakın. */
  get sonKovala() { return this.tur >= 2 || this.d.m.x > this.s.gelisler[2]; }
  /** Koşan Mualla ile engelin buluşmasına kalan süre. */
  sure(k: Engel8) { return (k.x - this.d.m.x) / Math.max(60, this.v + KOSU); }
}
