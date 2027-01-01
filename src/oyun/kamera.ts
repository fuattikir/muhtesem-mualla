import type { Yer } from './bolum';
import type { Dunya } from './dunya';

/** Arka plan, göstergeler ve açılış sahnesi bu yüksekliğe göre çizilir. */
export const GORUS = 330;
/** Oyun sırasında görünen yükseklik: olağan ve en geniş hali. */
export const TABAN = 380;
export const EN_GENIS = 500;
/** Basılan yerin ekrandaki yüksekliği, yukarıdan aşağıya oran olarak. */
export const ZEMIN_ORANI = 0.685;
const BAS = 112; // Mualla, kulakları ve şapkası
const KENAR = 270; // kenara bu kadar yaklaşınca aşağı bakılır
const UFUK = 640; // ileride bu kadar uzağa kadar olan zeminler de kadraja alınır
export const DIP = 664; // çizilmiş zeminlerin altı; kamera bunun altını göstermez

/** Şapka kuştayken kamera kuşu, simit fırlayınca simidi izler. Mualla'dan uzaktaki hiçbir şeye gitmez. */
export function izlenen(d: Dunya): { x: number; y: number } | undefined {
  if (d.durum !== 'oyun') return undefined;
  if (d.ucus.aktif) return undefined;
  // Şapka bir fincandan geçip uzağa gittiyse nereye çıktığı görünür.
  if (d.b.bardaklar && d.m.yerde && d.s.durum === 'basta' && d.e.durum !== 'kovala' && Math.abs(d.m.vx) < 60) { const f = d.bardak.liste.find((q) => q.b.tur === 'fincan' && q.b.yon === 'sol' && q.x - d.m.x > 40 && q.x - d.m.x < 330 && Math.abs(q.y - d.m.y) < 90); if (f) return d.bardak.liste[f.b.es]; }
  if (d.b.bardaklar) return d.m.yerde && (d.s.durum === 'yerde' || d.s.durum === 'ucuyor') && Math.abs(d.s.x - d.m.x) > 380 ? d.s : undefined;
  const simit = d.kus.simitler.find((q) => q.durum === 'ucuyor'); if (simit) return simit;
  return d.s.durum === 'kusta' ? d.s : undefined;
}

/** Şapkayı kuş götürürken kadrajın sol kenarı ve görünen yükseklik. oran: ekranın eni / boyu. İkisi birden sığana kadar açılır; yine sığmazsa Mualla kenarda kalır, ekrandan çıkmaz. */
export const KUS_KENAR = 0.085, KUS_GENIS = 570;
export function kusGorus(mx: number, hx: number, oran: number) { const u = Math.abs(hx - mx); return Math.min(KUS_GENIS, Math.max(Math.min(500, 420 + u * 0.16), (u + 70) / (oran * (1 - KUS_KENAR)))); }
export function kusSol(mx: number, hx: number, en: number) { return Math.max(mx - en * (1 - KUS_KENAR), Math.min(mx - en * KUS_KENAR, mx + (hx - mx) * 0.62 + 40 - en * 0.44)); }

/** Yaklaşılan bardağın eşi yukarıdaysa ikisini birlikte gösterecek kadraj. */
export function esKadraj(d: Dunya): Kadraj | undefined {
  const { m, bardak: { liste } } = d; let ust = 1e9;
  for (const q of liste) if (q.b.yon === 'sol' && q.b.tur !== 'fincan' && q.x - m.x > -20 && q.x - m.x < 520 && Math.abs(q.y - m.y) < 130) { const e = liste[q.b.es], y = Math.min(e.b.y, e.b.gezer?.y ?? 1e9); if (Math.abs(e.b.x - q.x) < 420 && y < m.y - 90) ust = Math.min(ust, y - 126); }
  if (ust > 1e8) return undefined; const gorus = Math.min(560, Math.max(440, (m.y - ust) / 0.75)); return { gorus, ky: Math.min(m.y - 0.75 * gorus, DIP - gorus), genis: true };
}

export interface Kadraj { gorus: number; ky: number; genis: boolean }

/**
 * Mualla dururken kameranın ne göstereceğini seçer. İleride iniş varsa kamera hem alçalır hem uzaklaşır:
 * ilk basılacak yer düğmelerin üstünde, en alttaki zemin de ekranın içinde kalır.
 */
export function kadraj(yerler: Yer[], m: { x: number; y: number; yon: number }): Kadraj {
  const duz = { gorus: TABAN, ky: Math.min(m.y - ZEMIN_ORANI * TABAN, DIP - TABAN), genis: false };
  const basilan = yerler.find((y) => Math.abs(y.y - m.y) < 2 && m.x > y.x - 14 && m.x < y.x + y.en + 14);
  if (!basilan) return duz;
  const kenar = m.yon > 0 ? basilan.x + basilan.en : basilan.x;
  if ((kenar - m.x) * m.yon > KENAR) return duz;
  const uzaklik = (y: Yer, x: number) => (m.yon > 0 ? y.x - x : x - (y.x + y.en));
  const onde = yerler.filter((y) => y !== basilan && uzaklik(y, kenar) > -1).sort((a, b) => uzaklik(a, kenar) - uzaklik(b, kenar));
  const ilk = onde[0];
  if (!ilk || uzaklik(ilk, kenar) > 320 || ilk.y < m.y + 40) return duz;
  const dip = Math.max(ilk.y, ...onde.filter((y) => uzaklik(y, m.x) < UFUK && y.tur !== 'yumusak').map((y) => y.y)), ust = m.y - BAS;
  const gorus = Math.max(TABAN, Math.min(EN_GENIS, Math.max((ilk.y - ust) / 0.66, (dip - ust) / 0.8)));
  const ky = Math.max(m.y - ZEMIN_ORANI * gorus, Math.min(ust - 0.04 * gorus, dip - 0.7 * gorus));
  return { gorus, ky: Math.min(ky, DIP - gorus), genis: true };
}
