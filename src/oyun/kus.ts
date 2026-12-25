import type { Kus, PasaSahnesi, Simit } from './bolum';
import type { Dunya } from './dunya';
import { ADIM, KUS } from './olcu';

export interface Yer2 { x: number; y: number }
/** Verilen noktalardan geçen yumuşak uçuş yolu; uzaklığa göre okunur. */
export class UcusYolu {
  readonly nokta: Yer2[] = [];
  readonly boy: number;
  private uzak: number[] = [0];
  constructor(d: [number, number][]) {
    const p = (i: number) => d[Math.max(0, Math.min(d.length - 1, i))], e = (a: number, b: number, c: number, q: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - q) * t * t + (3 * b - a - 3 * c + q) * t ** 3);
    for (let i = 0; i < d.length - 1; i++) for (let j = 0; j < 16; j++) this.nokta.push({ x: e(p(i - 1)[0], p(i)[0], p(i + 1)[0], p(i + 2)[0], j / 16), y: e(p(i - 1)[1], p(i)[1], p(i + 1)[1], p(i + 2)[1], j / 16) });
    this.nokta.push({ x: d[d.length - 1][0], y: d[d.length - 1][1] });
    for (let i = 1; i < this.nokta.length; i++) this.uzak.push(this.uzak[i - 1] + Math.hypot(this.nokta[i].x - this.nokta[i - 1].x, this.nokta[i].y - this.nokta[i - 1].y));
    this.boy = this.uzak[this.uzak.length - 1];
  }
  at(u: number): Yer2 {
    u = Math.max(0, Math.min(this.boy, u)); let i = 1; while (i < this.uzak.length - 1 && this.uzak[i] < u) i++;
    const a = this.nokta[i - 1], b = this.nokta[i], k = (u - this.uzak[i - 1]) / (this.uzak[i] - this.uzak[i - 1] || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }
}

/** bekler: tüneğinde; atilir: yakından geçen şapkaya uzanır; tasir: şapkayla uçar; konar: yolun sonunda şapkayla bekler; doner: boş döner. */
export interface KusDurum { yol: UcusYolu; hiz: number; x: number; y: number; vx: number; vy: number; durum: 'bekler' | 'atilir' | 'tasir' | 'konar' | 'doner'; u: number; v: number; t: number; /** Yoldan sapma: şapkaya atılırken açılır, sonra kapanır. */ ox: number; oy: number }
export interface SimitDurum extends Simit { ilk: Yer2; durum: 'asili' | 'ucuyor' | 'kondu'; t: number }
export interface PasaDurum { x: number; y: number; vx: number; durum: 'bekler' | 'gelir' | 'tasir' | 'tutar' | 'doner' | 'binek'; sahne: number; t: number; soguma: number }

/** Şapkayı kapan kuşlar. Şapka kuştayken düğmeye basınca Mualla kuşun olduğu yerden çıkar. */
export class Kuslar {
  readonly liste: KusDurum[];
  readonly simitler: SimitDurum[];
  readonly pasa?: PasaDurum;
  private sahneler: PasaSahnesi[];
  private ucus = { a: { x: 0, y: 0 }, b: { x: 0, y: 0 }, u: 1, sure: 1, kavis: 0 };
  /** Şapkayı şu an kim taşıyor? */
  tasiyan?: KusDurum | PasaDurum;

  constructor(private d: Dunya, kuslar: Kus[] = [], sahneler: PasaSahnesi[] = [], simitler: Simit[] = []) {
    this.liste = kuslar.map((k) => { const yol = new UcusYolu(k.yol), p = yol.at(0); return { yol, hiz: k.hiz ?? KUS.hiz, x: p.x, y: p.y, vx: 0, vy: 0, durum: 'bekler' as const, u: 0, v: 0, t: 0, ox: 0, oy: 0 }; });
    this.simitler = simitler.map((s) => ({ ...s, ilk: { x: s.x, y: s.y }, durum: 'asili' as const, t: 0 }));
    this.sahneler = sahneler; if (sahneler.length) this.pasa = { x: sahneler[0].ev.x, y: sahneler[0].ev.y, vx: 0, durum: 'bekler', sahne: 0, t: 0, soguma: 0 };
  }

