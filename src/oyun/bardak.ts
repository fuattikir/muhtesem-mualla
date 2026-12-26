import type { Bardak, BulKarayi } from './bolum';
import type { Dunya } from './dunya';
import { ADIM, BARDAK, BOY, EN } from './olcu';

const YARI = EN / 2;
/** Bardağın o anki yeri: yer değiştirenler kayarken aradadır. */
export interface BardakDurum { b: Bardak; x: number; y: number; kayar: number; /** Kaymaya hazırlanıyor: hoplar; kalan: kaymasına kalan süre. */ haber?: boolean; kalan?: number; /** Az önce birini yuttu ya da çıkardı: 0'dan büyüyen süre. */ t: number }
export type OyunHali = 'bekler' | 'goster' | 'karistir' | 'sec' | 'yanlis' | 'dogru';
export interface OyunDurum { o: BulKarayi; hal: OyunHali; t: number; /** Yıldızın altında olduğu bardak ve bardakların sırası. */ yildiz: number; sira: number[]; takas: [number, number]; n: number; secilen: number; deneme: number }

/** Bardaklar: birine giren eşinden çıkar; hızlı giren hızlı çıkar. Bir de "bul karayı" masaları. */
export class Bardaklar {
  liste: BardakDurum[];
  oyunlar: OyunDurum[];
  /** Mualla bardağın içindeyken: nereden çıkacağı ve geçen süre. */
  icinde?: { giren: number; cikan: number; t: number; hiz: number };
  private bekle = 0;
  private sapkaBekle = 0;
  private tohum = 7;

  constructor(private d: Dunya, tanim: Bardak[] = [], oyunlar: BulKarayi[] = []) {
    this.liste = tanim.map((b) => ({ b, x: b.x, y: b.y, kayar: 0, t: 9 }));
    this.oyunlar = oyunlar.map((o) => ({ o, hal: 'bekler', t: 0, yildiz: 1, sira: [0, 1, 2], takas: [0, 1], n: 0, secilen: -1, deneme: 0 }));
  }
  sifirla() {
    this.icinde = undefined; this.bekle = this.sapkaBekle = 0;
    for (const q of this.oyunlar) if (q.hal !== 'dogru' || this.d.m.x < q.o.x[2] + 60) Object.assign(q, { hal: 'bekler', t: 0, yildiz: 1, sira: [0, 1, 2], secilen: -1, deneme: 0 });
  }
  private rasgele() { this.tohum = (this.tohum * 16807) % 2147483647; return this.tohum / 2147483647; }

  ilerle() {
    const { d } = this, m = d.m; this.bekle -= ADIM; this.sapkaBekle -= ADIM;
    for (const q of this.liste) {
      q.t += ADIM; const g = q.b.gezer; if (!g) continue;
      const tur = g.dur + BARDAK.kayma, p = d.t % (2 * tur), u = p < g.dur ? 0 : p < tur ? (p - g.dur) / BARDAK.kayma : p < tur + g.dur ? 1 : 1 - (p - tur - g.dur) / BARDAK.kayma, e = u * u * (3 - 2 * u);
      q.kayar = u > 0 && u < 1 ? u : 0; q.kalan = g.dur - (p % tur); q.haber = !q.kayar && q.kalan > 0 && q.kalan < BARDAK.haber; q.x = q.b.x + (g.x - q.b.x) * e; q.y = q.b.y + (g.y - q.b.y) * e;
    }
    this.oyunlar.forEach((q) => this.oyna(q));
    if (this.icinde) { this.icinde.t += ADIM; if (this.icinde.t >= BARDAK.gecis && !this.liste[this.icinde.cikan].kayar) this.cikar(); return; } // eşi kayıyorsa durmasını içeride bekler
   
    if (this.bekle > 0 || d.durum !== 'oyun') return;
    for (const [i, q] of this.liste.entries()) {
      if (q.b.tur === 'fincan' || q.kayar || q.b.yon === 'capraz') continue; const { x, y } = q; let hiz = -1;
      if (q.b.yon === 'sol' || q.b.yon === 'sag') { const k = q.b.yon === 'sol' ? 1 : -1, on = (m.x - x) * k + YARI; if (m.vx * k > 20 && on > -4 && on < 26 && m.y > y - BARDAK.agiz + BOY - 32 && m.y < y + 6) hiz = Math.abs(m.vx); }
      else if (q.b.yon === 'yukari' && m.vy >= 0 && m.y <= y + 3 && m.y + m.vy * ADIM >= y - 1.5 && Math.abs(m.x - x) <= BARDAK.yari) hiz = m.vy;
      if (hiz < 0) continue;
      this.icinde = { giren: i, cikan: q.b.es, t: 0, hiz }; q.t = 0; m.vx = m.vy = 0; d.duyur('bardagaGirdi'); return;
    }
  }

  private cikar() {
    const { d } = this, m = d.m, { cikan, hiz } = this.icinde!, q = this.liste[cikan], y = q.b.yon; this.icinde = undefined; this.bekle = 0.3; q.t = 0;
    const yan = Math.max(BARDAK.yanHiz, hiz), egik = Math.max(BARDAK.egikHiz, hiz * BARDAK.kat);
    if (y === 'sag' || y === 'sol') { const k = y === 'sag' ? 1 : -1; Object.assign(m, { x: q.x + k * (YARI + 3), y: q.y - 4, vx: k * yan, vy: -70, yon: k }); }
    else if (y === 'capraz') Object.assign(m, { x: q.x + 8, y: q.y - 6, vx: egik * 0.95, vy: -egik * 0.85, yon: 1 });
    else Object.assign(m, { x: q.x, y: q.y - 3, vx: 0, vy: -Math.max(BARDAK.yukariHiz, hiz) });
    d.havalandir(); d.duyur('bardaktanCikti');
  }

