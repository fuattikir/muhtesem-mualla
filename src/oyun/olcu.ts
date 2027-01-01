// Oyunun bütün hareket ölçüleri. Birim: iPhone 12 yatay ekranında bir nokta (844 x 390). y aşağı doğru büyür.
export const ADIM = 1 / 120;

export const BOY = 60;
export const EN = 28;

export const KOSU = 210;
export const ZIPLA = 104;
export const TEPE = 0.36;
export const G = (2 * ZIPLA) / TEPE ** 2;
export const V0 = (2 * ZIPLA) / TEPE;
export const DUS_CARPAN = 1.5;
export const KES_CARPAN = 2.8;
export const EN_HIZLI_DUSUS = 720;
export const HOSGORU = 0.1;
export const TAMPON = 0.12;
export const IVME = { yer: 2000, hava: 1500, durYer: 2400, durHava: 900 };

export const SAPKA = { vx: 420, vy: 380, g: 1200, firla: 72, omur: 4, elYuksekligi: 34, enUzak: 700, yari: 15, boy: 18 };
export const FIRLA_HIZI = Math.sqrt(2 * G * SAPKA.firla);

export const EL = { iner: 0.22, yoklar: 1.6, bosYoklar: 0.5, cekilir: 0.45, bekle: 1.2, kavrama: 46, kovalaHizi: 165, kovalaGeri: 190, kovalaEnUzak: 205, oyalanir: 1.2, yetisHizi: 330 };

/** Mendil şelalesinde kayış: hız sınırı, frenleyince hız, hızlanma; hız fazlasının havada ve yerde sönmesi. */
export const KAY = { hiz: 390, yavas: 150, ivme: 640, havaSonum: 240, yerSonum: 900, sapka: 350 };
/** Gergin mendil: kendiliğinden, zıpla basılıyken ve şapkayı ne kadar yükseğe fırlatır. */
export const YAY = { kucuk: 160, buyuk: 236, sapka: 190, pay: 0.1 };

/** Kuşlar: uçuş ve dönüş hızı, şapkayı kapma ve üstüne atılma uzaklığı, yolun sonunda bekleme, şapkanın kuşun altındaki yeri; şapka kuştayken Mualla'nın süzülme hızı. */
export const KUS = { hiz: 345, donus: 520, kapma: 72, atilma: 145, atilmaHizi: 640, bekle: 4, aski: 24, basta: -22, pasaHizi: 520, suzulme: 190 };

/** Paşa'nın sırtında uçuş. ara: Eldiven'in uzaklığı; her çarpma onu yaklaştırır, temiz uçuş uzaklaştırır. */
export const UCUS = { hiz: 262, hizli: 312, yavas: 205, dikey: 285, kaldir: 1150, dusur: 860, sersem: 1.15, araIlk: 330, araOlagan: 275, araKayip: 66, araKazanc: 34, hamleArasi: 3.3, hamleBoyu: 165, kavrama: 50 };

/** İskambil kulesi. titrer: basılan kırmızı kartın düşmesine kalan süre; yenisi, gelir: yeni kartın gelişi; acik: çevrilen takımın açık kaldığı süre; domino: takımın sırayla açılması. el*: alttan gelen Eldiven. dusus, suzul: düşüş hızları. */
export const KULE = { titrer: 0.8, titrerKacis: 1.1, yenisi: 1.1, gelir: 0.3, acik: 5.5, domino: 0.11, kapaliYari: 44, onden: 200, elIlk: 400, elHiz: 44, elYan: 150, enUzak: 215, yetis: 250, tepeBekle: 1.15, hamleArasi: 2.4, hamleBoyu: 88, dususYan: 260, dusus: 470, suzul: 235, /** Düşüşteki harf: Mualla bu kadar üstündeyken süzülmeye başlar; ortadan iki yana bu kadar salınır. */ harfOnce: 170, harfSalin: 190 };

/** Bardaklar. agiz: ağız çapı, govde: boy, yari: dik bardakta içine düşülen yarım en. *Hiz: en az çıkış hızları; daha hızlı giren o hızla, çaprazdan kat kadar hızlı çıkar. gecis: içeride geçen süre. */
export const BARDAK = { agiz: 96, govde: 120, fincan: 46, yari: 36, yanHiz: 430, yukariHiz: 650, egikHiz: 600, kat: 1.15, gecis: 0.13, kayma: 0.5, haber: 0.6, goster: 1.1, yanlis: 0.8, dogru: 0.75 };

