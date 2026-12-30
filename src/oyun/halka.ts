import type { Dolunay, Halka } from './bolum';
import type { Dunya, Girdi } from './dunya';
import { ADIM, BOY, DOLUNAY, HALKA } from './olcu';

const { sin, cos, abs, sign, hypot, asin, atan2, acos, max, min } = Math;
const sinirla = (v: number, a: number, b: number) => max(a, min(b, v));

/** Bir halkanın o anki hali. a: düşeyden açı (sağa artı), w: açısal hız, x/y: asılı olduğu yıldız (telde kayarken yürür), ip: tutulan yere uzunluk. */
export interface HalkaDurum { h: Halka; x: number; y: number; ip: number; a: number; w: number; kilitli: boolean; /** Eldiven ayıralı beri geçen süre. */ acildi: number; /** Telde ne kadar gitti, 0-1; hız. */ u: number; hiz: number; /** Az önce bırakıldıysa yeniden tutulmaz. */ bekle: number; /** Son tutuluş ya da bırakılıştan beri. */ t: number }
export interface DolunayDurum { d: Dolunay; /** Dönüşü. */ a: number; bekle: number; t: number }
/** Mualla'nın ya da şapkanın tutunduğu yer. fi: dolunayda, dönüşe göre sabit açı. */
export interface Tutunma { tur: 'halka' | 'dolunay'; no: number; fi: number; t: number }

/** Yıldızlara asılı halkalar ve dolunaylar: tutunan sallanır, doğru anda bırakan uçar; şapka da takılır. */
export class Halkalar {
  halkalar: HalkaDurum[];
  dolunaylar: DolunayDurum[];
  /** Mualla'nın elindeki. */
  el?: Tutunma;
  /** Şapkanın takılı olduğu. */
  sapkada?: Tutunma;
  /** Yere basmadan üst üste kaç halka? Sesler buna göre yükselir. */
  seri = 0;
  /** Bırakılınca ne kadar iyi savruldu: 0-1. */
  savrulma = 0;
  private kayma = { x: 0, y: 0 };
  /** Az erken basıldı: öne savrulunca kendiliğinden bırakılır. */
  private niyet = 0;
  private basiliYon = 0;
  /** Aydan bırakılalı beri geçen süre: öbür ayın kenarı daha kolay yakalanır. */
  private aydan = 9;
  constructor(private d: Dunya, halkalar: Halka[] = [], dolunaylar: Dolunay[] = []) {
    this.halkalar = halkalar.map((h) => ({ h, x: h.x, y: h.y, ip: h.ip, a: 0, w: 0, kilitli: !!h.kilit, acildi: 9, u: 0, hiz: 0, bekle: 0, t: 9 }));
    this.dolunaylar = dolunaylar.map((q) => ({ d: q, a: 0, bekle: 0, t: 9 }));
  }
  get var() { return this.halkalar.length > 0; }
  sifirla() {
    this.el = this.sapkada = undefined; this.seri = 0; this.aydan = 9;
    // Eldiven'in ayırdığı halka, geçildiyse açık kalır.
    for (const q of this.halkalar) Object.assign(q, { ...(q.kilitli || !q.h.kilit ? { x: q.h.x, y: q.h.y } : {}), a: 0, w: 0, u: 0, hiz: 0, bekle: 0, t: 9 });
  }

  /** Tutulan yer. */
  yer(k: Tutunma) {
    if (k.tur === 'dolunay') { const q = this.dolunaylar[k.no], f = q.a + k.fi; return { x: q.d.x + q.d.r * cos(f), y: q.d.y + q.d.r * sin(f) }; }
    const q = this.halkalar[k.no]; return { x: q.x + q.ip * sin(q.a), y: q.y + q.ip * cos(q.a) };
  }
  /** Gövdenin elin altında durduğu yer: savrulurken biraz geride kalır. */
  private govde(k: Tutunma) {
    const e = this.yer(k); let e2 = 0; if (k.tur === 'halka') e2 = this.halkalar[k.no].a * 0.55; else { const q = this.dolunaylar[k.no], f = q.a + k.fi; e2 = -cos(f) * 0.5; }
    return { x: e.x + HALKA.aski * sin(e2), y: e.y + HALKA.aski * cos(e2), egik: e2 };
  }
  /** Mualla'nın eğikliği (radyan). */
  get egik() { return this.el ? this.govde(this.el).egik : 0; }

