# TUVAL // OS v3.0 — Retro AI-Native Kişisel Tuval

Claude Home Screen widget'larından esinlenerek geliştirilen, kullanıcının giriş yaptıktan sonra **bomboş bir tuvalde** yapmak istediği eylemi doğal dille (yazılı veya sesli) yazıp anında çalışan, canlı verili ve **çakışmasız (non-overlapping)** retro widget'lara dönüştürebildiği AI-native web uygulaması.

## Bağlantılar
- **Canlı Uygulama (Vercel / GitHub Pages):** `BURAYA_CANLI_LINKI_YAZ`
- **Demo Videosu (YouTube):** `BURAYA_YOUTUBE_DEMO_LINKINI_YAZ`
- **FDE Başvuru Kaydı (YouTube, Liste dışı):** `BURAYA_FDE_VIDEO_LINKINI_YAZ` *(isteğe bağlı)*

## Ekran Görüntüleri
*(Uygulamayı çalıştırdıktan sonra boş tuval ve en az 4 kutulu dolu tuval ekran görüntülerini `screenshots/` klasörüne ekleyip aşağıdaki bağlantıları aktif edin.)*
- Boş Tuval: `screenshots/empty-canvas.png`
- Dolu Tuval (4+ Kutu): `screenshots/full-canvas.png`

---

## Zorunlu Özellikler (Z1–Z9)
| # | Özellik | Durum | Uygulama |
|---|---|---|---|
| Z1 | **Giriş (login)** | ✅ | Kullanıcı adı ile izole oturum (`localStorage`); her kullanıcı yalnızca kendi tuvalini görür. |
| Z2 | **Boş tuval** | ✅ | İlk girişte sayfada hiçbir hazır kutu bulunmaz. |
| Z3 | **Niyetten kutu** | ✅ | Yazılı giriş + Web Speech API Türkçe sesli giriş (`Gemini 2.5 Flash` veya yerleşik deterministik yerel motor). |
| Z4 | **"Saklayayım mı?" onayı** | ✅ | Yeni widget tuval üzerinde kesikli çerçeveli **hayalet önizleme** olarak gelir; *Hayır* siler, *Sabitle* kaydeder. |
| Z5 | **Pin, taşı, boyutlandır** | ✅ | Serbest sürükle-bırak, köşeden boyutlandırma, 20px Snap-to-Grid ve **çakışma önleme motoru** (`src/layout.js`). |
| Z6 | **Düzenle ve sil** | ✅ | Her widget içinde doğal dille iyileştirme (`mavi yap`, `büyüt`, `ilerleme çubuğu ekle`, şehir/kur değiştirme) ve silme. |
| Z7 | **Kalıcılık** | ✅ | Tüm sayfalar, kutular, konumlar, boyutlar, içerikler ve tema ayarları `localStorage`'da saklanır. |
| Z8 | **Canlı yayın** | ⏳ | Vercel / GitHub Pages üzerinde statik deploy için hazırdır (`npm run build`). |
| Z9 | **Güvenli hata yönetimi** | ✅ | 15 sn zaman aşımı (`AbortController`), katı JSON şema doğrulaması (XSS koruması), çift döviz API yedeği ve anlaşılır hata mesajları. |

---

## Öne Çıkan Özellikler (50 Özellik & 19 Etkileşimli Widget)
Uygulama içindeki **`50 ÖZELLİK`** kataloğu ve **`Ctrl+K` Komut Paleti** üzerinden tüm özellikler aranabilir ve çalıştırılabilir:

- **Tuval & Pencere Yönetimi (1–12):** Çoklu çalışma sayfası sekmeleri, sürükle-bırak, boyutlandırma, 20px Snap-to-Grid, otomatik ızgara dizilimi, çakışmasız kompakt duvar dizilimi, `%60–%140` zoom, akıllı katmanlama, kilitleme, başlığa katlama (WindowShade), tam ekran odak ve kopyalama.
- **Retro Görünüm & Kişiselleştirme (13–20):** 5 retro tema (`Archival Cream`, `Amber CRT`, `Mint Terminal`, `Vapor Dusk`, `Blueprint`), 3 tuval deseni (`grid`, `dots`, `plain`), aç/kapa CRT scanline filtresi, widget bazlı 6 vurgu rengi, arama & tür filtresi, gizlenebilir araç çubuğu, Web Audio API **8-bit ses efektleri**, canlı üst çubuk saati.
- **Üretkenlik & Kontroller (21–30):** `Ctrl+K` Komut Paleti, `Ctrl+Z` / `Ctrl+Y` Geri Al / Yinele, 4 hazır şablon paketi (*Öğrenci Masası*, *Geliştirici Paneli*, *Finans & Hava*, *Günlük Odak*), Türkçe sesli komut, hayalet önizleme, konuşarak iyileştirme, kullanıcı bazlı kalıcılık, JSON yedekleme/yükleme, tek tıkla JSON kopyalama, güvenli sayfa sıfırlama.
- **Geliştirilmiş Ana Widget'lar (31–40):**
  - `weather` (Open-Meteo): WMO hava ikonu, Türkçe durum, hissedilen sıcaklık, 24s sıcaklık eğrisi, nem & rüzgâr çubukları.
  - `currency` (`frankfurter.dev` + `open.er-api.com` yedekli): CRT ekran, hızlı tutar çipleri, `⇄` çevirme ve 10 günlük trend grafiği.
  - `pomodoro`: Dairesel SVG sayaç halkası, oturum noktaları, `ODAK / MOLA` ve bitiş zili.
  - `countdown`: Flip-clock kartları ve çizgili hedef ilerleme çubuğu.
  - `clock`: Analog SVG kadran + CRT dijital saat + gündüz/gece göstergesi.
  - `todo`, `habit`, `chart` (dinamik sütun eklemeli), `note` (çizgili kâğıt + kelime/karakter), `link` (dinamik link ekleme/silme).
