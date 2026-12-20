# izlikAI: Retro AI-Native Kişisel Tuval

> **Boş bir tuval. Söylediğin her şey çalışan bir widget olur.**

izlikAI, Claude Home Screen widget'larından esinlenen bir web uygulamasıdır. Giriş yaptığında karşında **bomboş bir tuval** vardır. Ne istediğini yazarsın ya da söylersin (*"Samsun hava durumu"*, *"100 euro kaç TL"*, *"final sınavıma geri sayım koy"*). Uygulama isteğini bir widget'a çevirir, önce **önizleme** olarak gösterir ve **"Saklayayım mı?"** diye sorar. Onaylarsan widget tuvale sabitlenir. Zamanla tuval, yalnızca sana ait, işe yarar bir sayfaya dönüşür.

Her telefon fabrikadan aynı uygulamalarla çıkar. izlikAI'nin fikri tersi: **niyet söylendiği anda ürün ortaya çıksın.**

## Bağlantılar

| | |
|---|---|
| 🚀 **Canlı uygulama** | <https://izlik-ai.vercel.app/> |
| 🎬 **Demo videosu** | <https://youtu.be/0yrj88mVOFc> |
| 💼 **FDE başvuru kaydı** | <https://youtu.be/MdyzZeH6ULw> |

*Uygulama arayüzünde **TUVAL // OS** adıyla görünür.*

## Ekran görüntüleri

**Giriş ekranı**

![Giriş ekranı](screenshots/login.png)

**Boş tuval:** giriş yapınca hiçbir hazır kutu yok, yalnızca "Bugün masanda ne olsun?" kartı ve komut satırı.

![Boş tuval](screenshots/empty-canvas.png)

**Dolu tuval (4 widget):** odaklanma sayacı, su takibi, final sınavı geri sayımı ve hızlı not.

![Dolu tuval](screenshots/full-canvas.png)

## Neler yapabilir?

- **Doğal dille widget üretme:** Yazılı ya da Türkçe sesli komutla.
- **Onay akışı:** Her yeni widget kesikli çerçeveli bir hayalet önizleme olarak gelir. *Hayır* siler, *Sabitle* kaydeder.
- **Serbest düzen:** Sürükle-bırak, köşeden boyutlandırma, 20 px ızgaraya oturma ve **çakışma önleme**.
- **Konuşarak iyileştirme:** "mavi yap", "büyüt", "ilerleme çubuğu ekle", şehir ya da kur değiştirme.
- **Kalıcılık:** Sayfa yenilense de kutular aynı yerde, aynı boyutta ve aynı içerikte kalır.
- **Anahtarsız da çalışır:** Gemini API anahtarı varsa Gemini, yoksa deterministik yerel motor devreye girer.
- **Güvenli hata yönetimi:** Zaman aşımı, şema doğrulama ve anlaşılır hata mesajları.

### 19 etkileşimli widget

| Grup | Widget'lar |
|---|---|
| Canlı veri | `weather` (Open-Meteo, 24 saatlik eğri), `currency` (Frankfurter + ExchangeRate yedekli, 10 günlük trend) |
| Zaman | `clock` (analog + dijital), `countdown` (flip kartlar, ilerleme çubuğu), `pomodoro`, `stopwatch` |
| Planlama | `todo`, `habit`, `note`, `link`, `chart` |
| Araçlar | `calculator`, `converter`, `password`, `palette`, `dice` |
| İyi oluş | `mood`, `breath`, `quote` |

<details>
<summary>Ek özellikler (zorunlu değil)</summary>

- 5 retro tema (`Archival Cream`, `Amber CRT`, `Mint Terminal`, `Vapor Dusk`, `Blueprint`), 3 tuval deseni, CRT scanline filtresi, 8-bit ses efektleri
- Çoklu çalışma sayfası sekmeleri, `%60–%140` zoom, kilitleme, otomatik dizilim, tam ekran odak
- `Ctrl+K` komut paleti, `Ctrl+Z` / `Ctrl+Y`, hazır şablon paketleri (*Öğrenci Masası*, *Geliştirici Paneli*, *Finans & Hava*, *Günlük Odak*)
- JSON yedekleme ve yükleme
</details>

## Ödev gereksinimleri (Z1–Z9)