  /** Uçan şapka da girer; fincana yalnızca şapka sığar. */
  sapka() {
    const { d } = this, s = d.s; if (s.durum !== 'ucuyor' || this.sapkaBekle > 0) return;
    for (const q of this.liste) {
      if (q.kayar || q.b.yon === 'capraz') continue; const f = q.b.tur === 'fincan', agiz = f ? BARDAK.fincan : BARDAK.agiz; let hiz = -1;
      if (q.b.yon === 'sol' || q.b.yon === 'sag') { const k = q.b.yon === 'sol' ? 1 : -1, on = (s.x - q.x) * k + 15; if (s.vx * k > 0 && on > -4 && on < 34 && s.y > q.y - agiz - (f ? 26 : 4) && s.y < q.y + (f ? 18 : 6)) hiz = Math.abs(s.vx); }
      else if (s.vy > 0 && s.y > q.y - 4 && s.y < q.y + 26 && Math.abs(s.x - q.x) < (f ? 34 : 46)) hiz = s.vy;
      if (hiz < 0) continue;
      const c = this.liste[q.b.es], y = c.b.yon, yan = Math.max(420, hiz); q.t = c.t = 0; this.sapkaBekle = 0.3; s.sure = 0;
      if (y === 'sag' || y === 'sol') Object.assign(s, { x: c.x + (y === 'sag' ? 18 : -18), y: c.y - agiz / 2, vx: (y === 'sag' ? 1 : -1) * yan, vy: -150 });
      else if (y === 'capraz') Object.assign(s, { x: c.x + 10, y: c.y - 10, vx: Math.max(460, hiz), vy: -Math.max(480, hiz * 0.8) });
      else Object.assign(s, { x: c.x, y: c.y - 6, vx: 76, vy: -Math.max(560, Math.min(700, hiz)) });
      d.duyur('sapkaGecti'); return;
    }
  }

  // --- Bul karayı ---

  /** Önünde durduğu bardak: şapka düğmesiyle seçilir. */
  onunde() { const m = this.d.m; for (const q of this.oyunlar) if (q.hal === 'sec' && m.yerde && Math.abs(m.y - q.o.y) < 4) { const yer = q.o.x.findIndex((x) => Math.abs(x - m.x) < q.o.ara / 2); if (yer >= 0) return { q, yer }; } return undefined; }
  sec(): boolean {
    const o = this.onunde(); if (!o || this.d.s.durum !== 'basta') return false;
    const { q, yer } = o; q.secilen = yer; q.t = 0; this.d.m.atis = 0; q.deneme++; const dogru = q.sira[yer] === q.yildiz; q.hal = dogru ? 'dogru' : 'yanlis'; this.d.duyur(dogru ? 'bildi' : 'bilemedi'); return true;
  }
  private oyna(q: OyunDurum) {
    const { d } = this, m = d.m, o = q.o; q.t += ADIM;
    const gec = (h: OyunHali) => { q.hal = h; q.t = 0; };
    if (q.hal === 'bekler') { if (Math.abs(m.x - o.x[1]) < 330 && Math.abs(m.y - o.y) < 140 && m.yerde && d.durum === 'oyun') { gec('goster'); d.duyur('yildizGirdi'); } }
    else if (q.hal === 'goster') { if (q.t >= (q.deneme ? 0.65 : BARDAK.goster)) { q.n = 0; this.takasSec(q); gec('karistir'); d.duyur('bardakKaydi'); } }
    else if (q.hal === 'karistir') {
      const sure = o.hiz + (q.deneme ? 0.08 : 0); if (q.t < sure) return;
      const [a, b] = q.takas; [q.sira[a], q.sira[b]] = [q.sira[b], q.sira[a]]; q.n++;
      if (q.n >= Math.max(2, o.takas - q.deneme)) gec('sec'); else { this.takasSec(q); q.t = 0; d.duyur('bardakKaydi'); }
    }
    else if (q.hal === 'yanlis') { if (q.t >= BARDAK.yanlis) { gec('goster'); d.duyur('yildizGirdi'); } }
    else if (q.hal === 'dogru' && q.t >= BARDAK.dogru && q.secilen >= 0) { q.secilen = -1; if (o.cikis === undefined) d.bitir(); else { this.icinde = { giren: -1, cikan: o.cikis, t: 0, hiz: 0 }; m.vx = m.vy = 0; d.duyur('bardagaGirdi'); } }
  }
  private takasSec(q: OyunDurum) { const C: [number, number][] = [[0, 1], [1, 2], [0, 2]], once = q.n ? q.takas.join() : ''; let c = C[Math.floor(this.rasgele() * 3)]; while (c.join() === once) c = C[Math.floor(this.rasgele() * 3)]; q.takas = c; }
  /** Doğru bardak açılırken Mualla yerinde durur. */
  get kilitli() { return this.oyunlar.some((q) => q.hal === 'dogru' && q.secilen >= 0); }
}

/** Bardakların katı gövdeleri; ağzı dışında her yanı duvardır. Fincanlar yalnızca süs gibi durur. */
export const govdeler = (l: Bardak[]) => l.filter((b) => b.tur !== 'fincan' && !b.gezer && b.yon !== 'capraz').map((b) => {
  const { govde: g, agiz: a } = BARDAK;
  if (b.yon === 'sol') return { x: b.x, y: b.y - a, en: g, boy: a, tur: 'bardak' as const };
  if (b.yon === 'sag') return { x: b.x - g, y: b.y - a, en: g, boy: a, tur: 'bardak' as const };
  return { x: b.x - a / 2, y: b.y, en: a, boy: b.boy ?? 116, tur: 'bardak' as const };
});
