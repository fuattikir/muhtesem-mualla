import bilgi from './parcalar.json';

/** muzik: müziğin çarpanı, kacis: kovalamaca katmanının ayrıca çarpanı; ses: efektlerin çarpanı; ara: aynı efektin iki çalışı arasındaki en kısa süre. */
export interface Denge { muzik?: number; kacis?: number; ses?: Record<string, number>; ara?: Record<string, number> }
type Dongu = { kaynak: AudioBufferSourceNode; ses: GainNode };
const DUZEY: Record<string, number> = { cember: 0.55, avucGeldi: 0.24, avucTuttu: 0.46, avucAtti: 0.5, avucKurtardi: 0.46, kapanAcildi: 0.16, kapanKapandi: 0.24, vapurCikti: 0.4, vapurAldi: 0.4, vapurTepede: 0.5, vapurAtti: 0.46, vapurDaldi: 0.34, tramKalkti: 0.46, tramDurdu: 0.36, topGeldi: 0.26, topAtladi: 0.3, topCarpti: 0.5, dostTuttu: 0.42, dostAtti: 0.44, tepede: 0.6, mendilCozuldu: 0.55, isigaVardi: 0.6, oksuruk13: 0.42, gicirti13: 0.3, tekAlkis13: 0.4, alkis13: 0.34, cek13: 0.4, karo13: 0.5, tokmak13: 0.4, dev13: 0.6, asil13: 0.46, trampet13: 0.4, pat13: 0.7, zafer13: 0.68, son13: 0.72, esyaGeldi: 0.3, esyaGitti: 0.16, nobetciUyandi: 0.42, nobetciUyudu: 0.34, nobetciItti: 0.5, nobetciDur: 0.42, askiyaTakildi: 0.5, pasaAldi: 0.4, pervaneGeldi: 0.4, pervaneKapti: 0.5, pervaneDagildi: 0.42, pervaneBirakti: 0.5, kaybolus12: 0.9, buyukKaybolus: 0.8, geriGetirdi: 0.8, pasaKaldirdi: 0.42, lambayaVardi: 0.5, isikGeldi: 1.15, arar12: 0.5, bos12: 0.56, buldu12: 0.55, kahkaha12: 0.62, son12: 1.3, dev12: 0.6, degdi12: 0.66, avuc12: 0.5, kalkar12: 0.6, kilicSaplandi: 0.23, kilicCikti: 0.07, kilicHamle: 0.32, batti: 0.6, yamayaKondu: 0.4, dikildi: 0.6, igneyeBindi: 0.4, sokulme: 0.72, sokukAldi: 0.6, sokukCitir: 0.42, sandikKapandi: 0.7, dansAdimi: 0.26, sandikBitti: 0.66, yirtildi11: 0.75, gerildi11: 0.55, koptu11: 0.72, bakis11: 0.75, pimlendi11: 0.6, son11: 0.72, kulac: 0.3, sicradi: 0.36, sapkaYuzdu: 0.5, nefesAldi: 0.45, nefesAz: 0.6, muslukDondu: 0.55, hickirdi: 0.38, manikaCekti: 0.5, hapsirdi: 0.62, horladi: 0.3, devCekti: 0.7, devHapsirdi: 0.8, kabarcikPatladi: 0.4, tipaCikti: 0.62, selKopurur: 0.32, kapakKapandi: 0.55, kapakDayandi: 0.55, kapakPatladi: 0.62, afis10: 0.6, kilicGirdi: 0.7, zipla: 0.35, halka: 0.46, tuttu: 0.34, birakti: 0.34, savruldu: 0.4, telBitti: 0.5, perdeAcildi: 0.5, kalkti: 0.5, tikir: 0.42, yel: 0.2, kirildi: 0.4, dusecek: 0.6, kapiGeliyor: 0.28, makasGeliyor: 0.36, eveGirdi: 0.5, evdenCikti: 0.45, terlik: 0.5, kutuyaGirdi: 0.5, testere9: 0.42, kutudanCikti: 0.6, kesildi: 0.52, bolundu: 0.5, birlesti: 0.52, sigmadi: 0.5, yapisik: 0.4, asildi: 0.45, ustIndi: 0.34, kapiAcildi: 0.42, kapiKapandi: 0.5, bantDurdu: 0.6, firladi: 0.62, kalpAti: 0.8, nazik9: 0.7, kimi9: 0.85, dalis9: 0.9, iplik9: 0.5, duduk9: 0.6, kolTutuk: 0.4, elAdim: 0.6, tokat: 0.6, bariyereCarpti: 0.5, fren: 0.34, makasDondu: 0.6, kancaAldi: 0.6, sokuldu: 0.5, rayBitti: 0.5, asili: 0.62, kondu: 0.7, tunel: 0.45, piyanoTus: 0.6, indi: 0.4, at: 0.6, cik: 0.8, golge: 0.8, alkis: 0.19, yakalandi: 0.8, bitis: 0.9, sekti: 0.5, yaySekti: 0.7, kayma: 0.34, firca: 0.5, sok: 0.7, kanat: 0.6, kusKapti: 0.6, kusUrktu: 0.6, pasaKapti: 0.85, pasaUrktu: 0.85, simit: 0.6, kart: 0.55, kartlar: 0.6, susam: 0.32, bindi: 0.8, atladi: 0.6, carpti: 0.85, hamle: 0.75, sapkaSekti: 0.4, adim: 0.16, elIndi: 0.95, elBuldu: 0.9 };