| # | Gereksinim | Uygulama |
|---|---|---|
| Z1 | Giriş | Kullanıcı adıyla yerel oturum; her kullanıcı yalnızca kendi tuvalini görür (`localStorage`). |
| Z2 | Boş tuval | İlk girişte hazır kutu yok. |
| Z3 | Niyetten kutu | Yazılı ve Türkçe sesli giriş → Gemini 2.5 Flash ya da yerel motor. |
| Z4 | "Saklayayım mı?" | Önce önizleme; *Hayır* siler, *Sabitle* kaydeder. |
| Z5 | Pin, taşı, boyutlandır | Sürükle-bırak, köşeden boyutlandırma, ızgara ve çakışma önleme (`src/layout.js`). |
| Z6 | Düzenle ve sil | Doğal dille iyileştirme ve silme. |
| Z7 | Kalıcılık | Kutular, konumlar, boyutlar ve içerik `localStorage`'da. |
| Z8 | Canlı yayın | Vercel üzerinde yayında: <https://izlik-ai.vercel.app/> |
| Z9 | Güvenli hata yönetimi | 15 sn zaman aşımı (`AbortController`), katı JSON şeması, anlaşılır hata mesajları. |

## Mimari: "Decision, not generate"

Model ham HTML ya da JS **üretmez**. Yalnızca bir JSON kutu tanımı üretir. Şema doğrulayıcıdan geçen tanımı, önceden yazılmış React bileşenleri çizer. Böylece XSS riski ve test edilemezlik ortadan kalkar: model, kataloğundaki 19 türden birini seçer ve parametreleri doldurur.

```mermaid
flowchart LR
    U["Kullanıcı niyeti<br/>(yazılı / sesli)"] --> M{"Motor"}
    M -->|"API anahtarı var"| G["Gemini 2.5 Flash<br/>(temperature 0, JSON)"]
    M -->|"Anahtarsız"| L["Yerel kural motoru<br/>(src/llm.js)"]
    G --> V["Şema doğrulayıcı<br/>(src/schema.js)"]
    L --> V
    V -->|"Geçerli (19 tür)"| P["Önizleme: Saklayayım mı?"]
    V -->|"Geçersiz / hata"| E["Hata mesajı (Z9)"]
    P -->|"Sabitle"| R["Çakışmasız tuval<br/>(src/layout.js)"]
    R --> S["localStorage"]
```

### Güvenlik ve API anahtarı

- Repoda **API anahtarı yoktur**. `.env` dosyası `.gitignore` içindedir; `.env.example` yalnızca yer tutucu içerir.
- Gemini anahtarı uygulama içinden girilir ve yalnızca kullanıcının tarayıcısında (`localStorage`) tutulur. Sunucu tarafı yoktur.
- Bileşenler yalnızca doğrulanmış alanları basar. Model çıktısı hiçbir zaman HTML olarak çalıştırılmaz.

### Sorgu başına maliyet

Model `gemini-2.5-flash`, `temperature: 0`. Ücretsiz katmanda (Google AI Studio) **0 $**, anahtarsız yerel motorda **0 $**. Ücretli katman tahmini: ~450 giriş + ~150 çıkış token ≈ **0,0005 $** (giriş 0,30 $, çıkış 2,50 $ per 1M token varsayımıyla; güncel fiyatı kontrol edin).

## Teknolojiler

React 18, Vite 6, Tailwind CSS v4, Lucide React · Gemini API, Open-Meteo, Frankfurter, Web Speech API, Web Audio API · Tipografi: Fraunces, Space Grotesk, IBM Plex Mono · Test: Node.js yerleşik test runner (`node --test`) · Yayın: Vercel.

## Kurulum

```bash
npm install
npm run dev        # geliştirme
npm run build      # üretim derlemesi
npm run preview    # derlemeyi yerelde aç
```

Ortam değişkeni ya da sunucu gerekmez. Gemini anahtarı uygulama içinden girilir; girilmezse yerel motor çalışır.

## Testler ve determinizm

```bash
npm run test:unit
```

Şema doğrulama, desteklenmeyen tür reddi (XSS), deterministik SHA-256, metamorfik Türkçe varyant (`FİNAL SINAVIMA GERİ SAYIM` → `countdown`), şehir ve döviz ayrıştırma, çakışma önleme ve düzen testlerini kapsar. API anahtarı gerekmez.

**Sonuç:** `npm run test:unit` → **11/11 geçti**. `npm run build` → başarılı.

**Golden set eval** (10 örnek niyet, `temperature: 0`, sabit referans tarih):

```bash
# macOS / Linux
GEMINI_API_KEY="anahtarin" npm run test:eval
# Windows PowerShell
$env:GEMINI_API_KEY="anahtarin"; npm run test:eval
```

## Sınırlar

Giriş gerçek kimlik doğrulama değildir; veriler tarayıcıdadır ve cihazlar arasında paylaşılmaz. Yerel motor, serbest dil anlayışında Gemini kadar esnek değildir.
