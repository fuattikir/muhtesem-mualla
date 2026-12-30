import type { Bolum } from './bolum';
import { BOLUM1 } from './bolum1';
import { BOLUM2 } from './bolum2';
import { BOLUM3 } from './bolum3';
import { BOLUM4 } from './bolum4';
import { BOLUM5 } from './bolum5';
import { BOLUM6 } from './bolum6';
import { BOLUM7 } from './bolum7';
import { BOLUM8 } from './bolum8';
import { BOLUM9 } from './bolum9';
import { BOLUM10 } from './bolum10';
import { BOLUM11 } from './bolum11';
import { BOLUM12 } from './bolum12';
import { BOLUM13 } from './bolum13';

/** Gösterinin tamamı 13 numaradır; burada yalnızca oynanabilenler durur. */
export const NUMARA_SAYISI = 13;
export interface Numara { bolum: Bolum; ad: string; /** Lambaların yeri değişince artar: eski yapıda kalınmış lamba geçersizdir, bölüm başından sürdürülür. */ yapi?: number; /** Bölüm başındaki ara yazı. */ giris: string; /** Bölüm bitince, amacın neresinde olduğumuz. */ son: string }
/** Kumpanyaya katılanlar: bölüm numarası ve ad. */
export const KUMPANYA: [number, string][] = [[3, 'Paşa'], [4, 'Karo Kızı'], [13, 'Eldiven'], [13, 'Sihirbaz']];
/** Yazıları Mualla kendi ağzından, defterine not düşer gibi yazar: giris bölüm başlarken, son bölüm bitince. */
export const NUMARALAR: Record<number, Numara> = {
  1: { bolum: BOLUM1, ad: 'Şapkadan Tavşan', giris: 'Tam iki bin gece kulağımdan çekildim. Alkış ona kaldı, kulak ağrısı bana. Bu gece kendim çıkıyorum.', son: 'Çıktım! Dizlerim titriyor ama kulaklarım yerinde.' },
  2: { bolum: BOLUM2, ad: 'Bitmeyen Mendil', giris: 'Sihirbazın “yok ettim” dediği ne varsa buraya düşmüş. Mendiller, paralar, birinin alyansı… Bunca yıl kimse gelip toplamamış.', son: 'Onun afişini buldum, altında ufacık “ve tavşanı” yazıyor. Arkasını çevirdim, kendi adımı yazdım.' },
  3: { bolum: BOLUM3, ad: 'Güvercinler', giris: 'Damlarda fesli bir güvercin dolaşıyor, adı Paşa. Bir gösteride kaybolmuş, yerine benzerini koymuşlar. Hâlâ içinde dert.', son: 'Paşa bizimle geliyor. Gözü şapkamda, biliyorum. Bozmuyorum.' },
  4: { bolum: BOLUM4, ad: 'İskambil Kulesi', giris: 'Karo Kızı bu kuleyi nefesini tuta tuta dikmiş. Siyah kartları sağlam, kırmızıları pek alıngan, üstünde oyalanmaya gelmiyor.', son: 'Kuleyi yıktım, mahcubum. Karo Kızı kızmadı. Bir kartını cebine koydu, takıldı peşime.' },
  5: { bolum: BOLUM5, ad: 'Üç Bardak', giris: 'Bardağın birine giriyorum, öbüründen çıkıyorum, üstüm başım çay kokuyor. Yıldızlı bardağı gözden kaçırmayayım.', son: 'Son bardağın altından bir eldiven çıktı, içi bomboş. Bırakıp gidemedim, cebime koydum.' },
  6: { bolum: BOLUM6, ad: 'Halkalar', giris: 'Altımda bulut, üstümde yıldız. Halkayı ne erken bırakacaksın ne geç. Şaşıran ağı boyluyor.', son: 'Koca Eldiven gece boyu peşimdeydi. Düşürdüğüm halkaları bir bir yerine astığını görünce biraz utandım.' },
  7: { bolum: BOLUM7, ad: 'Aynalı Dolap', giris: 'Aynadaki de Mualla ama inatçı: ben sağa gidince o sola gidiyor. Dolap da ikimizi birden görmeden açılmıyor.', son: 'Aynada bizim sahneyi gördüm. Masa orada, Eldiven orada, kolun içinde kimse yok. Ben bunca yıl kimden kaçtım?' },
  8: { bolum: BOLUM8, ad: 'Havada Duran Tavşan', giris: 'Bu tramvay yıllar önce bir gösteride kaybolmuş, hâlâ durağını arıyor. Bilet sormadı. Ben de götürürüm dedim.', son: 'Ray bitti, biz devam ettik. Bir an öylece havada kaldık. Tramvay da en az benim kadar şaştı.' },
  9: { bolum: BOLUM9, ad: 'İkiye Bölünen Kutu', giris: 'Kutudan iki parça çıktım. Üst yanım ağır, bacaklarım havai. Şapkaya yalnız üst yanım sığıyor, bacaklar başının çaresine bakacak.', son: 'Eldiven beni yakaladı. Gözümü yumdum, kulağımı bekledim. Beni usulca kenara koydu, şapkada başkasını aradı.' },
  10: { bolum: BOLUM10, ad: 'Kayıp Vapur', giris: 'İpliğin ucu, suyun dibinde uyuyan bir vapura iniyor. Yüzerim yüzmesine de nefesim kısa. İyi ki şapkanın içi hava dolu.', son: 'Kamarada eski bir afiş asılı. Adamın bir eli çıplak. Eldiven önünden ayrılmak istemedi.' },
  11: { bolum: BOLUM11, ad: 'Kılıç Sandığı', giris: 'Şapka sökülüyor. Eldiven iğneyi ipliği kapmış ama gözü yok ki görsün. Yeri ben gösteriyorum: şapkam nereye, dikiş oraya.', son: 'Yırtığı kılıçlarla tutturduk, toplu iğne niyetine. Bir terzi görse ağlar.' },
  12: { bolum: BOLUM12, ad: 'Büyük Kayboluş', giris: 'Şapkanın dibi zifirî karanlık. Işığı nereye tutsam, kaybolan bir şey beliriveriyor. Meğer hepsi bir bakan bekliyormuş.', son: 'Buldum onu. Yok etmeyi ezbere biliyor, geri getirmeyi kimse öğretmemiş. Ben biliyorum, iki bin gece çalıştım.' },
  13: { bolum: BOLUM13, ad: 'Şapkadan Sihirbaz', yapi: 2, giris: 'Buradan çıkmasını bir tek ben biliyorum. Omuz verdiler, beni yukarı kaldırıyorlar. Söz verdim, çıkar çıkmaz hepsini çekeceğim.', son: 'Herkes dışarıda. Saydım, bir daha saydım. Eksik yok.' },
};
export const oynanir = (no: number) => no in NUMARALAR;
export const yapisi = (no: number) => NUMARALAR[no]?.yapi ?? 1;
export const numara = (no: number) => NUMARALAR[no] ?? NUMARALAR[1];
