import { validateWidgetSpec } from './schema.js';

const SYSTEM_PROMPT = `
Sen retro estetikte çalışan izlikAI (AI-Native Tuval) motorusun.
Kullanıcının yazdığı eylemi/niyeti anlayıp YALNIZCA geçerli bir JSON widget tanımı döndür.
ASLA HTML, JavaScript veya markdown kod bloğu yazma. Yalnızca ham JSON döndür.
"Decision, not generate" ilkesine uy: Yalnızca aşağıdaki 10 türden birini seç ve parametreleri doldur.

Desteklenen "type" değerleri ve "data" şemaları:
1. "countdown": { "target": "ISO-8601 tarih (örn: 2027-01-15T09:00:00)", "showProgress": boolean, "start": "ISO-8601" }
2. "pomodoro": { "focusMinutes": 25, "breakMinutes": 5 }
3. "todo": { "items": [{ "text": "string", "done": false }] }
4. "habit": { "goal": 8, "unit": "bardak su", "count": 0 }
5. "weather": { "city": "Samsun" }
6. "currency": { "base": "USD", "target": "TRY", "amount": 1 }
7. "clock": { "timezone": "Europe/Istanbul", "label": "İstanbul" }
8. "note": { "content": "string" }
9. "link": { "links": [{ "label": "GitHub", "url": "https://github.com" }] }
10. "chart": { "bars": [{ "label": "Pzt", "value": 4 }] }
11. "calculator": {}
12. "stopwatch": {}
13. "converter": { "category": "length|weight|temp" }
14. "mood": { "history": [{ "day": "Pzt", "score": 4 }] }
15. "breath": { "inhale": 4, "hold": 7, "exhale": 8 }
16. "password": { "length": 14 }
17. "dice": {}
18. "palette": {}
19. "quote": {}

Üst seviye JSON şeması:
{
  "type": "countdown|pomodoro|todo|habit|weather|currency|clock|note|link|chart|calculator|stopwatch|converter|mood|breath|password|dice|palette|quote",
  "title": "Kısa, baş harfleri büyük başlık",
  "subtitle": "İsteğe bağlı kısa alt bilgi",
  "w": 340,
  "h": 275,
  "accent": "#e05a2b",
  "data": { ... }
}
`;