  /** Mualla lambada yeniden doğunca herkes yerine döner. */
  sifirla() {
    this.tasiyan = undefined; const mx = this.d.m.x;
    for (const k of this.liste) { const p = k.yol.at(0); Object.assign(k, { x: p.x, y: p.y, vx: 0, vy: 0, durum: 'bekler', u: 0, v: 0, t: 0, ox: 0, oy: 0 }); }
    for (const s of this.simitler) if (mx < s.hedef.x - 60) Object.assign(s, { ...s.ilk, durum: 'asili', t: 0 });
    const p = this.pasa; if (p) { const i = this.sahneler.findIndex((q) => mx <= q.bolge[1] + (q.ucus === undefined ? 60 : 200)); p.sahne = i < 0 ? this.sahneler.length - 1 : i; Object.assign(p, { ...this.sahneler[p.sahne].ev, durum: 'bekler', soguma: 0, vx: 0 }); }
  }

  ilerle() {
    const { d } = this, s = d.s;
    if (this.tasiyan && s.durum !== 'kusta') { // şapkanın içinden Mualla çıktı ya da şapkayı Eldiven aldı
      const p = this.pasa; if (this.tasiyan === p && p) { d.duyur('pasaUrktu'); p.soguma = 2.4; this.uc(this.ev, 300, 40, 0.42 /* bir an donakalır, sonra kaçar */); p.durum = 'doner'; } else { d.duyur('kusUrktu'); (this.tasiyan as KusDurum).durum = 'doner'; }
      this.tasiyan = undefined;
    }
    for (const k of this.liste) this.kusIlerle(k);
    for (const q of this.simitler) this.simitIlerle(q);
    if (this.pasa) this.pasaIlerle(this.pasa);
  }

  /** Şapka Paşa'dayken basınca, bu sahnede Mualla onun sırtına çıkar. */
  bin() {
    const p = this.pasa, i = p && this.sahneler[p.sahne].ucus, { m, s } = this.d; if (!p || i === undefined || this.tasiyan !== p) return false;
    this.tasiyan = undefined; s.durum = 'basta'; Object.assign(m, { x: p.x, y: p.y + 6 }); p.durum = 'binek'; this.d.duyur('bindi'); this.d.ucus.basla(i); return true;
  }

  private bosta() { const s = this.d.s; return !this.tasiyan && (s.durum === 'ucuyor' || s.durum === 'yerde') && s.sure > 0.06; }
  private yakin(k: Yer2, r: number) { return Math.hypot(this.d.s.x - k.x, this.d.s.y - 8 - k.y) < r; }
  private kap(k: KusDurum | PasaDurum) { this.tasiyan = k; Object.assign(this.d.s, { durum: 'kusta', vx: 0, vy: 0, sure: 0 }); }
  private birak() { this.tasiyan = undefined; this.d.sapkaDon(); }

  private kusIlerle(k: KusDurum) {
    const once = { x: k.x, y: k.y }, s = this.d.s, bosta = this.bosta(), kap = () => { this.kap(k); k.durum = 'tasir'; k.v = 60; k.t = 0; this.d.duyur('kusKapti'); };
    k.t += ADIM;
    if (k.durum !== 'atilir') { const q = Math.exp(-ADIM * 7); k.ox *= q; k.oy *= q; }
    if (k.durum === 'bekler') {
      if (bosta && this.yakin(k, 34)) kap(); else if (bosta && (this.yakin(k, KUS.kapma) || (s.durum === 'ucuyor' && (k.x - s.x) * s.vx > 0 && s.vy > -120 && this.yakin(k, KUS.atilma)))) { k.durum = 'atilir'; k.t = 0; }
    } else if (k.durum === 'atilir') {
      const dx = s.x - k.x, dy = s.y - 14 - k.y, l = Math.hypot(dx, dy) || 1, a = Math.min(l, KUS.atilmaHizi * ADIM);
      if (!bosta || k.t > 0.5) k.durum = 'bekler'; else if (l < 26) kap(); else { k.ox += (dx / l) * a; k.oy += (dy / l) * a; }
    }
    else if (k.durum === 'tasir') { k.v = Math.min(k.hiz, k.v + 700 * ADIM); k.u += k.v * ADIM; if (k.u >= k.yol.boy) { k.u = k.yol.boy; k.durum = 'konar'; k.t = 0; } }
    else if (k.durum === 'konar') { if (k.t > KUS.bekle) { k.durum = 'doner'; this.birak(); } }
    else { k.u -= KUS.donus * ADIM; if (k.u <= 0) { k.u = 0; k.durum = 'bekler'; k.t = 0; } }
    const p = k.yol.at(k.u); k.x = p.x + k.ox; k.y = p.y + k.oy; k.vx = (k.x - once.x) / ADIM; k.vy = (k.y - once.y) / ADIM;
    if (this.tasiyan === k) { this.d.s.x = k.x; this.d.s.y = k.y + KUS.aski; }
  }

