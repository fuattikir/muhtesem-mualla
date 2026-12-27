import * as Phaser from 'phaser';
import './stil.css';
import { hizKur } from './hiz';
import { defter } from './kayit';
import { menuKur } from './menu';
import { calar } from './ses/calar';
import { Acilis } from './sahne/acilis';
import { Kumanda } from './sahne/girdi';
import { el } from './sahne/ortak';
import { Oyun } from './sahne/oyun';
import { tamEkranKur } from './tamekran';
import { tuslariYaz } from './tuslar';

const kutu = el('oyun');
export const kumanda = new Kumanda(el('dokunma'), el('tuslar'));
const yogunluk = () => Math.min(devicePixelRatio || 1, 2.5);
const olcu = () => ({ width: Math.max(1, Math.round(kutu.clientWidth * yogunluk())), height: Math.max(1, Math.round(kutu.clientHeight * yogunluk())) });

class Yukle extends Phaser.Scene {
  constructor() { super('Yukle'); }
  preload() {
    this.load.atlas('dekor', 'resim/dekor.webp', 'resim/dekor.json');
    this.load.atlas('kule', 'resim/kule.webp', 'resim/kule.json');
    this.load.atlas('bardak', 'resim/bardak.webp', 'resim/bardak.json');
    this.load.atlas('halka', 'resim/halka.webp', 'resim/halka.json');
    this.load.atlas('ayna', 'resim/ayna.webp', 'resim/ayna.json');
    this.load.atlas('tren', 'resim/tren.webp', 'resim/tren.json');
    this.load.atlas('kutu', 'resim/kutu.webp', 'resim/kutu.json');
    this.load.atlas('vapur', 'resim/vapur.webp', 'resim/vapur.json');
    for (const r of ['gokDeniz', 'denizA', 'denizB', 'burun10', 'sac10', 'sacK10', 'sacDip10', 'kum10', 'guv10', 'dem10', 'yuzey10', 'duvarS10', 'duvarA10', 'duvarM10', 'duvarK10', 'duvarC10', 'afisSon10', 'tezgah9', 'tezDip9', 'kereste9', 'bant9', 'duvar9', 'pencere9', 'huzme9', 'gokAltin8', 'gokAksam8', 'sehir8a', 'sehir8b', 'sehir8i', 'evler8', 'evArka8', 'kemer8', 'tunel8', 'tunelAgiz', 'parapet8', 'vagonIc', 'vagonOn', 'vagonCati', 'vagonAlt', 'foto8', 'kapak7', 'duvar7a', 'duvar7b', 'aynaIciA', 'aynaIciB', 'sahne7', 'gokHalka', 'sirk6', 'bulut6a', 'bulut6b', 'gokKahve', 'duvar5', 'raf5', 'buhar1', 'buhar2', 'gokKule', 'gokDip', 'petek1', 'petek2', 'arkaplan', 'istanbul', 'tepeler', 'perde', 'gokGece', 'gokKacis', 'dalga1', 'dalga2', 'kararti', 'doku', 'gokMor', 'ortu1', 'ortu2', 'gokSafak', 'cati1', 'cati2']) this.load.image(r, `resim/${r}.webp`);
    const d = el('kapiYazi');
    this.load.on('progress', (p: number) => { d.textContent = `Yükleniyor %${Math.round(p * 100)}`; });
    this.load.on('loaderror', () => { d.textContent = 'Yüklenemedi, sayfayı yenile'; this.registry.set('hata', true); });
  }
  create() {
    if (this.registry.get('hata')) return;
    hizKur(this.game);
    this.scene.launch('Acilis');
    void menu.hazir();
  }
}

const oyun = new Phaser.Game({
  type: Phaser.WEBGL, parent: kutu, backgroundColor: '#0E5552', ...olcu(),
  scale: { mode: Phaser.Scale.NONE }, audio: { noAudio: true }, input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  render: { antialias: true, powerPreference: 'high-performance' }, banner: false, fps: { smoothStep: false }, scene: [Yukle, Acilis, Oyun],
});
oyun.registry.set('kumanda', kumanda);

const boyutla = () => { const o = olcu(); if (o.width !== oyun.scale.width || o.height !== oyun.scale.height) oyun.scale.resize(o.width, o.height); };
new ResizeObserver(boyutla).observe(kutu);

addEventListener('touchend', () => calar.surdur(), { passive: true });
for (const k of ['ipucu', 'duraklatTus']) tuslariYaz(el(k), ['yuru', 'zipla', 'sapka', 'duraklat']);
calar.indir(defter.veri.ilerleme.bolum);
void navigator.storage?.persist?.().catch(() => false); // kaydı kalıcı tutmasını iste
tamEkranKur();
const menu = menuKur(oyun, kumanda);
document.addEventListener('gesturestart', (e) => e.preventDefault());

Object.assign(window, { __oyun: oyun });
