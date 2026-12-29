import type { Dunya, Olay } from './dunya';
import { ADIM } from './olcu';

/** Ekrandaki künye. dugme: hangi düğmenin parladığı; alt: yazı hedefin altında durur. */
export interface Ipucu { yazi: string; dugme: 'sapka' | 'zipla' | 'sag'; x: number; y: number; alt?: boolean }

/** 13. bölümün yazıları. Yeni bir dost görününce bir kez söyler, sonra yalnız duraksayana. Sahneden bağımsızdır: denemelerdeki yabancı oyuncu da aynı yazıyı okur. */
export class Ipucu13 {
  private cik = 0; private dur = 0; private bindi = false;
  olay(o: Olay) { if (o === 'vapurAtti' || o === 'avucAtti' || o === 'dostAtti') this.cik++; if (o === 'tramKalkti') this.bindi = true; }
  ilerle(d: Dunya, dt = ADIM) { this.dur = d.m.yerde && Math.abs(d.m.vx) < 24 && d.durum === 'oyun' ? this.dur + dt : 0; }
  oku(d: Dunya): Ipucu | undefined {
    const { m, s } = d, C = d.cikis!, S = C.s, L = S.tepe.isik, basta = s.durum === 'basta', sap = (yazi: string, x: number, y: number, alt = false): Ipucu => ({ yazi, dugme: 'sapka', x, y, alt }); if (d.durum !== 'oyun') return;
    if (C.son.hal === 'hazir') return basta && C.son.t > 0.6 ? sap('ışığa at', L.x, L.y + 74, true) : undefined; if (C.son.hal === 'isikta') return C.son.t > 0.8 ? sap('şapkadan çık', L.x, L.y + 74, true) : undefined;
    if (C.ucus.hal === 'ucar') return C.ucus.t > 0.6 && C.ucus.t < 2.4 ? { yazi: 'sağa sola uç', dugme: 'sag', x: m.x, y: m.y + 46, alt: true } : undefined; if (C.mesgul) return;
    if (s.durum === 'tutuldu') { if (C.tutan === 'pasa') return sap('sırtına bin', s.x, s.y - 40); return this.cik < 2 || C.tutmaT > (C.veda === 4 ? 0.45 : 0.9) ? sap('şapkadan çık', s.x, s.y - 50) : undefined; }
    if (basta && m.yerde) {
      const g = S.gecitler[C.siradaki]; if (g) { if (g.kim === 'gemi' ? m.x > g.x2 - 520 : C.vedaT > 1 && this.dur > 0.25) return sap(g.kim === 'gemi' ? 'vapura at' : 'Eldiven\'e at', g.yer[0], g.yer[1] - 46); }
      if (C.kizda && C.vedaT > 1.2) return sap('Karo Kızı\'na at', S.kiz[0], S.kiz[1] - 132); if (C.pasada && C.vedaT > 1.2) return sap('Paşa\'ya at', S.ucus.pasa[0], S.ucus.pasa[1] - 44); if (C.tepeAltinda && this.dur > 0.25) return sap('avcuna at', S.tepe.x + S.tepe.en / 2, S.tepe.y + 60, true);
      if (C.tram.hal === 'gider' && C.binek && !C.yolcular.some((q) => q >= 0)) { const q = S.tramvay.yolcular.find((w) => w.x > m.x - 30 && w.x - m.x < 330); if (q) return { yazi: 'zıpla, yakala', dugme: 'zipla', x: q.x, y: q.y - 34 }; }
      if (!this.bindi && this.dur > 0.6 && m.x > S.katlar[1].x && m.x < S.tramvay.x) return { yazi: 'tramvaya bin', dugme: 'sag', x: S.tramvay.x + 120, y: S.tramvay.y - 20 };
    }
    return s.durum === 'yerde' && s.sure > 0.9 ? sap('şapkadan çık', s.x, s.y - 44) : undefined;
  }
}
