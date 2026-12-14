```
   ▄▄██████▄▄
 ▄████████████▄
██▄███████████▀
 ▀███▀▀▀███▀▀
```

# mstillolu.github.io

Kişisel site: oyunlar, projeler ve iletişim. Düz HTML + CSS + JS, derleme adımı yok; GitHub Pages doğrudan yayınlar.

## Özellikler

- **Çift maskot teması (Kirpi ↔ Ahtapot):** Sol alttaki butonla veya `M` tuşuyla yeşil Kirpi ve derin deniz laciverti Ahtapot görünümleri arasında geçiş yapılır; mini oyun (`Kirpi Koşusu` / `Ahtapot Dalışı`), ikonlar ve favicon da birlikte değişir.
- **Paylaşılabilir tema linki:** `?mode=octopus` (veya `?mode=kirpi`) parametresiyle site istenen maskot temasında açılabilir.

## Klasör düzeni

```
index.html, about.html, projects.html, 404.html   sayfalar
app-ads.txt, robots.txt, sitemap.xml              kökte durması gereken dosyalar

data/cv.json            sitedeki bütün içerik (hakkımda, yetenekler, deneyim, projeler, linkler)

assets/css/
  base.css              renkler, fontlar, temel düzen
  layout.css            üst menü ve alt bilgi
  components.css        ortak parçalar: tespit kutuları, butonlar, paneller, 404
  home.css              ana sayfa
  about.css             hakkımda sayfası
  projects.css          projeler sayfası
  game.css              Kirpi Koşusu oyunu
  responsive.css        mobil ayarlar ve azaltılmış hareket (her zaman en son yüklenir)

assets/js/
  core.js               kirpi imzası, mağaza butonları, piksel ikonlar
  i18n.js               TR / EN metinleri ve dil değiştirme
  layout.js             üst menü, alt bilgi, daktilo yazısı
  render.js             cv.json içeriğini sayfalara basar
  game-data.js          oyunun zorluk ayarları ve sprite çizimleri
  game.js               oyunun kendisi
  main.js               sayfa açılışı

assets/img/             favicon, telefon ikonu, link önizleme görseli
```

## Sık yapılan değişiklikler

| Ne                                   | Nerede                                           |
| ------------------------------------ | ------------------------------------------------ |
| Proje ekle / sırala                  | `data/cv.json` → `projects`                      |
| Mağaza linki                         | `data/cv.json` → proje → `stores.android / ios`  |
| Gizlilik politikası linki            | `data/cv.json` → proje → `privacy`               |
| Gerçek uygulama ikonu                | `assets/img/` içine koy, `icon` alanına yolunu yaz |
| Geliştirici mağaza sayfaları         | `data/cv.json` → `developer.stores`              |
| Sitedeki sabit yazılar (TR / EN)     | `assets/js/i18n.js`                              |
| Oyunun zorluğu                       | `assets/js/game-data.js` → `KIRPI_RUNNER_CFG`    |

CSS / JS dosyalarını değiştirdikten sonra HTML'deki `?v=...` numarasını artır; böylece ziyaretçiler eski dosyayı önbellekten görmez.

## Yerelde açmak

```
node .claude/serve.js
```

Sonra tarayıcıda `http://localhost:8765`.
