export const ACCENT_COLORS = [
  { name: 'Terrakota', value: '#e05a2b' },
  { name: 'Kobalt', value: '#2e5ea8' },
  { name: 'Çam Yeşili', value: '#2a7f62' },
  { name: 'Hardal', value: '#e0a422' },
  { name: 'Mürdüm', value: '#8b4275' },
  { name: 'Mürekkep', value: '#1e1a16' },
];

export const TYPE_LABELS = {
  countdown: 'SAYAÇ',
  pomodoro: 'POMODORO',
  todo: 'LİSTE',
  habit: 'ALIŞKANLIK',
  weather: 'HAVA',
  currency: 'DÖVİZ',
  clock: 'SAAT',
  note: 'NOT',
  link: 'LİNK',
  chart: 'GRAFİK',
  calculator: 'HESAP',
  stopwatch: 'KRONOMETRE',
  converter: 'BİRİM',
  mood: 'RUH HALİ',
  breath: 'NEFES',
  password: 'ŞİFRE',
  dice: 'ZAR',
  palette: 'PALET',
  quote: 'ALINTI',
};

export const THEMES = [
  { id: 'cream', name: 'Archival Cream', swatch: '#efe6d5', accent: '#e05a2b' },
  { id: 'amber', name: 'Amber CRT', swatch: '#2b2419', accent: '#f5b942' },
  { id: 'mint', name: 'Mint Terminal', swatch: '#1d2d25', accent: '#5be0a8' },
  { id: 'vapor', name: 'Vapor Dusk', swatch: '#f3e1ec', accent: '#b8428e' },
  { id: 'blueprint', name: 'Blueprint', swatch: '#e1ecf7', accent: '#2e5ea8' },
];

export const CANVAS_PATTERNS = [
  { id: 'grid', name: 'Kareli + Nokta' },
  { id: 'dots', name: 'Noktalı' },
  { id: 'plain', name: 'Düz Kâğıt' },
];

export const WORKSPACE_TEMPLATES = [
  {
    id: 'student',
    name: 'Öğrenci Masası',
    desc: 'Pomodoro, Geri Sayım, Yapılacaklar, Haftalık Grafik',
    prompts: [
      '25 dk pomodoro kur',
      'Final sınavıma geri sayım koy',
      'Yapılacaklar: Ödevi bitir, Sunumu hazırla, Notları oku',
      'Haftalık çalışma grafiği',
    ],
  },
  {
    id: 'dev',
    name: 'Geliştirici Paneli',
    desc: 'Hesap Makinesi, Şifre Üretici, Hızlı Linkler, Kronometre',
    prompts: [
      'Hesap makinesi',
      'Şifre üretici',
      'Hızlı linkler',
      'Kronometre aç',
    ],
  },
  {
    id: 'finance',
    name: 'Finans & Hava',
    desc: 'Dolar, Euro, Samsun Hava, İstanbul Saati',
    prompts: [
      'Dolar kaç TL',
      'Euro kaç TL',
      'Samsun hava durumu',
      'İstanbul saati',
    ],
  },
  {
    id: 'wellness',
    name: 'Günlük Odak',
    desc: 'Su Takibi, Nefes Egzersizi, Ruh Hali, Alıntı',
    prompts: [
      '8 bardak su takibi',
      'Nefes egzersizi',
      'Ruh hali takibi',
      'İlham verici alıntı',
    ],
  },
];