  /** Halkalar kendi başına salınır; dolunaylar hep döner. */
  salin() {
    for (const [i, q] of this.halkalar.entries()) {
      q.t += ADIM; q.bekle -= ADIM; q.acildi += ADIM; const tutuldu = this.el?.tur === 'halka' && this.el.no === i;
      if (!q.kilitli && q.h.kilit) { const k = q.h.kilit, u = min(1, q.acildi / HALKA.asma), e = u * u * (3 - 2 * u); q.x = q.h.x + (k.x - q.h.x) * e; q.y = q.h.y + (k.y - q.h.y) * e; q.ip = q.h.ip + (k.ip - q.h.ip) * e; }
      if (tutuldu) continue;
      q.w += (-(HALKA.g / q.ip) * sin(q.a) - 1.5 * q.w) * ADIM; q.a += q.w * ADIM;
      if (q.h.tel && q.u > 0 && q.t > HALKA.telDonus && !(this.sapkada?.tur === 'halka' && this.sapkada.no === i)) { q.u = max(0, q.u - (HALKA.telGeri / this.telBoyu(q)) * ADIM); this.teleKoy(q); }
    }
    this.aydan += ADIM; for (const q of this.dolunaylar) { q.a += q.d.hiz * ADIM; q.bekle -= ADIM; q.t += ADIM; }
  }
  private telBoyu(q: HalkaDurum) { return hypot(q.h.tel!.x - q.h.x, q.h.tel!.y - q.h.y); }
  private teleKoy(q: HalkaDurum) { q.x = q.h.x + (q.h.tel!.x - q.h.x) * q.u; q.y = q.h.y + (q.h.tel!.y - q.h.y) * q.u; }

  /** Havadaki Mualla'nın eli bir halkaya değerse tutunur. */
  yokla() {
    const { m, durum } = this.d; if (this.el || durum !== 'oyun') return; if (m.yerde) { this.seri = 0; return; }
    const x = m.x, y = m.y - HALKA.aski;
    for (const [i, q] of this.halkalar.entries()) { if (q.bekle > 0) continue; const e = this.yer({ tur: 'halka', no: i, fi: 0, t: 0 }); if (abs(x - e.x) < HALKA.tutYan && y - e.y > -HALKA.tutUst && y - e.y < HALKA.tutAlt) return this.tut({ tur: 'halka', no: i, fi: 0, t: 0 }); }
    for (const [i, q] of this.dolunaylar.entries()) { if (q.bekle > 0) continue; const u = hypot(x - q.d.x, y - q.d.y); if (abs(u - q.d.r) < (this.aydan < 1.4 ? DOLUNAY.genis : DOLUNAY.pay)) return this.tut({ tur: 'dolunay', no: i, fi: atan2(y - q.d.y, x - q.d.x) - q.a, t: 0 }); }
  }

  tut(k: Tutunma, sapkadan = false) {
    const { m } = this.d, once = { x: m.x, y: m.y }; this.el = k; k.t = 0; this.niyet = 0; this.seri++;
    if (k.tur === 'halka') {
      const q = this.halkalar[k.no], yon = sign(m.vx) || m.yon; q.t = 0;
      if (!sapkadan) q.a = asin(sinirla((m.x - q.x) / q.ip, -0.7, 0.7));
      q.w = yon * (sapkadan ? HALKA.sapkaHizi : max(HALKA.enAzHiz, abs(m.vx * cos(q.a) - m.vy * sin(q.a)) * 0.85 / q.ip));
    } else this.dolunaylar[k.no].t = 0;
    const g = this.govde(k); this.kayma = sapkadan ? { x: 0, y: 0 } : { x: once.x - g.x, y: once.y - g.y };
    this.d.havalandir(); this.d.duyur('tuttu'); this.yerlestir(0, 0);
  }
  private yerlestir(vx: number, vy: number) { const g = this.govde(this.el!), m = this.d.m; m.x = g.x + this.kayma.x; m.y = g.y + this.kayma.y; m.vx = vx; m.vy = vy; m.yerde = false; }

