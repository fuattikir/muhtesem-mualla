import type * as Phaser from 'phaser';
import { adres, afisi } from './adres';
import { bolumResimleri, HEPSI, ATLASLAR } from './resimler';
import { oynanir } from './oyun/bolumler';

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

interface Ham { resim: Blob; kareler?: object }

async function getir<T>(dosya: string, oku: (r: Response) => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try { const r = await fetch(adres(`resim/${dosya}`)); if (!r.ok) throw new Error(`${dosya}: ${r.status}`); return await oku(r); } catch (e) { if (i >= 2) throw e; await bekle(400 * 3 ** i); }
  }
}
async function getirHam(ad: string): Promise<Ham> {
  const [resim, kareler] = await Promise.all([getir(`${ad}.webp`, (r) => r.blob()), ATLASLAR.has(ad) ? getir(`${ad}.json`, (r) => r.json() as Promise<object>) : undefined]);
  return { resim, kareler };
}
function resmeCevir(b: Blob) {
  return new Promise<HTMLImageElement>((tamam, olmadi) => {
    const r = new Image(), u = URL.createObjectURL(b);
    r.onload = () => { URL.revokeObjectURL(u); tamam(r); }; r.onerror = () => { URL.revokeObjectURL(u); olmadi(new Error('resim çözülemedi')); }; r.src = u;
  });
}

/**
 * Resimleri bölüm bölüm yükler. Ekran kartında yalnızca ortak resimler ile oynanan bölümünkiler durur;
 * sıradaki bölümünkiler inmiş ama açılmamış olarak bekler, bu hâlde çok az yer tutarlar.
 */
export class Resimlik {
  private ham = new Map<string, Promise<Ham>>();
  private istenen = 0;
  constructor(private doku: Phaser.Textures.TextureManager) {}

  hazirMi(no: number) { return bolumResimleri(no).every((ad) => this.doku.exists(ad)); }

  /** Bölümün bütün resimleri cihazda mı? İnternet yokken bölüm açılmadan önce bakılır. */
  async indiMi(no: number) {
    if (!('caches' in globalThis)) return false;
    const l = bolumResimleri(no).filter((ad) => !this.doku.exists(ad)).flatMap((ad) => [`${ad}.webp`, ...(ATLASLAR.has(ad) ? [`${ad}.json`] : [])]);
    return (await Promise.all(l.map((q) => caches.match(new URL(adres(`resim/${q}`), location.href).href)))).every(Boolean);
  }

  /** Arkada indirir, ekran kartına koymaz. Olmazsa susar: gerektiğinde yeniden denenir. */
  indir(no: number) { if (no !== 0 && !oynanir(no)) return; new Image().src = afisi(no); for (const ad of bolumResimleri(no)) if (!this.doku.exists(ad)) this.al(ad).catch(() => {}); }

  /** Bölümün eksik resimlerini kullanıma hazırlar. Arada başka bölüm istenirse false döner, bağlantı yoksa hata verir. */
  async hazirla(no: number, ilerle?: (oran: number) => void) {
    this.istenen = no; const eksik = bolumResimleri(no).filter((ad) => !this.doku.exists(ad)); let n = 0;
    await Promise.all(eksik.map(async (ad) => {
      const h = await this.al(ad); if (this.istenen !== no) return;
      const r = await resmeCevir(h.resim); if (this.istenen !== no) return;
      if (!this.doku.exists(ad)) { if (h.kareler) this.doku.addAtlas(ad, r, h.kareler); else this.doku.addImage(ad, r); }
      this.ham.delete(ad); ilerle?.(++n / eksik.length);
    }));
    return this.istenen === no;
  }

  /** Bölümde kullanılmayan resimleri ekran kartından siler. Onları kullanan sahne kapanmış olmalı. */
  birak(no: number) {
    const kalsin = new Set(bolumResimleri(no)), beklesin = new Set([...kalsin, ...bolumResimleri(no + 1)]);
    for (const ad of HEPSI) { if (!kalsin.has(ad) && this.doku.exists(ad)) this.sil(ad); if (!beklesin.has(ad)) this.ham.delete(ad); }
  }

  /** Dokuyu siler, çözülmüş resmi de hemen boşaltır: Safari onu kendiliğinden bırakmıyor, her bölüm geçişinde bellek büyüyordu. */
  private sil(ad: string) {
    const resimler = this.doku.get(ad).source.map((q) => q.image as unknown); this.doku.remove(ad);
    for (const r of resimler) if (r instanceof HTMLImageElement) r.removeAttribute('src');
  }

  private al(ad: string) {
    const var_ = this.ham.get(ad); if (var_) return var_;
    const p = getirHam(ad); this.ham.set(ad, p); p.catch(() => { if (this.ham.get(ad) === p) this.ham.delete(ad); }); return p;
  }
}
