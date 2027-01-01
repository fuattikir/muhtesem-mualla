import * as Phaser from 'phaser';
import './stil.css';
import { hizKur } from './hiz';
import { defter } from './kayit';
import { menuKur } from './menu';
import { oynanir } from './oyun/bolumler';
import { YALNIZ_ORTAK } from './resimler';
import { Resimlik } from './resimlik';
import { calar } from './ses/calar';
import { saklayiciKur } from './sakla';
import { Acilis } from './sahne/acilis';
import { Kumanda } from './sahne/girdi';
import { el } from './sahne/ortak';
import { Oyun } from './sahne/oyun';
import { Sifir } from './sahne/sifir';
import { radyoKur } from './radyo';
import { tamEkranKur } from './tamekran';
import { tuslariYaz } from './tuslar';

const kutu = el('oyun');
export const kumanda = new Kumanda(el('dokunma'), el('tuslar'));
const yogunluk = () => Math.min(devicePixelRatio || 1, 2.5);
const olcu = () => ({ width: Math.max(1, Math.round(kutu.clientWidth * yogunluk())), height: Math.max(1, Math.round(kutu.clientHeight * yogunluk())) });

/** Kalınan bölümün resimlerini yükler, sonra açılışa geçer. Kendisi hep açık kalır: bölümler bunun üstünden değişir. */
class Yukle extends Phaser.Scene {
  constructor() { super('Yukle'); }
  create() { void this.kur(); }
  private async kur() {
    const d = el('kapiYazi'), b = defter.veri.ilerleme.bolum;
    for (;;) {
      try { await resimlik.hazirla(oynanir(b) ? b : 1, (p) => { d.textContent = `Yükleniyor %${Math.round(p * 100)}`; }); break; } catch { d.textContent = 'İnternet bekleniyor'; }
      if (await resimlik.hazirla(YALNIZ_ORTAK).catch(() => false)) break; // kalınan bölüm inmemişse de ana ekran ve inmiş bölümler açılır
      await new Promise<void>((r) => { const t = () => { clearTimeout(s); removeEventListener('online', t); r(); }, s = setTimeout(t, 5000); addEventListener('online', t); }); // ana ekrandan açılan oyunda sayfa yenilenemez: kendi dener
    }
    hizKur(this.game); this.scene.launch('Acilis'); void menu.hazir().then(() => saklayiciKur(calar.indi));
  }
}

const oyun = new Phaser.Game({
  type: Phaser.WEBGL, parent: kutu, backgroundColor: '#0E5552', ...olcu(),
  scale: { mode: Phaser.Scale.NONE }, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  render: { antialias: true, powerPreference: 'high-performance' }, banner: false, fps: { smoothStep: false }, scene: [Yukle, Acilis, Oyun, Sifir],
});
oyun.registry.set('kumanda', kumanda);
const resimlik = new Resimlik(oyun.textures); oyun.registry.set('resimlik', resimlik);

const boyutla = () => { const o = olcu(); if (o.width !== oyun.scale.width || o.height !== oyun.scale.height) oyun.scale.resize(o.width, o.height); };
new ResizeObserver(boyutla).observe(kutu);

addEventListener('touchend', () => calar.surdur(), { passive: true });
for (const k of ['ipucu', 'duraklatTus']) tuslariYaz(el(k), ['yuru', 'zipla', 'sapka', 'duraklat']);
calar.indir(defter.veri.ilerleme.bolum);
void navigator.storage?.persist?.().catch(() => false); // kaydı kalıcı tutmasını iste
tamEkranKur(); radyoKur();
const menu = menuKur(oyun, kumanda, resimlik);
document.addEventListener('gesturestart', (e) => e.preventDefault());

Object.assign(window, { __oyun: oyun });