export const FEATURES_LIST = [
  // A. Tuval & Pencere Yönetimi (1-12)
  { id: 1, category: 'Tuval', title: 'Çoklu Çalışma Sayfası', desc: 'Birden fazla sekme/tuval oluştur, yeniden adlandır ve yönet.' },
  { id: 2, category: 'Tuval', title: 'Sürükle & Bırak', desc: 'Widget pencerelerini tuvalde serbestçe konumlandır.' },
  { id: 3, category: 'Tuval', title: 'Köşeden Boyutlandırma', desc: 'Sağ alt retro tutamaçtan genişlik ve yüksekliği ayarla.' },
  { id: 4, category: 'Tuval', title: 'Izgaraya Yapıştır (Snap)', desc: '20px kılavuz adımlarına hizalı taşıma ve boyutlandırma.' },
  { id: 5, category: 'Tuval', title: 'Otomatik Izgara Dizilimi', desc: 'Tek tıkla tüm widgetları çakışmasız düzenli ızgaraya al.' },
  { id: 6, category: 'Tuval', title: 'Kompakt Duvar Dizilimi', desc: 'Çakışmasız, sütun bazlı otomatik retro masaüstü yerleşimi.' },
  { id: 7, category: 'Tuval', title: 'Tuval Yakınlaştırma (Zoom)', desc: '%60 – %140 arası yakınlaştırma, uzaklaştırma ve %100 sıfırlama.' },
  { id: 8, category: 'Tuval', title: 'Akıllı Katmanlama (Z-Order)', desc: 'Tıklanan widget otomatik olarak en ön plana çıkar.' },
  { id: 9, category: 'Tuval', title: 'Widget Kilitleme', desc: 'Kilitlenen pencere yanlışlıkla taşınamaz veya silinemez.' },
  { id: 10, category: 'Tuval', title: 'Pencere Küçültme (Shade)', desc: 'Klasik Mac tarzı yalnızca başlık çubuğuna katlama.' },
  { id: 11, category: 'Tuval', title: 'Tam Ekran Odak (Maximize)', desc: 'Tek bir widgetı geçici olarak tüm tuval boyutuna genişlet.' },
  { id: 12, category: 'Tuval', title: 'Widget Kopyalama (Duplicate)', desc: 'Herhangi bir widgetın tüm verileriyle anında kopyasını üret.' },

  // B. Retro Görünüm & Kişiselleştirme (13-20)
  { id: 13, category: 'Görünüm', title: '5 Retro Tema Paleti', desc: 'Cream, Amber CRT, Mint Terminal, Vapor Dusk ve Blueprint.' },
  { id: 14, category: 'Görünüm', title: '3 Tuval Zemini Deseni', desc: 'Kareli + nokta, noktalı ve düz arşiv kâğıdı seçenekleri.' },
  { id: 15, category: 'Görünüm', title: 'CRT Tarama Çizgileri', desc: 'Ekran genelinde açılıp kapatılabilen retro monitör scanline efekti.' },
  { id: 16, category: 'Görünüm', title: 'Kişisel Vurgu Rengi', desc: 'Her widget başlık çubuğundan 6 retro renkten birini seçebilir.' },
  { id: 17, category: 'Görünüm', title: 'Arama & Tür Filtresi', desc: 'Başlık, alt başlık veya widget türüne göre anında süzme.' },
  { id: 18, category: 'Görünüm', title: 'Kompakt Araç Çubuğu', desc: 'Üstteki kontrol panelini gizle/göster ile temiz tuval görünümü.' },
  { id: 19, category: 'Görünüm', title: 'Retro Ses Efektleri', desc: 'Web Audio API ile 8-bit tıklama, sabitleme, silme ve zil sesleri.' },
  { id: 20, category: 'Görünüm', title: 'Canlı Üst Çubuk Saati', desc: 'Gerçek zamanlı sistem saati, widget sayacı ve aktif mod göstergesi.' },

  // C. Üretkenlik & Akıllı Kontroller (21-30)
  { id: 21, category: 'Kontrol', title: 'Komut Paleti (Ctrl+K)', desc: 'Klavyeden widget, tema, şablon ve komutları anında çalıştır.' },
  { id: 22, category: 'Kontrol', title: 'Geri Al / Yinele (Undo/Redo)', desc: 'Ctrl+Z / Ctrl+Y ile son 25 tuval değişikliğini geri al.' },
  { id: 23, category: 'Kontrol', title: '4 Hazır Şablon Seti', desc: 'Öğrenci, Geliştirici, Finans ve Günlük Odak paketlerini tek tıkla kur.' },
  { id: 24, category: 'Kontrol', title: 'Türkçe Sesli Komut', desc: 'Web Speech API ile konuşarak widget oluşturma.' },
  { id: 25, category: 'Kontrol', title: 'Hayalet Önizleme Onayı', desc: 'Yeni widgetları sabitlemeden önce sürüklenebilir taslak olarak gör.' },
  { id: 26, category: 'Kontrol', title: 'Konuşarak İyileştirme', desc: 'Doğal dille renk, boyut, süre, şehir veya döviz çiftini güncelle.' },
  { id: 27, category: 'Kontrol', title: 'Kullanıcı Bazlı Kalıcılık', desc: 'Her kullanıcının sayfaları, teması ve kutuları localStorage’da saklanır.' },
  { id: 28, category: 'Kontrol', title: 'JSON Yedekleme / Yükleme', desc: 'Tüm tuvali .json olarak dışa aktar veya geri yükle.' },
  { id: 29, category: 'Kontrol', title: 'Tek Tıkla JSON Kopyalama', desc: 'SHA-256 özetli doğrulanmış şemayı denetçiden panoya kopyala.' },
  { id: 30, category: 'Kontrol', title: 'Güvenli Tuval Sıfırlama', desc: 'Aktif sayfayı temizle ve gerekirse Geri Al ile kurtar.' },

  // D. Etkileşimli Ana Widgetlar (31-40)
  { id: 31, category: 'Widget+', title: 'Canlı Hava Durumu', desc: 'WMO ikonları, hissedilen, 24s sıcaklık eğrisi, nem ve rüzgâr barı.' },
  { id: 32, category: 'Widget+', title: 'Canlı Döviz Çevirici', desc: 'Çift API yedekli, CRT LCD, hızlı miktar, swap ve 10 gün trend grafiği.' },
  { id: 33, category: 'Widget+', title: 'Dairesel Pomodoro', desc: 'SVG kadran halkası, oturum noktaları, mod geçişi ve bitiş sesi.' },
  { id: 34, category: 'Widget+', title: 'Flip-Clock Geri Sayım', desc: 'Gün/Saat/Dk/Sn flip kartları ve çizgili hedef ilerleme barı.' },
  { id: 35, category: 'Widget+', title: 'Analog + Dijital Saat', desc: 'Dünya saat dilimleri, SVG kadran, CRT saat ve gündüz/gece ikonu.' },
  { id: 36, category: 'Widget+', title: 'Gelişmiş Yapılacaklar', desc: 'Tamamlama barı, yüzde, yeni görev ekleme ve görev silme.' },
  { id: 37, category: 'Widget+', title: 'Alışkanlık / Su Takibi', desc: 'Yüzde halkası, tıklanabilir damla/tile sayaç ve hedef rozeti.' },
  { id: 38, category: 'Widget+', title: 'Etkileşimli Sütun Grafik', desc: 'Toplam/Ort./Zirve özeti, çapraz taramalı çubuklar ve veri ekleme.' },
  { id: 39, category: 'Widget+', title: 'Çizgili Not Defteri', desc: 'Arşiv kâğıdı görünümü, canlı kelime ve karakter sayacı.' },
  { id: 40, category: 'Widget+', title: 'Dinamik Bağlantı Kartları', desc: 'Domain ikonlu yer imleri + widget içinden link ekleme ve silme.' },

  // E. Yeni Retro Mini Uygulamalar (41-50)
  { id: 41, category: 'Yeni Araç', title: 'Retro Hesap Makinesi', desc: 'CRT ekranlı, 4 işlem, yüzde ve son işlem geçmişi destekli hesap makinesi.', prompt: 'Hesap makinesi' },
  { id: 42, category: 'Yeni Araç', title: 'Kronometre & Tur Sayacı', desc: 'Salise hassasiyetli ölçüm ve kaydedilebilir tur (lap) listesi.', prompt: 'Kronometre aç' },
  { id: 43, category: 'Yeni Araç', title: 'Birim Dönüştürücü', desc: 'Uzunluk, ağırlık ve sıcaklık birimleri arasında anlık çeviri.', prompt: 'Birim dönüştürücü' },
  { id: 44, category: 'Yeni Araç', title: 'Ruh Hali Takibi', desc: '5 retro duygu durumu, günlük kayıt ve son 7 gün mini grafiği.', prompt: 'Ruh hali takibi' },
  { id: 45, category: 'Yeni Araç', title: '4-7-8 Nefes Egzersizi', desc: 'Animasyonlu büyüyen/küçülen SVG halka ile rehberli nefes sayacı.', prompt: 'Nefes egzersizi' },
  { id: 46, category: 'Yeni Araç', title: 'Güçlü Şifre Üretici', desc: 'Uzunluk ayarı, sembol/rakam seçeneği, güç barı ve kopyalama.', prompt: 'Şifre üretici' },
  { id: 47, category: 'Yeni Araç', title: 'Zar & Yazı-Tura', desc: 'D6 zar atma, yazı-tura simülasyonu ve son atış geçmişi.', prompt: 'Zar at' },
  { id: 48, category: 'Yeni Araç', title: 'Retro Renk Paleti', desc: 'Rastgele uyumlu 5 renk üret, kilitle ve HEX kodunu kopyala.', prompt: 'Renk paleti üret' },
  { id: 49, category: 'Yeni Araç', title: 'Günün Retro Alıntısı', desc: 'Küratörlü ilham verici alıntılar, sonraki kart ve kopyalama.', prompt: 'İlham verici alıntı' },
  { id: 50, category: 'Yeni Araç', title: '50 Özellik Kataloğu & Güvenlik', desc: 'Aranabilir özellik rehberi + SHA-256 & katı şema doğrulama.' },
];

/* Web Audio API 8-bit retro sound synthesizer (no external files) */
let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function playRetroSound(kind = 'click', enabled = true) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const tone = (freq, start, dur, type = 'square', gainVal = 0.04) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + start);
    g.gain.setValueAtTime(gainVal, now + start);
    g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur);
  };

  if (kind === 'pin') {
    tone(520, 0, 0.06, 'square', 0.035);
    tone(780, 0.055, 0.09, 'square', 0.035);
  } else if (kind === 'delete') {
    tone(320, 0, 0.06, 'sawtooth', 0.03);
    tone(180, 0.05, 0.09, 'sawtooth', 0.03);
  } else if (kind === 'chime') {
    tone(660, 0, 0.1, 'triangle', 0.06);
    tone(880, 0.11, 0.1, 'triangle', 0.06);
    tone(1100, 0.22, 0.22, 'triangle', 0.06);
  } else if (kind === 'dice') {
    tone(260, 0, 0.04, 'square', 0.025);
    tone(380, 0.045, 0.04, 'square', 0.025);
    tone(510, 0.09, 0.06, 'square', 0.025);
  } else {
    tone(640, 0, 0.035, 'square', 0.02);
  }
}
