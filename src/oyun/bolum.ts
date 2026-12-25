export type Tur = 'zemin' | 'sandik' | 'yumusak' | 'kart' | 'siginak' | 'hareketli' | 'direk';

export interface Yer { x: number; y: number; en: number; boy: number; tur: Tur }
/** Mendilden yol: kayak aşağı kaydırır, köprü ağırlıkla esner, yay zıplatır. Soldan sağa (x, y) → (x2, y2). */
export interface Yol { x: number; y: number; x2: number; y2: number; tur: 'kayak' | 'kopru' | 'yay'; sark?: number }
export interface Havuz { x: number; en: number; golge: number }
export interface Gecis { ad: string; kenar: number; hedef: number; y: number; hedefY: number; arac: 'zipla' | 'sapka' }

export interface Bolum {
  en: number;
  yerler: Yer[];
  yollar?: Yol[];
  havuzlar: Havuz[];
  makara?: { x0: number; x1: number; hiz: number; bekle: number };
  bayraklar: { x: number; y: number }[];
  harfler: { harf: string; x: number; y: number }[];
  kacis: number;
  /** Kaçışta Eldiven'in hızı ve en çok ne kadar geride kalabileceği. */
  kovala?: { hiz: number; enUzak: number; yetis: number };
  bitis: number;
  gecisler: Gecis[];
}

export const yer = (x: number, ust: number, en: number, tur: Tur, boy = 12): Yer => ({ x, y: ust, en, boy, tur });