  /** Bir adım sallanır. Zıpla bırakır. */
  sallan(g: Girdi, zipla: boolean) {
    const k = this.el!, m = this.d.m, yon = (g.sag ? 1 : 0) - (g.sol ? 1 : 0), sonum = Math.exp(-ADIM * 11); k.t += ADIM; if (yon) m.yon = yon; this.kayma.x *= sonum; this.kayma.y *= sonum;
    if (k.tur === 'dolunay') { const q = this.dolunaylar[k.no], f = q.a + k.fi, v = q.d.hiz * q.d.r; this.yerlestir(-sin(f) * v, cos(f) * v); if (this.niyet > 0 && ((this.niyet -= ADIM) <= 0 || this.iyiAn)) return this.birak(); if (zipla && k.t > HALKA.enAz) { if (!this.iyiAn && cos(f) * v < 0) this.niyet = DOLUNAY.niyet; else this.birak(); } return; }
    const q = this.halkalar[k.no];
    if (q.h.tel && q.u < 1) { // telde kayar: hızlanır, gövde geride kalır; sonunda öne savrulur
      const boy = this.telBoyu(q), dx = (q.h.tel.x - q.h.x) / boy, dy = (q.h.tel.y - q.h.y) / boy; q.hiz = min(HALKA.telHiz, q.hiz + HALKA.telIvme * ADIM); q.u = min(1, q.u + (q.hiz / boy) * ADIM); this.teleKoy(q);
      q.w += (-(HALKA.g / q.ip) * sin(q.a + 0.32 * sign(dx)) - 3 * q.w) * ADIM; q.a += q.w * ADIM; this.yerlestir(q.hiz * dx, q.hiz * dy);
      if (q.u >= 1) { q.w = sign(dx) * HALKA.telSavur; q.hiz = 0; this.d.duyur('telBitti'); } else if (zipla && k.t > HALKA.enAz) this.birak();
      return;
    }
    const e = q.w * q.w / 2 - (HALKA.g / q.ip) * cos(q.a), genlik = acos(sinirla(-e * q.ip / HALKA.g, -1, 1)), s = sign(q.w) || m.yon;
    const hedef = q.kilitli ? 0.14 : yon === s ? HALKA.buyuk : yon ? max(HALKA.olagan, genlik) : HALKA.olagan;
    q.w += (-(HALKA.g / q.ip) * sin(q.a) + s * HALKA.guc * (hedef - genlik)) * ADIM; q.a += q.w * ADIM;
    const v = q.w * (q.ip + HALKA.aski * 0.5); this.yerlestir(v * cos(q.a), -v * sin(q.a));
    this.basiliYon = yon; const on = q.a * yon;
    if (zipla && k.t > HALKA.enAz) { if (yon && q.w * yon > 0 && on < HALKA.onde && on > -0.6 && !q.kilitli) this.niyet = HALKA.niyet; else return this.birak(); }
    if (this.niyet > 0) { this.niyet -= ADIM; if (on > HALKA.onde || this.niyet <= 0 || !yon) this.birak(); }
  }
  /** Bırakmak için en güzel an mı? Halka bunu ışıldayarak gösterir. */
  get iyiAn() { const k = this.el; if (!k) return false; if (k.tur === 'halka') { const q = this.halkalar[k.no]; return !q.kilitli && !(q.h.tel && q.u < 1) && q.a * this.d.m.yon > HALKA.onde; } const o = this.dolunaylar[k.no].d, y = this.yer(k); return y.y < o.y - o.r * 0.62 && (y.x - o.x) * sign(o.hiz) < o.r * 0.55; }

  /** Halkanın hızıyla fırlar. Öne savrulurken bırakan daha uzağa gider. */
  birak() {
    const k = this.el; if (!k) return; const m = this.d.m, e = this.d.e; if (e.durum === 'kovala' && this.sabitX! - e.x < HALKA.kilPayi) this.d.duyur('kilPayi'); this.el = undefined;
    if (k.tur === 'dolunay') { const q = this.dolunaylar[k.no], f = q.a + k.fi, s = sign(q.d.hiz); q.bekle = HALKA.bekle; q.t = 0; m.vx = -sin(f) * s * DOLUNAY.savur; m.vy = min(-DOLUNAY.enAzZip, cos(f) * s * DOLUNAY.savur - DOLUNAY.zip); this.savrulma = 1; this.aydan = 0; }
    else {
      const q = this.halkalar[k.no], tel = !!q.h.tel && q.u < 1; q.bekle = HALKA.bekle; q.t = 0;
      if (tel) { m.vy = -HALKA.zip; this.savrulma = 1; q.w = -2; } else {
        // Tepede hız sıfıra iner ama bırakmak için en güzel an odur: baktığı yöne savrulmuşken en az, alttan geçiş hızının bir payıyla fırlar.
        const alt = Math.sqrt(q.w * q.w + 2 * (HALKA.g / q.ip) * (1 - cos(q.a))), onde = q.a * m.yon > HALKA.onde, w = onde ? m.yon * max(q.w * m.yon, alt * HALKA.tepePayi) : q.w, ters = this.basiliYon && !onde && w * this.basiliYon < 0, v = ters ? 0 : w * (q.ip + HALKA.aski * 0.5); // ileri giderken geri salınımda basan geriye fırlamaz
        this.savrulma = onde ? 1 : 0; m.vx = sinirla(v * cos(q.a) * HALKA.itme, -HALKA.enHiz, HALKA.enHiz); m.vy = -v * sin(q.a) * 0.9 - HALKA.zip; if (ters) m.vx = this.basiliYon * 150; q.w *= -0.35;
      }
      if (m.vx) m.yon = sign(m.vx);
    }
    this.d.havalandir(); if (k.tur === 'dolunay') this.d.hafif = DOLUNAY.hafif; this.d.duyur(this.savrulma > 0.55 ? 'savruldu' : 'birakti');
  }
  /** Yakalanınca ya da bölüm bitince. */
  dusur() { this.el = undefined; }