- **9 Yeni Retro Mini Uygulama (41–49) & Katalog (50):**
  - `calculator`, `stopwatch`, `converter`, `mood`, `breath`, `password`, `dice`, `palette`, `quote` ve `50 Özellik Kataloğu & Güvenlik Denetçisi`.

---

## Mimari ("Decision, Not Generate")
LLM'den ham HTML/JS üretip çalıştırmak (XSS ve test riski) yerine, model yalnızca yapılandırılmış JSON şeması üretir:

```mermaid
flowchart LR
    U["Kullanıcı Niyeti<br/>(Yazılı / Sesli)"] --> M{"Motor Seçimi"}
    M -->|"API Anahtarı Var"| G["Gemini 2.5 Flash<br/>(temperature: 0, JSON)"]
    M -->|"Anahtarsız Mod"| L["Deterministik Yerel Motor<br/>(src/llm.js)"]
    G --> V["Şema Doğrulayıcı<br/>(src/schema.js)"]
    L --> V
    V -->|"Geçerli (19 tür)"| P["Hayalet Önizleme<br/>(Saklayayım mı?)"]
    V -->|"Geçersiz / Hata"| E["Güvenli Hata Mesajı (Z9)"]
    P -->|"Sabitle"| R["Çakışmasız Tuval Motoru<br/>(src/layout.js)"]
    R --> S["localStorage +<br/>SHA-256 Denetçi"]
```

### Güvenlik ve API Anahtarı Politikası
- Kodda veya repoda hiçbir API anahtarı **bulunmaz** (`.env` dosyası `.gitignore` içindedir).
- Gemini API anahtarı yalnızca kullanıcının tarayıcısında (`localStorage`) tutulur.
- Doğrulanmış şemalar `src/components/Widgets.jsx` ve `src/components/ExtraWidgets.jsx` içindeki hazır React bileşenleriyle çizilir; ham HTML çalıştırılmaz.

### Sorgu Başına Yaklaşık Maliyet
- **Model:** `gemini-2.5-flash` (`temperature: 0`, `responseMimeType: "application/json"`)
- **Ücretsiz katman (Google AI Studio):** **$0 / sorgu**
- **Anahtarsız yerel motor:** **$0 / sorgu**
- **Ücretli katman tahmini** (~450 girdi + ~150 çıktı tokenı): **~$0.0002 / sorgu**

---

## Kullanılan Teknolojiler
- **Ön yüz:** React 18, Vite 6, Tailwind CSS v4, Lucide React
- **Tipografi:** Fraunces, Space Grotesk, IBM Plex Mono (tam Türkçe karakter desteği)
- **Canlı API'ler:** Open-Meteo (hava durumu), Frankfurter v1 & ExchangeRate API (döviz kurları), Web Speech API (sesli giriş), Web Audio API (retro ses efektleri)
- **Test:** Node.js yerleşik test runner (`node --test`) + Golden Set eval betiği

---

## Kurulum & Çalıştırma
```bash
npm install
npm run dev
```

Üretim derlemesi:
```bash
npm run build
npm run preview
```

---

## Testler & Determinizm
1. **Birim, şema ve çakışma testleri (API anahtarı gerektirmez):**
   ```bash
   npm run test:unit
   ```
2. **Golden Set LLM Eval testi (10 örnek niyet, `temperature: 0`, sabit referans tarih):**
   ```bash
   GEMINI_API_KEY="senin_anahtarin" npm run test:eval
   ```

### Güncel Test Sonuçları
- **`npm run test:unit`:** **11/11 PASS (%100)**
  - Geçerli şema doğrulama, desteklenmeyen tür (XSS/Z9) reddi
  - Deterministik SHA-256 hash üretimi
  - Metamorfik Türkçe varyant (`FİNAL SINAVIMA GERİ SAYIM` → `countdown`)
  - Türkçe şehir adı büyük/küçük harf biçimlendirme (`samsun` → `Samsun Hava Durumu`)
  - Döviz miktarı ve para birimi ayrıştırma (`100 euro kaç tl` → `EUR/TRY, 100`)
  - 50 özellik kataloğu bütünlük kontrolü ve 9 yeni retro widget testi
  - Çakışma önleme (`resolveOverlaps`), boyutlandırma sınırı (`clampResizeToFree`), en yakın boş alan (`findNearestFreeSpot`) ve duvar dizilimi (`compactMasonryLayout`) testleri
- **`npm run build`:** Başarılı (`vite build`, hatasız üretim paketi)
- **`npm run test:eval`:** *(`GEMINI_API_KEY` ile çalıştırılıp sonucu buraya eklenecektir)*