  private simitIlerle(q: SimitDurum) {
    const m = this.d.m;
    if (q.durum === 'asili') { if (Math.abs(q.x - m.x) < 32 && q.y > m.y - 78 && q.y < m.y + 18) { q.durum = 'ucuyor'; q.t = 0; this.d.duyur('simit'); } return; }
    if (q.durum === 'kondu') return;
    q.t = Math.min(1, q.t + ADIM / 0.75); q.x = q.ilk.x + (q.hedef.x - q.ilk.x) * q.t; q.y = q.ilk.y + (q.hedef.y - q.ilk.y) * q.t - 42 * 4 * q.t * (1 - q.t); if (q.t >= 1) q.durum = 'kondu';
  }

  private get ev() { return this.sahneler[this.pasa!.sahne].ev; }
  /** Paşa simidi görürse ona, görmezse kendi bildiği yere gider. */
  private get hedef(): Yer2 { const S = this.sahneler[this.pasa!.sahne], q = this.simitler.find((z) => z.durum !== 'asili' && z.ilk.x > S.bolge[0] - 60 && z.ilk.x < S.bolge[1] + 60); return q ? { x: q.hedef.x, y: q.hedef.y } : S.gotur; }
  private uc(b: Yer2, hiz: number, kavis: number, dur = 0) { const p = this.pasa!, sure = Math.max(0.25, Math.hypot(b.x - p.x, b.y - p.y) / hiz); this.ucus = { a: { x: p.x, y: p.y }, b: { ...b }, u: -dur / sure, sure, kavis }; }

  private pasaIlerle(p: PasaDurum) {
    const { d } = this, { m, s } = d, S = this.sahneler[p.sahne], once = p.x;
    p.t += ADIM; p.soguma -= ADIM;
    if (p.durum === 'binek') { if (d.ucus.aktif) { p.x = m.x; p.y = m.y - 6; p.vx = m.vx; return; } p.durum = 'doner'; p.soguma = 1.5; this.uc({ x: p.x + 160, y: p.y - 90 }, 300, 20); }
    if ((p.durum === 'bekler' || p.durum === 'doner') && m.x > S.bolge[1] + (S.ucus === undefined ? 60 : 200) && !this.d.ucus.aktif && this.ucus.u >= 0 && p.sahne < this.sahneler.length - 1) { p.sahne++; p.durum = 'doner'; this.uc(this.ev, 380, 90); }
    if (p.durum === 'bekler' && d.durum === 'oyun' && p.soguma <= 0) {
      if (this.bosta() && this.yakin(p, 100)) this.pasaKap(p);
      else if (s.durum === 'basta' && m.yerde && m.x > S.bolge[0] && m.x < S.bolge[1]) { p.durum = 'gelir'; p.t = 0; }
    } else if (p.durum === 'gelir') {
      const h = s.durum === 'basta' ? { x: m.x, y: m.y - 66 } : { x: s.x, y: s.y - 14 }, l = Math.hypot(h.x - p.x, h.y - p.y), a = KUS.pasaHizi * ADIM;
      if (l <= 24) this.pasaKap(p); else { p.x += ((h.x - p.x) / l) * a; p.y += ((h.y - p.y) / l) * a; }
      if (d.durum !== 'oyun' || p.t > 4) { p.durum = 'doner'; this.uc(this.ev, 300, 40); }
    } else if (p.durum === 'tutar') {
      const h = this.hedef; if (h.x !== this.ucus.b.x || h.y !== this.ucus.b.y) { p.durum = 'tasir'; this.uc(h, 340, 70); }
      else if (p.t > 14) { this.birak(); p.soguma = 2.5; p.durum = 'doner'; this.uc(this.ev, 300, 40); }
    }
    if (p.durum === 'tasir' || p.durum === 'doner') {
      const f = this.ucus; f.u = Math.min(1, f.u + ADIM / f.sure); const v = Math.max(0, f.u), e = v * v * (3 - 2 * v); p.x = f.a.x + (f.b.x - f.a.x) * e; p.y = f.a.y + (f.b.y - f.a.y) * e - f.kavis * 4 * e * (1 - e);
      if (f.u >= 1) { p.durum = p.durum === 'tasir' ? 'tutar' : 'bekler'; p.t = 0; }
    }
    p.vx = (p.x - once) / ADIM; if (this.tasiyan === p) { s.x = p.x; s.y = p.y + (p.durum === 'tutar' && this.sahneler[p.sahne].ucus === undefined ? KUS.basta : KUS.aski); } // konunca şapka başındadır, Mualla oradan çıkar
  }
  private pasaKap(p: PasaDurum) { this.kap(p); this.d.duyur('pasaKapti'); p.durum = 'tasir'; p.t = 0; this.uc(this.hedef, 340, 70); }
}