export function titleCaseTr(str) {
  return String(str || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(
      (word) =>
        word.charAt(0).toLocaleUpperCase('tr-TR') + word.slice(1).toLocaleLowerCase('tr-TR')
    )
    .join(' ');
}

function extractCityTr(rawIntent) {
  const cleaned = rawIntent
    .replace(/[.,!?]+/g, ' ')
    .replace(/\b(hava\s+durumu|hava|sıcaklık|sıcaklığı|yağmur|kaç\s+derece|derece|bugün|yarın|bana|lütfen|göster|ekle|kur|olsun|nasıl|acaba|için|ile|bir|ve|veya|mı|mi|mu|mü)\b/gi, ' ')
    .replace(/['’](da|de|ta|te|daki|deki|taki|teki|nın|nin|nun|nün|ın|in|un|ün|a|e|ya|ye)\b/gi, '')
    .trim();

  const words = cleaned
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && /^[a-zA-ZçğıöşüÇĞİÖŞÜ-]+$/.test(w));

  if (words.length === 0) return 'İstanbul';
  // Prefer the first meaningful candidate (e.g., "samsun hava durumu" -> "Samsun")
  return titleCaseTr(words.slice(0, 2).join(' ').length <= 18 && words.length === 2 ? words[0] : words[0]);
}

function detectCurrencies(q) {
  const map = [
    { re: /\b(dolar|usd)\b/i, code: 'USD' },
    { re: /\b(euro|avro|eur)\b/i, code: 'EUR' },
    { re: /\b(sterlin|pound|gbp)\b/i, code: 'GBP' },
    { re: /\b(yen|jpy)\b/i, code: 'JPY' },
    { re: /\b(frank|chf)\b/i, code: 'CHF' },
    { re: /\b(tl|try|lira)\b/i, code: 'TRY' },
  ];
  const found = [];
  for (const entry of map) {
    const m = q.match(entry.re);
    if (m && !found.some((f) => f.code === entry.code)) {
      found.push({ code: entry.code, index: m.index ?? 0 });
    }
  }
  found.sort((a, b) => a.index - b.index);
  const base = found[0]?.code || 'USD';
  let target = found[1]?.code || (base === 'TRY' ? 'USD' : 'TRY');
  if (base === target) target = base === 'TRY' ? 'USD' : 'TRY';
  const amountMatch = q.match(/(\d+(?:[.,]\d+)?)/);
  const amount = amountMatch ? Number(amountMatch[1].replace(',', '.')) || 1 : 1;
  return { base, target, amount };
}

/**
 * Gemini 2.5 Flash ile deterministik (temperature: 0) widget üretimi.
 */
export async function generateWidgetFromIntent(
  intent,
  apiKey,
  existingWidget = null,
  referenceDateIso = null
) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Gemini API anahtarı girilmemiş. Sağ üstten anahtar girin veya "Anahtarsız Mod"u açın.');
  }

  const nowIso = referenceDateIso || new Date().toISOString();

  const userMessage = existingWidget
    ? `Mevcut widget JSON'u:\n${JSON.stringify({
        type: existingWidget.type,
        title: existingWidget.title,
        subtitle: existingWidget.subtitle,
        w: existingWidget.w,
        h: existingWidget.h,
        accent: existingWidget.accent,
        data: existingWidget.data,
      })}\n\nKullanıcının değişiklik/iyileştirme isteği: "${intent}"\nMevcut widget'ı bu isteğe göre güncelleyip tam JSON döndür.`
    : `Kullanıcının eylemi / niyeti: "${intent}"\nReferans tarih: ${nowIso}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey.trim()
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: userMessage }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error?.message || `API Hatası (HTTP ${res.status})`);
    }

    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Model boş yanıt döndürdü.');
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('Modelin ürettiği çıktı geçerli JSON formatında değil.');
    }

    return validateWidgetSpec(parsed);
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('İstek zaman aşımına uğradı (15 sn). Lütfen tekrar deneyin.');
    }
    throw err;
  }
}

/**
 * API anahtarı olmadan anında test edebilmek için deterministik yerel kural motoru.
 * Türkçe büyük/küçük harf (İ/ı/i/I) dönüşümünü doğru uygular.
 */
export function localFallbackIntent(intent, existingWidget = null) {
  const normalizedIntent = String(intent || '').replace(/\s+/g, ' ').trim();
  const q = normalizedIntent.toLocaleLowerCase('tr-TR');

  if (existingWidget) {
    const next = structuredClone(existingWidget);
    if (q.includes('ilerleme') || q.includes('progress')) {
      next.data.showProgress = true;
    }
    if (q.includes('yeşil')) next.accent = '#2a7f62';
    if (q.includes('mavi')) next.accent = '#2e5ea8';
    if (q.includes('mor')) next.accent = '#8b4275';
    if (q.includes('sarı') || q.includes('hardal')) next.accent = '#e0a422';
    if (q.includes('turuncu') || q.includes('kırmızı')) next.accent = '#e05a2b';
    if (q.includes('büyüt')) {
      next.w = Math.min((next.w || 340) + 80, 680);
      next.h = Math.min((next.h || 265) + 60, 560);
    }
    if (q.includes('küçült')) {
      next.w = Math.max((next.w || 340) - 60, 260);
      next.h = Math.max((next.h || 265) - 50, 200);
    }
    const minMatch = q.match(/(\d+)\s*(dk|dakika)/);
    if (minMatch && next.type === 'pomodoro') {
      next.data.focusMinutes = Number(minMatch[1]);
    }
    if (next.type === 'weather' && !q.match(/\b(yeşil|mavi|mor|sarı|hardal|turuncu|kırmızı|büyüt|küçült)\b/)) {
      const nextCity = extractCityTr(normalizedIntent);
      if (nextCity && nextCity !== 'İstanbul') {
        next.data.city = nextCity;
        next.title = `${nextCity} Hava Durumu`;
      }
    }
    if (next.type === 'currency' && q.match(/\b(dolar|euro|sterlin|yen|usd|eur|gbp|try|tl)\b/)) {
      const pair = detectCurrencies(q);
      next.data = { ...next.data, ...pair };
      next.title = `${pair.base} / ${pair.target}`;
    }
    return validateWidgetSpec(next);
  }

  if (q.includes('pomodoro') || q.includes('odak') || q.includes('zamanlayıcı') || q.includes('sayaç')) {
    const minMatch = q.match(/(\d+)/);
    const focusMinutes = minMatch ? Math.min(Math.max(Number(minMatch[1]), 1), 180) : 25;
    return validateWidgetSpec({
      type: 'pomodoro',
      title: 'Odaklanma Sayacı',
      subtitle: `${focusMinutes} dk odak · 5 dk mola`,
      w: 325,
      h: 315,
      accent: '#e05a2b',
      data: { focusMinutes, breakMinutes: 5 },
    });
  }

  if (q.includes('geri sayım') || q.includes('final') || q.includes('sınav') || q.includes('kalan')) {
    return validateWidgetSpec({
      type: 'countdown',
      title: 'Final Sınavı',
      subtitle: '15 Ocak 2027 · 09:00',
      w: 370,
      h: 265,
      accent: '#e05a2b',
      data: {
        target: '2027-01-15T09:00:00',
        start: '2026-12-01T09:00:00',
        showProgress: true,
      },
    });
  }

  if (q.includes('hava') || q.includes('sıcaklık') || q.includes('yağmur') || q.includes('derece')) {
    const city = extractCityTr(normalizedIntent);
    return validateWidgetSpec({
      type: 'weather',
      title: `${city} Hava Durumu`,
      subtitle: 'Open-Meteo Canlı',
      w: 350,
      h: 325,
      accent: '#2e5ea8',
      data: { city },
    });
  }

  if (
    q.includes('dolar') ||
    q.includes('euro') ||
    q.includes('avro') ||
    q.includes('sterlin') ||
    q.includes('kur') ||
    q.includes('döviz') ||
    q.includes('usd') ||
    q.includes('eur')
  ) {
    const { base, target, amount } = detectCurrencies(q);
    return validateWidgetSpec({
      type: 'currency',
      title: `${base} / ${target}`,
      subtitle: 'Canlı Kur Çevirici',
      w: 350,
      h: 335,
      accent: '#2a7f62',
      data: { base, target, amount },
    });
  }

  if (q.includes('su') || q.includes('alışkanlık') || q.includes('bardak') || q.includes('takip')) {
    const numMatch = q.match(/(\d+)/);
    const goal = numMatch ? Math.min(Math.max(Number(numMatch[1]), 1), 24) : 8;
    return validateWidgetSpec({
      type: 'habit',
      title: 'Günlük Su Takibi',
      subtitle: 'Hedef için kutucuğa dokun',
      w: 340,
      h: 270,
      accent: '#2e5ea8',
      data: { goal, unit: 'bardak', count: 0 },
    });
  }

  if (q.includes('saat') || q.includes('tokyo') || q.includes('londra') || q.includes('new york')) {
    const tz = q.includes('tokyo')
      ? { timezone: 'Asia/Tokyo', label: 'Tokyo' }
      : q.includes('londra')
      ? { timezone: 'Europe/London', label: 'Londra' }
      : q.includes('new york')
      ? { timezone: 'America/New_York', label: 'New York' }
      : { timezone: 'Europe/Istanbul', label: 'İstanbul' };
    return validateWidgetSpec({
      type: 'clock',
      title: `${tz.label} Saati`,
      subtitle: tz.timezone,
      w: 350,
      h: 255,
      accent: '#e0a422',
      data: tz,
    });
  }

  if (q.includes('yapılacak') || q.includes('liste') || q.includes('görev') || q.includes('alışveriş')) {
    const afterColon = normalizedIntent.includes(':') ? normalizedIntent.split(':')[1] : '';
    const items = afterColon
      ? afterColon
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((text) => ({ text, done: false }))
      : [
          { text: 'Ödevi tamamla', done: false },
          { text: 'Demo videosunu çek', done: false },
          { text: 'Formu gönder', done: false },
        ];
    return validateWidgetSpec({
      type: 'todo',
      title: 'Yapılacaklar',
      subtitle: `${items.length} görev`,
      w: 340,
      h: 300,
      accent: '#e05a2b',
      data: { items },
    });
  }

  if (q.includes('grafik') || q.includes('saatler') || q.includes('harcama') || q.includes('istatistik')) {
    return validateWidgetSpec({
      type: 'chart',
      title: 'Haftalık Çalışma',
      subtitle: 'Günlük saat dağılımı',
      w: 370,
      h: 295,
      accent: '#e05a2b',
      data: {
        bars: [
          { label: 'Pzt', value: 4 },
          { label: 'Sal', value: 6 },
          { label: 'Çar', value: 5 },
          { label: 'Per', value: 8 },
          { label: 'Cum', value: 7 },
        ],
      },
    });
  }

  if (q.includes('link') || q.includes('github') || q.includes('vercel')) {
    return validateWidgetSpec({
      type: 'link',
      title: 'Hızlı Erişim',
      subtitle: 'Kayıtlı bağlantılar',
      w: 320,
      h: 260,
      accent: '#8b4275',
      data: {
        links: [
          { label: 'GitHub', url: 'https://github.com' },
          { label: 'Vercel', url: 'https://vercel.com' },
        ],
      },
    });
  }

  if (q.includes('hesap') || q.includes('hesapla') || q.includes('matematik')) {
    return validateWidgetSpec({
      type: 'calculator',
      title: 'Hesap Makinesi',
      subtitle: 'CRT 4-işlem',
      w: 295,
      h: 365,
      accent: '#2a7f62',
      data: { lastExpr: '' },
    });
  }

  if (q.includes('kronometre') || q.includes('tur say') || q.includes('stopwatch')) {
    return validateWidgetSpec({
      type: 'stopwatch',
      title: 'Kronometre',
      subtitle: 'Tur kayıtlı ölçüm',
      w: 325,
      h: 300,
      accent: '#e05a2b',
      data: { laps: [] },
    });
  }

  if (q.includes('birim') || q.includes('dönüştür') || q.includes('fahrenheit') || q.includes('kilometre') || q.includes('ağırlık')) {
    const category = q.includes('sıcak') || q.includes('fahrenheit') ? 'temp' : q.includes('ağırlık') || q.includes('kg') ? 'weight' : 'length';
    return validateWidgetSpec({
      type: 'converter',
      title: 'Birim Dönüştürücü',
      subtitle: 'Uzunluk · Ağırlık · Isı',
      w: 345,
      h: 270,
      accent: '#2e5ea8',
      data: { category },
    });
  }

  if (q.includes('ruh hali') || q.includes('mood') || q.includes('duygu') || q.includes('nasıl hissed')) {
    return validateWidgetSpec({
      type: 'mood',
      title: 'Ruh Hali Takibi',
      subtitle: 'Günlük kayıt & grafik',
      w: 345,
      h: 275,
      accent: '#8b4275',
      data: {
        history: [
          { day: 'Pzt', score: 4 },
          { day: 'Sal', score: 3 },
          { day: 'Çar', score: 5 },
          { day: 'Per', score: 4 },
        ],
      },
    });
  }

  if (q.includes('nefes') || q.includes('meditasyon') || q.includes('rahatla') || q.includes('breath')) {
    return validateWidgetSpec({
      type: 'breath',
      title: '4-7-8 Nefes',
      subtitle: 'Rehberli egzersiz',
      w: 320,
      h: 305,
      accent: '#2a7f62',
      data: { inhale: 4, hold: 7, exhale: 8 },
    });
  }

  if (q.includes('şifre') || q.includes('parola') || q.includes('password')) {
    return validateWidgetSpec({
      type: 'password',
      title: 'Şifre Üretici',
      subtitle: 'Güvenli rastgele parola',
      w: 340,
      h: 275,
      accent: '#1e1a16',
      data: { length: 14 },
    });
  }

  if (q.includes('zar') || q.includes('yazı tura') || q.includes('yazı-tura') || q.includes('karar') || q.includes('rastgele')) {
    return validateWidgetSpec({
      type: 'dice',
      title: 'Zar & Yazı-Tura',
      subtitle: 'Hızlı karar aracı',
      w: 320,
      h: 280,
      accent: '#e05a2b',
      data: { lastRolls: [] },
    });
  }

  if (q.includes('palet') || q.includes('renk') || q.includes('hex')) {
    return validateWidgetSpec({
      type: 'palette',
      title: 'Retro Renk Paleti',
      subtitle: 'HEX kopyala & kilitle',
      w: 350,
      h: 265,
      accent: '#8b4275',
      data: {
        colors: ['#e05a2b', '#e0a422', '#2a7f62', '#2e5ea8', '#8b4275'],
      },
    });
  }

  if (q.includes('alıntı') || q.includes('söz') || q.includes('ilham') || q.includes('motivasyon')) {
    return validateWidgetSpec({
      type: 'quote',
      title: 'Günün Alıntısı',
      subtitle: 'Retro bilgelik kartı',
      w: 340,
      h: 245,
      accent: '#e0a422',
      data: { index: 0 },
    });
  }

  return validateWidgetSpec({
    type: 'note',
    title: 'Hızlı Not',
    subtitle: 'Düzenlenebilir kâğıt',
    w: 325,
    h: 250,
    accent: '#e0a422',
    data: { content: normalizedIntent },
  });
}