/** Son bölümün parçaları kulağa aynı yükseklikte gelsin. */
const BOLGE_PAYI: Record<string, number> = { z12: 0.95, z11: 0.86, z10: 1.18, z9: 0.88, z8: 0.9, z7: 0.99, z6: 1.15, z5: 1.07, z4: 0.94, z3: 0.84, z2: 1, z1: 1.06 };
/** Ses çalar. Katmanlı müzikte üç parça aynı anda akar, yalnızca düzeyleri değişir. */
class Calar {
  private ctx?: AudioContext;
  private ana?: GainNode;
  private depo = new Map<string, AudioBuffer>();
  private ham = new Map<string, Promise<ArrayBuffer | null>>();
  private donguler = new Map<string, Dongu>();
  private istenen: string[] = [];
  private muzikG?: GainNode;
  private efektG?: GainNode;
  private oran = { muzik: 1, efekt: 1, kis: 1 };
  private den: Denge = {}; private sonCalis = new Map<string, number>(); private bas0 = 0;
  /** Bölüme özel denge; verilmezse her ses kendi düzeyinde çalar. */
  denge(d?: Denge) { this.den = d ?? {}; this.uygula(); }
  /** Çalan müziğin başından beri geçen süre: müziğe uyması gereken sesler bununla vurulur. */
  get muzikSuresi() { if (this.ctx?.state !== 'running' || !this.donguler.size) return undefined; const t = this.ctx.currentTime; this.konum += Math.max(0, t - this.bas0) * this.tempo; this.bas0 = Math.max(t, this.bas0); return this.konum; }
  private konum = 0; private tempo = 1;

  /** Açılışta yalnızca giriş müziği, efektler, açılış müziği ve kalınan bölümün müziği iner; ötekiler sırası gelince. */
  indir(bolum = 1) { this.paketIndir('giris'); this.paketIndir('efekt', ['bitis', ...bilgi.sesler]); this.paketIndir('acilis'); this.bolumIndir(bolum); }
  /** Bölümün müziğini önceden indirir; yoksa bir şey yapmaz. */
  bolumIndir(no: number) { this.paketIndir(`muzik${no > 1 ? no : ''}`); this.paketIndir(`ek${no}`); }
  /** Bölümün bir kez çalınan uzun parçaları: müzik sussa da bitişe kadar hazır durur. */
  private ekler: string[] = [];
  private paketIndir(paket: string, adlar = (bilgi.paket as Record<string, string[]>)[paket]) {
    if (!adlar || this.ham.has(adlar[0])) return;
    // Sesler JSON içinde gelir: indirme yöneticileri .mp3 isteklerini kapıp oyunu sessiz bırakabiliyor.
    const p = fetch(`ses/${paket}.json`).then((r) => r.json() as Promise<Record<string, string>>).catch(() => { for (const ad of adlar) this.ham.delete(ad); return null; });
    for (const ad of adlar) this.ham.set(ad, p.then((v) => (v?.[ad] ? Uint8Array.from(atob(v[ad]), (h) => h.charCodeAt(0)).buffer : null)));
  }

  /** Sesler dokunuştan önce çalınamaz ama çözülebilir: böylece ilk dokunuşta beklemeden başlar. */
  async hazirla(...adlar: string[]) {
    try {
      const c = new OfflineAudioContext(2, 1, 48000);
      await Promise.all(adlar.map(async (ad) => { const b = await this.ham.get(ad); if (b && !this.depo.has(ad)) this.depo.set(ad, await c.decodeAudioData(b.slice(0))); }));
    } catch { /* olmazsa ses ilk dokunuştan sonra çözülür */ }
  }

