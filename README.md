# Bilad — geliştirme kopyası

Bu depo, ana [Oyunum](https://github.com/ademdibekli1-oss/Oyunum) projesinden ayrılmış güvenli geliştirme alanıdır. Deneysel değişiklikler burada yapılır; ana depo korunur.

## Mevcut ilk geliştirme
- Şehir ekranına konut kapasitesi, sağlık, eğitim, istihdam, ekonomi altyapısı ve yaşam memnuniyeti göstergeleri eklendi.
- Bu göstergeler salt okunur tahminlerdir; mevcut ekonomi ve kayıt verisini değiştirmez.
- Hesaplama mantığı `js/city-sim.js` içinde ayrıştırıldı.

## Test
Node.js 18 veya üzeri ile:
```bash
node --test tests/city-sim.test.js
```

## Yol haritası
Aşamalar ve mimari hedef için [docs/ROADMAP.md](docs/ROADMAP.md) dosyasına bak.
