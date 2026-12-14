```
                        ▄▄██████▄▄
                      ▄████████████▄
   ▄▄██████▄▄        ██▀▀████████▀▀██
 ▄████████████▄      ████████████████
██▄███████████▀     ▄██▄██▄████▄██▄██
 ▀███▀▀▀███▀▀       ▀  ▀          ▀ ▀
```

# mstillolu.github.io

Kişisel site: oyunlar, projeler ve iletişim. Düz HTML + CSS + JS, derleme adımı yok; GitHub Pages doğrudan yayınlar.

## Özellikler

- **Çift maskot & tema (Kirpi ↔ Ahtapot):** Sol alttaki butonla, alt bilgi imzalarından ya da `M` tuşuyla yeşil **Kirpi** ve derin deniz laciverti **Ahtapot** görünümleri arasında geçiş yapılır; sayfa paleti, arka plan dokusu, ikonlar ve tarayıcı ikonu (favicon) birlikte güncellenir.
- **İki ayrı mini oyun modu:** Ana sayfadaki maskota veya `Oyna` menüsüne tıklayınca Kirpi modunda **Kirpi Koşusu** (elmalar, bug/dron engelleri), Ahtapot modunda ise su altı fizikli ve havada mürekkep itişli **Ahtapot Dalışı** (inciler, mayın/mercan/denizanası engelleri) açılır; rekorlar ayrı tutulur.
- **Paylaşılabilir link & dil desteği:** `?mode=octopus` veya `?mode=kirpi` ile istenen temada açılabilir; üst menüden `TR / EN` dil geçişi yapılır.

## Klasör düzeni

```
index.html, about.html, projects.html, 404.html   sayfalar
app-ads.txt, robots.txt, sitemap.xml              kökte durması gereken dosyalar

data/cv.json            sitedeki bütün içerik (hakkımda, yetenekler, deneyim, projeler, linkler)

assets/css/
  base.css              renk token'ları (Kirpi + Ahtapot), fontlar, temel düzen
  layout.css            üst menü ve çift maskotlu alt bilgi
  components.css        tespit kutuları, butonlar, paneller, maskot değiştirici, 404
  home.css              ana sayfa tarama ve menü
  about.css             hakkımda sayfası
  projects.css          projeler sayfası
  game.css              Kirpi Koşusu / Ahtapot Dalışı oyunu
  responsive.css        mobil ayarlar ve azaltılmış hareket (en son yüklenir)

assets/js/
  core.js               maskot tanımları, favicon, mağaza butonları, piksel ikonlar
  i18n.js               TR / EN metinleri (maskota duyarlı çeviriler dahil)
  layout.js             üst menü, alt bilgi, tema/dil geçişi, daktilo yazısı
  render.js             cv.json içeriğini sayfalara basar
  game-data.js          iki modun zorluk ayarları ve sprite çizimleri
  game.js               mini oyun motoru
  main.js               sayfa açılışı ve etkileşimler

assets/img/             favicon, telefon ikonu, bölünmüş link önizleme görseli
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
| Maskot SVG / renk / konsol imzası    | `assets/js/core.js` & `assets/css/base.css`      |
| Oyunun zorluğu ve sprite'ları        | `assets/js/game-data.js` → `KIRPI_RUNNER_CFG`    |

CSS / JS dosyalarını değiştirdikten sonra HTML'deki `?v=...` numarasını artır; böylece ziyaretçiler eski dosyayı önbellekten görmez.

## Yerelde açmak

```
node .claude/serve.js
```

Sonra tarayıcıda `http://localhost:8765`.
