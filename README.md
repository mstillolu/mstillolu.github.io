```
                      ▄▄██████▄▄
                     ████████████
   ▄▄██████▄▄        ███ ████ ███
 ▄████████████▄       ██████████
██▄███████████▀     ▄█▀ ██  ██ ▀█▄
 ▀███▀▀▀███▀▀      ▀▀   ▀    ▀   ▀▀
```

# mstillolu.github.io

Kişisel site: oyunlar, projeler ve iletişim. Düz HTML + CSS + JS, derleme adımı yok; GitHub Pages doğrudan yayınlar.

`TR / EN` dil desteği ve **Kirpi ↔ Ahtapot** tema geçişi (`M` tuşu, sol alt buton veya `?mode=octopus`) içerir; tema değiştikçe renkler, ikonlar ve mini oyun (**Kirpi Koşusu** / **Ahtapot Dalışı**) birlikte değişir.

## Klasör düzeni

```
index.html, about.html, projects.html, 404.html   sayfalar
app-ads.txt, robots.txt, sitemap.xml              kökte durması gereken dosyalar

data/cv.json            sitedeki bütün içerik (hakkımda, yetenekler, deneyim, projeler, linkler)
assets/css/             temel stiller, temalar, sayfa düzenleri ve oyun stilleri
assets/js/              maskotlar, çeviri, render, düzen ve mini oyun
assets/img/             favicon, telefon ikonu ve önizleme görseli
```

## Sık yapılan değişiklikler

| Ne                                   | Nerede                                           |
| ------------------------------------ | ------------------------------------------------ |
| Proje ekle / sırala                  | `data/cv.json` → `projects`                      |
| Mağaza / gizlilik linki              | `data/cv.json` → proje → `stores` / `privacy`    |
| Sitedeki sabit yazılar (TR / EN)     | `assets/js/i18n.js`                              |
| Maskotlar ve renk teması             | `assets/js/core.js` & `assets/css/base.css`      |
| Oyunun zorluğu ve sprite'ları        | `assets/js/game-data.js`                         |

CSS / JS değiştirdikten sonra HTML'deki `?v=...` numarasını artır.

## Yerelde açmak

```
node .claude/serve.js
```

Sonra tarayıcıda `http://localhost:8765`.