/** Halkalar. r: halkanın yarıçapı, aski: tutulan yerden ayağa; olagan, buyuk: salınımın kendiliğinden ve yön tuşuyla vardığı açı; guc: oraya varma gücü. itme, zip, enHiz: bırakınca fırlayış; onde: bu açıdan sonra öne savrulmuş sayılır; tepePayi: tepede kalan hız. tel*: telde kayış. enAz: tutunur tutunmaz bırakılmaz. ayirma, perde: Eldiven'in geçmiş halkaları ayırma süresi; asma: ayırdığını yeni yerine asması; yoklar: halkadaki şapkayı tuttuğu süre; kavrama: asılı Mualla'ya yetişme uzaklığı; niyet: az erken basılınca öne savrulana kadar beklenen süre; kilPayi: bu kadar yaklaşmışken kurtulmak sayılır. */
export const HALKA = { r: 40, g: 1500, aski: 74, tutYan: 46, tutUst: 84, tutAlt: 50, olagan: 0.84, buyuk: 1.12, guc: 5, enAzHiz: 2.2, sapkaHizi: 2.6, itme: 1.34, zip: 300, onde: 0.3, tepePayi: 0.74, enHiz: 490, bekle: 0.45, enAz: 0.1, sapkaPay: 34, kilitPayi: 66, atisX: 470, atisY: 490, sapkaOmur: 6, telHiz: 430, telIvme: 900, telSavur: 3.4, telDonus: 0.7, telGeri: 620, ayirma: 0.7, asma: 0.55, yoklar: 1.3, perde: 0.7, kavrama: 95, kilPayi: 225, niyet: 0.34 };
/** Dolunay. pay: kenarına tutunma payı; genis: aydan aya uçarken bu pay; savur, zip: teğet ve yukarı fırlayış hızı; enAzZip: ne zaman bırakılırsa bırakılsın yukarı en az bu hızla çıkılır; niyet: yükselirken erken basan bu kadar bekletilir; hafif: ondan ayrılınca bu kadar süre yerçekimi `cekim` katına iner, ayda zıplar gibi. */
export const DOLUNAY = { pay: 34, genis: 58, savur: 470, zip: 150, enAzZip: 330, niyet: 0.6, hafif: 1.15, cekim: 0.5 };

/** Aynalı dolap. yari, boy: ortadaki dolabın gövdesi; cam: camın kalınlığı; pay: kapıya dayanma payı; kavusma: ikisinin birlikte beklemesi gereken süre; dolap: içeride geçen süre. */
export const AYNA = { yari: 44, boy: 136, cam: 16, pay: 5, kavusma: 0.06, dolap: 0.85 };

/** Tramvay. cati, taban: çatının ve vagon arasındaki sahanlığın yüksekliği; aralik, uzun: iki vagon arası; uzunu ancak şapkayla geçilir. kapi, kapiAlt: alçak kapının kalınlığı ve altı; kol*: bariyer kolunun yarım eni ve yüksekliği; makas*: kolun şapkaya açık yüksekliği. kanca: pedalın vagonun arka ucuna uzaklığı; arkaVx: arkaya atılan şapkanın hızı; oyala, atilis: Eldiven'in şapkada oyalanması ve ona atılma hızı; geri: geri alma hızı. */
export const TREN = { cati: 440, taban: 526, aralik: 96, uzun: 205, kapi: 150, kapiAlt: 430, kapiUst: 190, evTaban: 372, evHamle: 36, terlik: 0.34, siper: 56, kol: 20, kolUst: 402, kolAlt: 422, makasUst: 296, makasAlt: 432, kanca: 205, oyala: 2.8, atilis: 460, geri: 300, sersem: 0.4, sonErken: 1, sonBekle: 2.4, sonHiz: 390 };

export const DUSME_SINIRI = 720;
export const SURE = { yakalandi: 1.7, dustu: 0.9 };

