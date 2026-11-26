# abuyukcakir.github.io

Katartik Çaydanlık — https://abuyukcakir.github.io

Jekyll 4 ile kurulu, kendi küçük temasıyla. `master`'a push edilince
GitHub Actions siteyi derleyip yayınlar (`.github/workflows/pages.yml`).

## Yerel önizleme

Ruby 3.3 gerekir:

```sh
brew install ruby@3.3
export PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH"
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll serve --livereload   # http://localhost:4000
```

## Yeni yazı

`_posts/YYYY-AA-GG-baslik.md` dosyası oluştur:

```yaml
---
title: Yazının Başlığı
image: /assets/images/posts/kapak.jpg   # isteğe bağlı: kapak ve paylaşım görseli
tags: books
series: fromm                           # isteğe bağlı: _data/series.yml'deki bir seri
status: devam-ediyor                    # isteğe bağlı: "Yazım sürüyor" rozeti
---

Ana sayfada özet olarak görünecek giriş paragrafı.

<!--more-->

Yazının devamı...
```

`<!--more-->` yoksa ana sayfada özet gösterilmez; istersen `description:` ile özet yazabilirsin.

## Dosyalar

| Ne | Nerede |
|---|---|
| Site ayarları, sosyal linkler, menü | `_config.yml` |
| Kitaplık listesi | `_data/books.yml` |
| Seriler | `_data/series.yml` |
| Hakkında sayfası | `hakkinda.md` |
| Görünüm | `assets/css/style.css` (renkler en üstte) |
| Arama, tema düğmesi, filtre | `assets/js/site.js` |

## YouTube

Kanal adresini `_config.yml` içinde `social.youtube`'a yazın; sosyal linklerde görünür.

### Yazılacaklar

- [ ] Ahlak anlayışım
- [ ] Palmistry, hem nedir ne değildir meselesi, hem de nasıl öğrendim ve uyguladım
- [ ] Palmistry'nin gezegen bağlantıları ve arkaplanındaki astroloji temaları.
- [ ] Türkiye'de ruhçuluk, reenkarnasyon, Ruhselman ekolü vs
- [ ] Ehl-i sünnet vs hadisten pek haz etmeyen taraf, ve ben bu konuda ne düşünüyorum?
- [ ] Kişisel finans -- Youtube'da çekeceğim videoya refer edecek şekilde.
- [ ] Evrimsel psikoloji ile yoğrulmuş, insan ilişkilerine dair bir yazı
- [ ] ?

### Genişletilecekler

- [ ] Ölüm hakkında -- ölümle barışmak
- [ ] İnanç hakkında -- İnancımın temelleri.
- [ ] ?

