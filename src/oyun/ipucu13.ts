import type { Dunya, Olay } from './dunya';
import { ADIM } from './olcu';

/** Ekrandaki künye. dugme: hangi düğmenin parladığı; alt: yazı hedefin altında durur. */
export interface Ipucu { yazi: string; dugme: 'sapka' | 'zipla' | 'sag' | 'sol'; x: number; y: number; alt?: boolean }

/** 13. bölümün yazıları. Sıradaki dost ışığıyla ve hareketiyle çağırır; yazı yalnız duraksayana çıkar. Sahneden bağımsızdır: denemelerdeki yabancı oyuncu da aynı yazıyı okur. */
export class Ipucu13 {
  private cik = 0; private dur = 0; private bindi = false; private asti = 0; private carpti = false; private dama = false; private gecti = false;
  olay(o: Olay) { if (o === 'vapurAtti' || o === 'avucAtti' || o === 'dostAtti') this.cik++; if (o === 'tramKalkti') this.bindi = true; if (o === 'kolAsti') this.asti++; if (o === 'kolCarpti') this.carpti = true; if (o === 'catiCarpti') this.dama = true; }
  ilerle(d: Dunya, dt = ADIM) { if (d.cikis!.veda === 4 && d.m.yerde && !d.cikis!.elBekler) this.gecti = true; this.dur = d.m.yerde && Math.abs(d.m.vx) < 24 && d.durum === 'oyun' ? this.dur + dt : 0; }
  oku(d: Dunya): Ipucu | undefined {
    const { m, s } = d, C = d.cikis!, S = C.s, L = S.tepe.isik, basta = s.durum === 'basta', sap = (yazi: string, x: number, y: number, alt = false): Ipucu => ({ yazi, dugme: 'sapka', x, y, alt }); if (d.durum !== 'oyun') return;
    if (C.son.hal === 'hazir') return basta && C.son.t > 2.2 ? sap('ışığa at', L.x, L.y + 74, true) : undefined; if (C.son.hal === 'isikta') return C.son.t > 1.4 ? sap('şapkadan çık', L.x, L.y + 74, true) : undefined;
    if (C.ucus.hal === 'ucar') return (this.dama || C.ucus.t > 2.4) && C.ucus.yanT < 0.3 ? { yazi: 'sağa sola uç', dugme: 'sag', x: m.x, y: m.y + 46, alt: true } : undefined; if (C.mesgul) return;
    if (s.durum === 'tutuldu') { if (C.tutan === 'pasa') return C.tutmaT > 0.8 ? sap('sırtına bin', s.x, s.y - 40) : undefined; return C.tutmaT > (C.veda === 4 ? (C.dustu ? 0.1 : 1) : this.cik < 1 ? 0.7 : this.cik < 3 ? 1 : 1.2) ? (C.veda === 4 ? sap('şapkadan çık', s.x, s.y + 64, true) : sap('şapkadan çık', s.x, s.y - 50)) : undefined; }
    if (!C.dustu && (C.siradaki === 2 || C.tepeAltinda)) return; // avuçtaki işaret yeter; yazı yalnız düşene çıkar
    if (basta && C.veda === 4 && C.siradaki >= 0 && !this.gecti) return sap('avcuna at', S.gecitler[C.siradaki].yer[0], S.gecitler[C.siradaki].yer[1] + 64, true); if (basta && C.tepeAltinda) return sap('avcuna at', S.tepe.x + S.tepe.en / 2, S.tepe.y + 64, true); // tahta beklemez: yazı da beklemez
    if (basta && m.yerde) {
      const g = S.gecitler[C.siradaki]; if (g) { if (this.dur > (g.kim === 'kiz' ? 0.8 : 1.5)) return g.kim === 'kiz' ? sap('Karo Kızı\'na at', g.yer[0], g.yer[1] - 118) : sap('vapura at', g.yer[0], g.yer[1] - 46); }
      if (C.kizda && this.dur > 1.3) return sap('Karo Kızı\'na at', S.kiz[0], S.kiz[1] - 132); if (C.pasada && this.dur > 1.3) return sap('Paşa\'ya at', S.ucus.pasa[0], S.ucus.pasa[1] - 44);
      if (C.veda === 4 && this.dur > 1) return { yazi: 'sola koş', dugme: 'sol', x: m.x - 70, y: m.y - 92 };
      if (C.tram.hal === 'gider' && C.binek && this.carpti && this.asti < 2) { const i = C.kollar.findIndex((q) => !q.hal), k = S.tramvay.kollar[i]; if (k && k.x - m.x < 620) return { yazi: 'üstünden zıpla', dugme: 'zipla', x: k.x, y: C.kollar[i].y + 44, alt: true }; }
      if (!this.bindi && this.dur > 1 && m.x > S.katlar[1].x && m.x < S.tramvay.x) return { yazi: 'tramvaya bin', dugme: 'sag', x: S.tramvay.x + 120, y: S.tramvay.y - 20 };
    }
    return s.durum === 'yerde' && s.sure > 1.2 ? sap('şapkadan çık', s.x, s.y - 44) : undefined;
  }
}