/** İkiye bölünen Mualla. bacak, ust: yarıların boyu; kosu, zipla: yalnız bacakların hızı ve zıplama yüksekliği; aski: tutulan ipten belin altına; tampon: erken çağırınca beklenen süre; temas: altında durunca birleşme süresi; kapiBekle: ip bırakılınca kapının açık kaldığı süre; elHiz: Eldiven'in yalnız kalan üst yarıya uzanışı, elSasar: önce ne kadar şaşırdığı; savrulma: banda uçuş; tahta: tahterevallinin yarım boyu, firlat*: bacakları fırlatışı; kutu*: yıldızlı kutudaki sahne. */
export const IKIYE = { atilis: 340, yayY: 770, yayX: 350, bacak: 30, ust: 36, kosu: 226, zipla: 172, aski: 58, tampon: 0.4, temas: 0.32, kapiBekle: 0.9, elHiz: 112, elSasar: 0.7, savrulma: 0.62, kurtulus: 0.55, tahta: 88, firlatY: 1040, firlatX: 400, kutu: 3.4, kutuKisa: 1.5, kutuYari: 46, kutuAra: 96 };
/** Su altı. kosu, ivme: yüzerken yatay hız; kulac: bir kulacın yukarı itişi, ara: basılı tutunca kulaç aralığı; cekim, bat: suda ağırlık ve en hızlı batış; bel, bas: suda sayılmak ve nefes için bakılan yerler; nefes: bir nefesin süresi; sapka*: şapkanın sudaki yüzüşü; cekis, mola: manikanın içine çekişi ve dinlenişi; yonet: uçarken yön verme; akis: suyun yükselme hızı; tutar: hıçkırığın tutulduğu süre; sel*: kaçıştaki selin hızı, en uzak kaldığı yer, yetişmesi, lambadan sürdürünce uzaklığı, beklemesi. */
export const DERIN = { torpido: 430, kosu: 262, ivme: 1900, kulac: 330, ara: 0.36, bekle: 0.13, cekim: 480, bat: 215, bel: 28, bas: 46, nefes: 10, kaynakPay: 36, sapkaVx: 500, sapkaCik: 235, sapkaSure: 1.5, sapkaDur: 0.35, nisan: 340, manikaPay: 42, cekis: 0.4, cekisDev: 1.15, mola: 1, yonet: 210, akis: 200, tutar: 3.2, balonPay: 40, balonAlir: 0.25, selHiz: 208, selUzak: 170, selYetis: 360, selGeri: 400, selBekle: 0.75, asansor: 350 };
/** Yolu gösteren pulların Mualla'ya ve uçan şapkaya değme uzaklığı. */
export const PUL = { govde: 38, sapka: 34, dizi: 112 };
export const V0_BACAK = Math.sqrt(2 * G * IKIYE.zipla);
/** Kılıç Sandığı. vurus: bir vuruşun saniyesi (müzikle aynı); batma, cikis: dik kılıcın inişi ve kalkışı; hamle, donus: yatay kılıcın atılışı ve geri çekilişi; en, boy: saplı kılıcın eni ve boyu; kos: üstüne basılan yatay kılıcın uzunluğu, kosPay: arkasındaki eteğin basılan kısmı; sersem: değince geçen süre; dikis: şapka konduktan sonra yamanın dikilme süresi; dikisHizli: kaçışta dikilme süresi; dikisTutar: şapka konunca ve dikilince söküğün duraksadığı süre; nisan, atis: şapkanın yamaya yönelme uzaklığı ve hızı; igne*: binilen iğnenin boyu ve hızı; sokuk*: arkadan sökülen astarın hızı, en uzak kaldığı yer, yetişmesi, lambadan sürdürünce uzaklığı, beklemesi. */
export const KILIC = { vurus: 0.5, batma: 0.1, cikis: 0.24, hamle: 0.2, donus: 0.36, en: 20, boy: 190, kos: 150, kosPay: 24, sersem: 0.4, dikis: 0.27, dikisHizli: 0.24, yay: 1.42, kapanUzak: 52, kapanVurus: 0.84,  dikisTutar: 0.6, nisan: 480, atis: 780, igneBoy: 250, igneHiz: 240, igneYavas: 24, sokukHiz: 228, sokukUzak: 128, sokukYetis: 380, sokukGeri: 420, sokukBekle: 0.8 };

