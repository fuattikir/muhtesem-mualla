# Muhteşem Mualla

Tarayıcıda oynanan 2D platform oyunu. Mualla şapkasını atar, sonra şapkanın olduğu yerden çıkar.

Gösterinin 13 numarası da baştan sona oynanabiliyor. Her numara tek bir yeni oyuncak öğretir; sonuncusu hepsini bir araya getirir.

## Oynanış

| | Telefon (yan tutarak) | Bilgisayar |
|---|---|---|
| Yürü | Soldaki iki düğme | A ve D ya da oklar |
| Zıpla | Sağdaki ok düğmesi | W |
| Şapkayı at, içinden çık | Şapka düğmesi | Boşluk ya da X |

iPhone'da Safari sayfalara tam ekran izni vermez. Bunun için Paylaş menüsünden "Ana Ekrana Ekle"yi seç.

## Geliştirme

```
npm install
npm run dev      # yerelde çalıştırır
npm test         # kuralları ve bölümün geçilebilirliğini sınar
npm run ciz      # resimleri yeniden üretir (Chrome gerekir)
npm run beste    # müziği ve sesleri yeniden üretir (ffmpeg gerekir)
npm run yayinla  # derler ve GitHub Pages'a gönderir
```

TypeScript, Phaser 4 ve Vite ile yapıldı. Çalgı sesleri CC0 lisanslı [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) kütüphanesinden, alkışlar CC0 lisanslı [BigSoundBank](https://bigsoundbank.com) kayıtlarından. Yazı tipi Josefin Sans (SIL OFL).