  /** Dokunuş içinde çağrılmalı: telefonlar sesi ancak o zaman açar. */
  async ac() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const oturum = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (oturum) oturum.type = 'playback'; // iPhone sessiz tuşundayken de çalsın
    try { this.ctx = new AudioContext(); } catch { return; }
    const c = this.ctx, sikistir = c.createDynamicsCompressor();
    this.ana = c.createGain(); this.ana.gain.value = 0.9; this.muzikG = c.createGain(); this.efektG = c.createGain();
    this.muzikG.gain.value = this.oran.muzik * (this.den.muzik ?? 1); this.efektG.gain.value = this.oran.efekt;
    this.muzikG.connect(this.ana); this.efektG.connect(this.ana); this.ana.connect(sikistir).connect(c.destination);
    void c.resume(); this.dongulariBaslat();
    await Promise.all(['bitis', ...bilgi.sesler, ...this.istenen, ...this.ekler].map((ad) => this.coz(ad))); this.dongulariBaslat();
  }
  /** Sesi çalınacak hale getirir. Müzik belleği çok yer tuttuğu için yalnızca çalınan bölümünki açık tutulur. */
  private async coz(ad: string) {
    if (!this.ctx || this.depo.has(ad)) return;
    const b = await this.ham.get(ad); if (!b || this.depo.has(ad)) return;
    try { this.depo.set(ad, await this.ctx.decodeAudioData(b.slice(0))); } catch { /* çözülemeyen ses susar */ }
  }

  cal(ad: string, hiz = 1, guc = 1) {
    const b = this.depo.get(ad); if (!b || !this.ctx || !this.ana || this.ctx.state !== 'running') return;
    const ara = this.den.ara?.[ad]; if (ara) { const t = this.ctx.currentTime; if (t - (this.sonCalis.get(ad) ?? -9) < ara) return; this.sonCalis.set(ad, t); }
    const k = this.ctx.createBufferSource(), g = this.ctx.createGain();
    k.buffer = b; k.playbackRate.value = hiz; g.gain.value = (DUZEY[ad] ?? 0.65) * guc * (this.den.ses?.[ad] ?? 1);
    const uzun = ad === 'zafer13' || ad === 'son13'; if (uzun) this.uzunlar.set(ad, { k, g }); k.connect(g).connect(ad === 'bitis' || ad === 'son12' || uzun ? this.muzikG! : this.efektG!); k.start();
  }

  /** ne: 'giris', 'acilis' ya da bölümün müziği ('bolum1', 'bolum2'). */
  muzik(ne: string | null) {
    const no = ne?.startsWith('bolum') ? ne.slice(5) : '', yeni = ne === 'acilis' || ne === 'giris' ? [ne] : no === '13' ? (bilgi.paket as Record<string, string[]>).muzik13 : ne ? ['sakin', 'eldiven', 'kacis'].map((a) => a + (no === '1' ? '' : no)) : [];
    if (yeni.join() === this.istenen.join()) return;
    if (ne) this.ekler = (bilgi.paket as Record<string, string[]>)[`ek${no}`] ?? [];
    this.istenen = yeni; this.katmanlar.clear(); this.acikBolge = no === '13' ? 'z12' : ''; if (no) this.bolumIndir(+no); else this.denge();
    for (const [ad, d] of this.donguler) { this.kaydir(d.ses.gain, 0, 0.7); d.kaynak.stop(this.ctx!.currentTime + 1.6); this.donguler.delete(ad); }
    for (const ad of Object.values(bilgi.paket).flat()) if (!yeni.includes(ad) && !this.ekler.includes(ad)) this.depo.delete(ad); // çalmakta olan kaynak kendi kopyasını tutar
    for (const ad of this.ekler) void this.coz(ad);
    void Promise.all(yeni.map((ad) => this.coz(ad))).then(() => { this.dongulariBaslat(); if (no) this.bolumIndir(+no + 1); }); // sıradaki bölümünki arkada iner
  }

  private dongulariBaslat() {
    if (!this.ctx || !this.ana || !this.istenen.length || this.donguler.size || !this.istenen.every((a) => this.depo.has(a))) return;
    const t = this.ctx.currentTime + 0.05; this.bas0 = t; this.konum = 0; this.tempo = 1;
    for (const ad of this.istenen) {
      const kaynak = this.ctx.createBufferSource(), ses = this.ctx.createGain();
      kaynak.buffer = this.depo.get(ad)!; kaynak.loop = true;
      kaynak.loopStart = bilgi.pay; kaynak.loopEnd = bilgi.pay + (bilgi.sure as Record<string, number>)[ad];
      ses.gain.value = 0; if (ad === this.acikBolge) this.kaydir(ses.gain, 0.6 * (BOLGE_PAYI[ad] ?? 1), 0.8); else if (ad === 'acilis' || ad === 'giris' || ad.startsWith('sakin')) this.kaydir(ses.gain, 0.55, ad.startsWith('sakin') ? 1.6 : 0.5);
      kaynak.connect(ses).connect(this.muzikG!); kaynak.start(t, bilgi.pay);
      this.donguler.set(ad, { kaynak, ses });
    }
  }

  /** Eldiven yaklaşınca ve kaçışta müziğin katmanlarını değiştirir. */
  katman(eldiven: number, kacis: number, tek = false, birlikte = false, hizlan = true) {
    this.duzey('sakin', 0.55 * (1 - (birlikte ? 0.12 : tek ? 1 : 0.62) * eldiven) * (1 - kacis)); this.duzey('eldiven', 0.55 * eldiven); this.duzey('kacis', 0.6 * kacis * (this.den.kacis ?? 1));
    void this.muzikSuresi; this.tempo = kacis > 0.5 && hizlan ? 1.08 : 1; for (const d of this.donguler.values()) this.kaydir(d.kaynak.playbackRate, this.tempo, 0.4);
  }

  /** Son bölümde: hepsi aynı vuruşta akan numaralardan yalnız biri duyulur. */
  bolge(ad: string) {
    const G = 0.6 * (BOLGE_PAYI[ad] ?? 1);
    if (ad === this.acikBolge) return; this.acikBolge = ad; if (!this.ctx) return;
    for (const [k, d] of this.donguler) if (k.startsWith('z')) this.kaydir(d.ses.gain, k === ad ? G : 0, k === ad ? 0.06 : 0.16);
  }
  private acikBolge = '';
  private uzunlar = new Map<string, { k: AudioBufferSourceNode; g: GainNode }>();
  /** Çalmakta olan uzun bir parçayı usulca bitirir. */
  sondur(ad: string, sn = 0.3) { const u = this.uzunlar.get(ad); if (!u || !this.ctx) return; this.kaydir(u.g.gain, 0, sn); u.k.stop(this.ctx.currentTime + sn * 2); this.uzunlar.delete(ad); }

  /** Bir katmanı kendi girişinden yeniden başlatır: kovalamaca döngünün ortasından girmez. */
  bastan(ne: string, gecikme = 0) {
    const ad = this.istenen.find((a) => a.startsWith(ne)), d = ad ? this.donguler.get(ad) : undefined; if (!ad || !d || !this.ctx) return;
    const k = this.ctx.createBufferSource(), t = this.ctx.currentTime + gecikme; k.buffer = this.depo.get(ad)!; k.loop = true; k.loopStart = bilgi.pay; k.loopEnd = bilgi.pay + (bilgi.sure as Record<string, number>)[ad];
    k.connect(d.ses); k.start(t, bilgi.pay); d.kaynak.stop(t); d.kaynak = k;
  }
  private duzey(ne: string, v: number) { const ad = this.istenen.find((a) => a.startsWith(ne)) ?? ne, d = this.donguler.get(ad); if (d && Math.abs((this.katmanlar.get(ad) ?? -1) - v) > 0.001) { this.katmanlar.set(ad, v); this.kaydir(d.ses.gain, v, 0.9); } }
  private katmanlar = new Map<string, number>();
  private kaydir(p: AudioParam, v: number, sn: number) { p.setTargetAtTime(v, this.ctx!.currentTime, sn / 3); }

  /** 0-100 arası kaydırıcı değerleri. 80 olağan düzeydir. */
  duzeyler(muzik: number, efekt: number) { this.oran.muzik = (muzik / 80) ** 1.6; this.oran.efekt = (efekt / 80) ** 1.6; this.uygula(); }
  /** Duraklatınca müzik susmaz, geri çekilir; böylece ses ayarı duyularak yapılır. */
  kis(v: boolean) { this.oran.kis = v ? 0.45 : 1; this.uygula(); }
  private uygula() { if (this.muzikG) this.kaydir(this.muzikG.gain, this.oran.muzik * this.oran.kis * (this.den.muzik ?? 1), 0.15); if (this.efektG) this.kaydir(this.efektG.gain, this.oran.efekt, 0.05); }
  duraklat() { void this.ctx?.suspend(); }
  surdur() { if (!document.hidden) void this.ctx?.resume(); }
}

export const calar = new Calar();