/** Büyük Kayboluş. basta, ucan, yerde, pervane, lamba, es: ışığın yarıçapı şapka başta, uçarken, dururken, pervanelerdeyken, yol lambasında, geri gelenlerin yanında. kal: ışık çekilince eşyanın durduğu süre; pay: sınırda titremesin diye. uyanma, dalma: nöbetçinin; nobet*: gövdesi. menzil, atis: askıya atış; getir: Paşa'nın şapkayı getirmesi. p*: pervaneler. tanisma: karşılaşmanın süresi; geriPay: geri gelenin yakınlığı; kaldir: şapkanın lambaya çıkışı. daral*: karanlıkta baştaki şapkanın ışığı bu kadar sonra, bu sürede, bu yarıçapa kadar kapanır; şapka atılınca yeniden açılır. */
export const ISIK = { basta: 135, ucan: 150, yerde: 165, pervane: 160, lamba: 150, es: 140, kal: 0.6, pay: 12, uyanma: 0.1, dalma: 0.35, nobetPay: 8, nobetYari: 24, nobetBoy: 150, menzil: 440, atis: 640, getir: 0.75, pKap: 0.5, pHiz: 200, pOnde: 94, pEnAz: 184, pEnCok: 300, pDagil: 1.1, tanisma: 3.8, tanismaKisa: 1.2, geriPay: 118, kaldir: 0.7, daralBekle: 1.2, daralSure: 5.2, daralEn: 26 };

/** Şapkadan Sihirbaz. tutar: dostun şapkayı bekletme süresi; kalkar: kaldırma süresi; atis: şapkanın dosta uçuş hızı; kart*: Karo Kızı'nın sıradaki kartı serişi, cepAra: son kartı arayışı; ucus*: Paşa'nın hızları, yorgun: tepeye yakın hızı; kurtar: düşeni tutma, çöküş, geri atma; soz: tepedeki sahnenin anları; yalniz: Mualla çıkınca geride kalana bakılan süre; yolcu: tramvayda eşyayı yakalama uzaklığı; sokuk*: söküğün ilk uzaklığı, ensesine geldiği uzaklık, oradaki hızı ve geride kalırsa yetişme hızı. */
export const CIKIS = {
  tutar: 12, kalkar: 0.4, atis: 860, atisIsik: 250, hop: 44, tramBekle: 0.3, tramRampa: 0.8, kartEn: 118, kartGelir: 0.12, cepAra: 0.85, ucusYan: 400, ucusHiz: 315, ucusYorgun: 270, ucusHizli: 50, kurtar: [0.14, 0.34, 0.62],
  soz: { uzat: 0.2, dener: 0.5, hayir: 1.5, coz: 1.9, cozuldu: 2.7, indi: 3.1, vardi: 3.7, bagladi: 4.3, hazir: 5.1 }, sozKisa: 0.5, yalniz: 1.9, 
  /** Bariyer kolu: çatıdan bu kadar yukarıdadır; yüksek olanı uzun zıplayış ister. sersem: çarpınca kumandasız kalınan süre. */ kolBoy: 30, kolYuksek: 58, sersem: 0.42,
  /** Kırmızı kart: basınca bu kadar durur, bu kadar sonra yeniden serilir. */ kartDurur: 0.9, kartDoner: 1.5, /** Son koşunun tahtaları: eni, basınca durduğu süre. */ tahtaEn: 124, tahtaDurur: 0.5,
  /** Yoldaki dam parçasının kalınlığı ve çarpınca kumandasız kalınan süre. */ catiBoy: 62, catiSersem: 0.34,
  /** Söküğün huyu. yakin: ensede ağırlaştığı uzaklık, hiz: oradaki hızı, yetis: uzaktayken. */
  sokuk: { yanYakin: 112, yanHiz: 15, yanYetis: 250, tramIlk: 230, tramYakin: 62, tramKapanir: 60, tramCarpma: 118, ucusIlk: 330, ucusCarpma: 70, kartIlk: 270, altYakin: 118, altHiz: 17, altYetis: 230, sonIlk: 270, sonYakin: 80, sonHiz: 18, sonYetis: 215, bekle: 1.7 },
};
