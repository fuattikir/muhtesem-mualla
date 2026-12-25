import type { Yer } from './bolum1';

/** Ekranda görünen yükseklik, oyun birimiyle. Genişlik ekranın oranına göre değişir. */
export const GORUS = 330;
/** Basılan yerin ekranda normalde durduğu yükseklik. */
export const ZEMIN_CIZGISI = 226;
const HEDEF_CIZGISI = 236; // aşağıdaki iniş yeri, düğmelerin üstünde kalsın
const BAS_PAYI = 118; // Mualla ve şapkası ekranın üstünden taşmasın
const KENAR = 270; // kenara bu kadar yaklaşınca aşağı bakılır

/**
 * Mualla'nın önündeki iniş yeri aşağıdaysa kameranın ineceği yüksekliği verir, değilse undefined.
 * Kamera yalnızca basılan yere göre dursaydı alçaktaki platform ekranın altında kalırdı.
 */
export function asagiBak(yerler: Yer[], m: { x: number; y: number; yon: number }): number | undefined {
  const basilan = yerler.find((y) => Math.abs(y.y - m.y) < 2 && m.x > y.x - 14 && m.x < y.x + y.en + 14);
  if (!basilan) return undefined;
  const kenar = m.yon > 0 ? basilan.x + basilan.en : basilan.x;
  if ((kenar - m.x) * m.yon > KENAR) return undefined;
  let hedef: Yer | undefined, enYakin = 320;
  for (const y of yerler) {
    const uzak = m.yon > 0 ? y.x - kenar : kenar - (y.x + y.en);
    if (y !== basilan && uzak > -1 && uzak < enYakin) { enYakin = uzak; hedef = y; }
  }
  if (!hedef || hedef.y < m.y + 40) return undefined;
  return Math.min(hedef.y - HEDEF_CIZGISI, m.y - BAS_PAYI);
}
