import type * as Phaser from 'phaser';
import { ADIM } from './oyun/olcu';
import { KareBekcisi, Saat } from './oyun/saat';
import { el } from './sahne/ortak';

/** Oyunun kare düzenini kurar: her kareye tam sayıda adım verir, telefon hızlı ekrana yetişemezse düzgün yarı hıza geçer. */
export function hizKur(oyun: Phaser.Game) {
  const dongu = oyun.loop as unknown as { callback: (t: number, ms: number) => void }, ciz = dongu.callback, saat = new Saat(), bekci = new KareBekcisi();
  let once = 0, gecen = 0, bas = 0, yenileme = 0, cizilen = 0, kacan = 0; const is: number[] = [];
  const kutu = el('hiz'), dugme = el('hizAc');
  dugme.addEventListener('click', () => { kutu.hidden = !kutu.hidden; dugme.setAttribute('aria-pressed', String(!kutu.hidden)); });
  dongu.callback = (t) => {
    const ms = Math.max(0, t - once); once = t; gecen += ms;
    if (!oyun.registry.get('durakladi')) bekci.olc(ms);
    yenileme++; if (ms > bekci.ekran * 1.6) kacan++;
    if (!bekci.yari || gecen > bekci.ekran * 1.5) { // yarı hızda iki yenilemede bir çizilir; geç gelen kare ritmi kaydırmaz
      const n = saat.adim(gecen); gecen = 0;
      if (n) { const b = performance.now(); ciz(t, n * ADIM * 1000); is.push(performance.now() - b); cizilen++; }
    }
    if (t - bas < 1000) return;
    if (!kutu.hidden) {
      const sn = (t - bas) / 1000; is.sort((a, b) => a - b);
      kutu.textContent = `Ekran ${Math.round(yenileme / sn)}, çizilen ${Math.round(cizilen / sn)}${bekci.yari ? ' (yarı hız)' : ''}, kaçan %${Math.round((100 * kacan) / Math.max(1, yenileme))}, iş ${(is[Math.floor(is.length * 0.95)] ?? 0).toFixed(1)} ms, ${oyun.scale.width}×${oyun.scale.height}`;
    }
    bas = t; yenileme = cizilen = kacan = 0; is.length = 0;
  };
}
