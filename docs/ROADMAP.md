# Bilad — yedek depo geliştirme planı

## Güvenli geliştirme ilkeleri
- Bu depo, `Oyunum` ana deposundan bağımsız deney alanıdır.
- İlk aşamada mevcut kayıt şeması ve oyun ekonomisi değiştirilmez.
- Yeni şehir göstergeleri salt okunur ve türetilmiş değerlerdir; kayıt dosyasına yazılmaz.
- Her sistem küçük adımlarla eklenir ve mümkün olduğunda Node.js testleriyle doğrulanır.

## Aşamalar
1. **Şehir simülasyonu:** nüfus, konut kapasitesi, sağlık, eğitim, istihdam, ekonomi altyapısı ve memnuniyet göstergeleri.
2. **NPC yaşam döngüsü:** vatandaş rolleri, iş/uyku/dinlenme döngüsü ve şehir ihtiyaçları.
3. **Ekonomi:** şehir üretimi, tüketim, vergi tabanı ve iş gücü bağlantıları.
4. **Sunucu otoritesi:** para, envanter, savaş ve pazar işlemlerinde sunucu doğrulaması.
5. **Arayüz:** mobil navigasyon, şehir kartları, okunabilirlik ve tutarlı görsel hiyerarşi.

## Mimari hedef
- `js/core/`: zaman, kayıt, olaylar ve ortak yardımcılar
- `js/world/`: bölgeler, şehirler ve harita
- `js/simulation/`: nüfus, ihtiyaçlar, NPC ve ekonomi simülasyonu
- `js/ui/`: ekranlar ve bileşenler
- `server/`: sunucu tarafı doğrulama ve çok oyunculu servisler

Mevcut oyun tek dosyada yoğunlaştığı için ilk değişiklikler geriye dönük uyumlu, küçük modüller halinde yapılır. Büyük çaplı bölme ancak bağımlılıklar haritalandıktan sonra yapılacaktır.
