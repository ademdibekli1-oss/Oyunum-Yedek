# Bilad — yedek depo geliştirme planı

## Güvenli geliştirme ilkeleri
- Bu depo, ana `Oyunum` deposundan bağımsız geliştirme alanıdır.
- Var olan kayıt şeması korunur; yeni modüller önce saf hesaplama fonksiyonları olarak eklenir.
- Para, stok ve seviye değişiklikleri doğrulama geçmeden uygulanmaz.
- Her mekanik küçük adımlarla eklenir ve Node.js testleriyle doğrulanır.
- NPC davranışları bu aşamada kapsam dışıdır.

## Aşamalar
1. **Ekonomi çekirdeği:** vergi, ücret, kamu gideri, ticaret dengesi, bütçe ve enflasyon hesapları.
2. **Üretim ve tüketim:** kaynak zincirleri, girdi/çıktı, kapasite, depo ve piyasa fiyatı.
3. **Şehir ve bölgeler:** nüfus, konut, sağlık, eğitim, istihdam, altyapı ve şehir memnuniyeti.
4. **Ülke yönetimi:** bütçe politikaları, vergiler, kararlar, seçim ve kamuoyu.
5. **Diplomasi ve savaş:** anlaşmalar, ilişkiler, savaş gerekçesi, lojistik, cephe ve barış şartları.
6. **Teknoloji:** dallanan araştırma ağacı ve üretim/askeri/sivil etkiler.
7. **Arayüz:** tutarlı renk sistemi, okunabilir veri kartları, mobil navigasyon ve harita etkileşimi.
8. **Kayıt ve kalite:** kayıt uyumluluğu, hata testleri, performans ve geriye dönük test.

## Mimari hedef
- `js/core/`: zaman, kayıt, olaylar ve ortak yardımcılar
- `js/world/`: bölgeler, şehirler ve harita
- `js/simulation/`: nüfus ve ekonomi simülasyonu
- `js/systems/`: diplomasi, savaş, araştırma ve ticaret kuralları
- `js/ui/`: ekranlar ve bileşenler
- `server/`: ileride sunucu doğrulaması ve çok oyunculu servisler

Büyük çaplı dosya bölme, mevcut tek dosyalı oyunun bağımlılıkları haritalanmadan yapılmayacaktır.
