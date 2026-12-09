# Bilad — geliştirme kopyası

Bu depo, ana [Oyunum](https://github.com/ademdibekli1-oss/Oyunum) projesinden ayrılmış güvenli geliştirme alanıdır. Deneysel değişiklikler burada yapılır; ana depo korunur.

## Eklenen sistemler
- Şehir göstergeleri: konut kapasitesi, sağlık, eğitim, istihdam, ekonomi altyapısı ve memnuniyet.
- Ekonomi hesaplama çekirdeği: vergi geliri, ücret yükü, ticaret dengesi, üretim-tüketim farkı, kamu giderleri, bütçe sonucu, işsizlik ve enflasyon göstergesi.
- Altyapı projesi için bütçe ve seviye doğrulaması.
- Fabrika üretimi ve pazar alış/satış kuralları ayrı, test edilebilir modüllerde tutulur.

Yeni kurallar mevcut kayıt verisini kendiliğinden değiştirmez; oyun arayüzüne bağlanmadan önce test edilir.

## Test
Node.js 18 veya üzeri ile:
```bash
node --test tests/*.test.js
```

## Yol haritası
[docs/ROADMAP.md](docs/ROADMAP.md)

## Yeni strateji sistemleri (deneysel çekirdek)
- `js/strategy-systems.js`: üretim zinciri, kamu politikaları, araştırma ön koşulları, diplomasi ilişkileri ve askerî ikmal hesapları.
- `tests/strategy-systems.test.js`: girdi tüketimi, ön koşul, sınır ve ikmal testleri.
- Bu çekirdek mevcut kayıtları değiştirmez; ana arayüze bağlama bir sonraki entegrasyon adımıdır.
