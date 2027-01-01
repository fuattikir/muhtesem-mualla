import { oynanir, yapisi } from './oyun/bolumler';

export interface Ilerleme { bolum: number; bayrak: number; harfler: boolean[]; /** Kaydedildiğinde bölümün yapısı. */ yapi?: number }
export interface Kayit { surum: 1; ilerleme: Ilerleme; biten: Record<string, boolean[]>; acilis: boolean; /** Sıfırıncı gece izlendi. */ sifir: boolean; muzik: number; efekt: number }
type Gelen = Pick<Kayit, 'ilerleme' | 'biten' | 'acilis' | 'sifir'>;
type Depo = Pick<Storage, 'getItem' | 'setItem'>;

const AD = 'mualla-kayit';
const tam = (v: unknown, enAz: number, enCok: number, yoksa: number) => (typeof v === 'number' && Number.isFinite(v) && v >= enAz && v <= enCok ? Math.round(v) : yoksa);
const harfListesi = (v: unknown) => (Array.isArray(v) ? v.map((h) => h === true) : []);
const nesne = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Saklanan metni okur. Bozuk ya da eksik alanlar varsayılana düşer, oyun her durumda açılır. */
function coz(ham: string | null, eskiAcilis: boolean): Kayit {
  let k: Record<string, unknown> = {};
  try { k = nesne(JSON.parse(ham ?? '')); } catch { /* ilk açılış ya da bozuk kayıt */ }
  const i = nesne(k.ilerleme);
  return {
    surum: 1, ilerleme: { bolum: tam(i.bolum, 1, 13, 1), bayrak: tam(i.bayrak, 0, 99, 0), harfler: harfListesi(i.harfler), yapi: tam(i.yapi, 1, 99, 1) },
    biten: Object.fromEntries(Object.entries(nesne(k.biten)).map(([b, h]) => [b, harfListesi(h)])),
    acilis: k.acilis === true || eskiAcilis, sifir: k.sifir === true, muzik: tam(k.muzik, 0, 100, 80), efekt: tam(k.efekt, 0, 100, 80),
  };
}

/** İlerlemeyi ve ses ayarını bu cihazda saklar. Her lambada, her harfte ve bölüm sonunda kendiliğinden yazılır. */
export class Defter {
  readonly veri: Kayit;
  constructor(private depo: Depo | null) {
    const oku = (ad: string) => { try { return depo?.getItem(ad) ?? null; } catch { return null; } };
    this.veri = coz(oku(AD), oku('mualla-acilis') === '1');
    // Bölümü eski sürümde bitirmiş olan, yeni gelen sıradaki numaradan sürdürür.
    const i = this.veri.ilerleme; if (oynanir(i.bolum) && i.yapi !== yapisi(i.bolum)) Object.assign(i, { bayrak: 0, harfler: [], yapi: yapisi(i.bolum) }); // bölüm yeniden kurulmuş: başından
    if (this.veri.biten[i.bolum] && !i.bayrak && !i.harfler.some(Boolean) && oynanir(i.bolum + 1)) { i.bolum++; i.yapi = yapisi(i.bolum); }
    if (!oynanir(i.bolum)) Object.assign(i, { bolum: 1, bayrak: 0, harfler: [], yapi: yapisi(1) });
  }
  private yaz() { try { this.depo?.setItem(AD, JSON.stringify(this.veri)); } catch { /* gizli pencere: yalnızca bellekte kalır */ } }

  /** Bölümün ortasında kalınmış: başka bir bölüm açılırsa bu yer kaybolur. */
  get yarim() { const i = this.veri.ilerleme; return i.bayrak > 0 || i.harfler.some(Boolean) ? i : undefined; }
  get devamVar() { const i = this.veri.ilerleme; return i.bolum > 1 || i.bayrak > 0 || i.harfler.some(Boolean); }
  lamba(bolum: number, bayrak: number, harfler: boolean[]) { this.veri.ilerleme = { bolum, bayrak, harfler: [...harfler], yapi: yapisi(bolum) }; this.yaz(); }
  harf(bolum: number, harfler: boolean[]) { const i = this.veri.ilerleme; this.lamba(bolum, i.bolum === bolum ? i.bayrak : 0, harfler); }
  bastan(bolum: number) { this.lamba(bolum, 0, []); }
  bolumBitti(bolum: number, harfler: boolean[], siradaki = bolum) {
    const eski = this.veri.biten[bolum] ?? [];
    this.veri.biten[bolum] = Array.from({ length: Math.max(eski.length, harfler.length) }, (_, n) => !!(eski[n] || harfler[n]));
    this.bastan(siradaki);
  }
  /** Başka cihazdan gelen kayıt buradakinden ileride mi: kalınan yer o zaman ondan alınır. */
  ileride(g: Gelen) { const a = g.ilerleme, b = this.veri.ilerleme; return oynanir(a.bolum) && (a.bolum > b.bolum || (a.bolum === b.bolum && a.bayrak > b.bayrak)); }
  /** Gelen kaydı buradakiyle birleştirir: iki tarafta bulunan harfler de kalır, kalınan yer hangisi ilerideyse odur. */
  birlestir(g: Gelen) {
    for (const [no, h] of Object.entries(g.biten)) this.veri.biten[no] = Array.from({ length: 6 }, (_, n) => !!(h[n] || this.veri.biten[no]?.[n]));
    if (this.ileride(g)) { const eski = g.ilerleme.yapi !== yapisi(g.ilerleme.bolum); this.veri.ilerleme = { bolum: g.ilerleme.bolum, bayrak: eski ? 0 : g.ilerleme.bayrak, harfler: eski ? [] : [...g.ilerleme.harfler], yapi: yapisi(g.ilerleme.bolum) }; }
    this.veri.acilis ||= g.acilis; this.veri.sifir ||= g.sifir; this.yaz();
  }
  /** Bitirilen bölümlerde bulunan harfler; 78 olunca ad tamamlanır. */
  get harfSayisi() { return Object.values(this.veri.biten).reduce((n, h) => n + h.filter(Boolean).length, 0); }
  sifirGoruldu() { this.veri.sifir = true; this.yaz(); }
  acilisGoruldu() { this.veri.acilis = true; this.yaz(); }
  ayar(muzik: number, efekt: number) { this.veri.muzik = muzik; this.veri.efekt = efekt; this.yaz(); }
}

const depo = (() => { try { return globalThis.localStorage ?? null; } catch { return null; } })();
export const defter = new Defter(depo);
