import bilgi from './parcalar.json';

type Dongu = { kaynak: AudioBufferSourceNode; ses: GainNode };
const DONGULER = ['acilis', 'sakin', 'eldiven', 'kacis'];
const DUZEY: Record<string, number> = { zipla: 0.35, indi: 0.4, at: 0.6, cik: 0.8, golge: 0.8, alkis: 0.19, yakalandi: 0.8, bitis: 0.9, sapkaSekti: 0.4, adim: 0.16, elIndi: 0.95, elBuldu: 0.9 };

/** Ses çalar. Katmanlı müzikte üç parça aynı anda akar, yalnızca düzeyleri değişir. */
class Calar {
  private ctx?: AudioContext;
  private ana?: GainNode;
  private depo = new Map<string, AudioBuffer>();
  private ham = new Map<string, Promise<ArrayBuffer | null>>();
  private donguler = new Map<string, Dongu>();
  private istenen: string[] = [];
  private _sessiz = false;

  /** Dosyaları indirmeye başlar; çözme işi ilk dokunuştan sonra yapılır. */
  indir() {
    if (this.ham.size) return;
    // Sesler JSON içinde gelir: indirme yöneticileri .mp3 isteklerini kapıp oyunu sessiz bırakabiliyor.
    for (const [paket, adlar] of [['efekt', ['bitis', ...bilgi.sesler]], ['muzik', DONGULER]] as const) {
      const p = fetch(`ses/${paket}.json`).then((r) => r.json() as Promise<Record<string, string>>).catch(() => null);
      for (const ad of adlar) this.ham.set(ad, p.then((v) => (v?.[ad] ? Uint8Array.from(atob(v[ad]), (h) => h.charCodeAt(0)).buffer : null)));
    }
  }

  /** Dokunuş içinde çağrılmalı: telefonlar sesi ancak o zaman açar. */
  async ac() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const oturum = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (oturum) oturum.type = 'playback'; // iPhone sessiz tuşundayken de çalsın
    try { this.ctx = new AudioContext(); } catch { return; }
    const c = this.ctx, sikistir = c.createDynamicsCompressor();
    this.ana = c.createGain(); this.ana.gain.value = this._sessiz ? 0 : 0.9;
    this.ana.connect(sikistir).connect(c.destination);
    void c.resume();
    await Promise.all([...this.ham].map(async ([ad, p]) => {
      const b = await p; if (!b) return;
      try { this.depo.set(ad, await c.decodeAudioData(b)); } catch { return; }
      if (this.istenen.includes(ad)) this.dongulariBaslat();
    }));
  }

  cal(ad: string, hiz = 1, guc = 1) {
    const b = this.depo.get(ad); if (!b || !this.ctx || !this.ana || this.ctx.state !== 'running') return;
    const k = this.ctx.createBufferSource(), g = this.ctx.createGain();
    k.buffer = b; k.playbackRate.value = hiz; g.gain.value = (DUZEY[ad] ?? 0.65) * guc;
    k.connect(g).connect(this.ana); k.start();
  }

  muzik(ne: 'acilis' | 'bolum' | null) {
    const yeni = ne === 'acilis' ? ['acilis'] : ne === 'bolum' ? ['sakin', 'eldiven', 'kacis'] : [];
    if (yeni.join() === this.istenen.join()) return;
    this.istenen = yeni; this.duzeyler.clear();
    for (const [ad, d] of this.donguler) { this.kaydir(d.ses.gain, 0, 0.7); d.kaynak.stop(this.ctx!.currentTime + 1.6); this.donguler.delete(ad); }
    this.dongulariBaslat();
  }

  private dongulariBaslat() {
    if (!this.ctx || !this.ana || !this.istenen.length || this.donguler.size || !this.istenen.every((a) => this.depo.has(a))) return;
    const t = this.ctx.currentTime + 0.05;
    for (const ad of this.istenen) {
      const kaynak = this.ctx.createBufferSource(), ses = this.ctx.createGain();
      kaynak.buffer = this.depo.get(ad)!; kaynak.loop = true;
      kaynak.loopStart = bilgi.pay; kaynak.loopEnd = bilgi.pay + (ad === 'acilis' ? bilgi.acilis : bilgi.sure);
      ses.gain.value = 0; if (ad === 'acilis' || ad === 'sakin') this.kaydir(ses.gain, 0.55, ad === 'acilis' ? 0.5 : 1.6);
      kaynak.connect(ses).connect(this.ana); kaynak.start(t, bilgi.pay);
      this.donguler.set(ad, { kaynak, ses });
    }
  }

  /** Eldiven yaklaşınca ve kaçışta müziğin katmanlarını değiştirir. */
  katman(eldiven: number, kacis: number) {
    this.duzey('sakin', 0.55 * (1 - 0.62 * eldiven) * (1 - kacis)); this.duzey('eldiven', 0.55 * eldiven); this.duzey('kacis', 0.6 * kacis);
    for (const d of this.donguler.values()) this.kaydir(d.kaynak.playbackRate, kacis > 0.5 ? 1.08 : 1, 0.4);
  }

  private duzey(ad: string, v: number) { const d = this.donguler.get(ad); if (d && Math.abs((this.duzeyler.get(ad) ?? -1) - v) > 0.001) { this.duzeyler.set(ad, v); this.kaydir(d.ses.gain, v, 0.9); } }
  private duzeyler = new Map<string, number>();
  private kaydir(p: AudioParam, v: number, sn: number) { p.setTargetAtTime(v, this.ctx!.currentTime, sn / 3); }

  get sessiz() { return this._sessiz; }
  set sessiz(v: boolean) { this._sessiz = v; if (this.ana) this.kaydir(this.ana.gain, v ? 0 : 0.9, 0.1); }
  duraklat() { void this.ctx?.suspend(); }
  surdur() { if (!document.hidden) void this.ctx?.resume(); }
}

export const calar = new Calar();