  // --- Şapka ---

  /** Uçan şapka halkaya ya da dolunaya değerse takılır. */
  sapka() {
    const s = this.d.s; if (s.durum !== 'ucuyor' || s.sure < 0.05) return;
    for (const [i, q] of this.halkalar.entries()) { if (this.el?.tur === 'halka' && this.el.no === i) continue; const o = q.ip - HALKA.r, cx = q.x + o * sin(q.a), cy = q.y + o * cos(q.a); if (hypot(s.x - cx, s.y - 9 - cy) < HALKA.r + (q.kilitli ? HALKA.kilitPayi : HALKA.sapkaPay)) { q.w += s.vx * 0.0022; return this.tak({ tur: 'halka', no: i, fi: 0, t: 0 }); } }
    for (const [i, q] of this.dolunaylar.entries()) { if (this.el?.tur === 'dolunay' && this.el.no === i) continue; const u = hypot(s.x - q.d.x, s.y - 9 - q.d.y); if (abs(u - q.d.r) < 22) return this.tak({ tur: 'dolunay', no: i, fi: atan2(s.y - 9 - q.d.y, s.x - q.d.x) - q.a, t: 0 }); }
  }
  private tak(k: Tutunma) { const s = this.d.s; this.sapkada = k; Object.assign(s, { durum: 'halkada', vx: 0, vy: 0, sure: 0 }); this.sapkaTasi(); if (k.tur === 'halka') this.halkalar[k.no].t = 0; this.d.duyur('sapkaTakildi'); }
  sapkaTasi() { if (!this.sapkada) return; const y = this.yer(this.sapkada), s = this.d.s; s.x = y.x; s.y = y.y + 9; }
  /** Takılı şapkadan çıkan Mualla halkaya asılı bulur kendini. */
  sapkadanCik() { const k = this.sapkada!; this.sapkada = undefined; this.d.m.vx = 0; this.tut({ ...k }, true); }

  // --- Eldiven ---

  /** Birbirine geçmiş halkaları kırmadan ayırır; alttaki iner ve sallanır olur. */
  ayir(no: number) { const q = this.halkalar[no]; if (!q.kilitli) return; q.kilitli = false; q.acildi = 0; this.d.duyur('ayrildi'); }
  /** Şapkanın takılı olduğu kilitli halka. */
  get kilitliSapka() { const k = this.sapkada; return k?.tur === 'halka' && this.halkalar[k.no].kilitli ? k.no : -1; }
  /** Kovalayan Eldiven için: asılıyken gövde değil halkanın yeri sayılır, geri salınım cezalandırmaz. */
  get sabitX() { const k = this.el; return !k ? undefined : k.tur === 'halka' ? this.halkalar[k.no].x : this.dolunaylar[k.no].d.x; }
}
/** Sınamalar için: salınım yayının gövdeyle birlikte kapladığı alan. */
export const yayAlani = (h: Halka) => ({ sol: h.x - (h.ip + HALKA.aski) * sin(HALKA.buyuk) - 14, sag: h.x + (h.ip + HALKA.aski) * sin(HALKA.buyuk) + 14, alt: h.y + h.ip + HALKA.aski, ust: h.y + h.ip + HALKA.aski - BOY });
