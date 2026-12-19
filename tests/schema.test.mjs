import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLOWED_TYPES, validateWidgetSpec, computeSpecHash } from '../src/schema.js';
import { localFallbackIntent } from '../src/llm.js';
import { FEATURES_LIST } from '../src/features.js';
import {
  getWidgetRect,
  rectsOverlap,
  findNearestFreeSpot,
  resolveOverlaps,
  clampResizeToFree,
  compactMasonryLayout,
} from '../src/layout.js';

test('Geçerli pomodoro şeması doğrulanmalı', () => {
  const spec = validateWidgetSpec({
    type: 'pomodoro',
    title: 'Odaklanma',
    data: { focusMinutes: 25, breakMinutes: 5 },
  });
  assert.equal(spec.type, 'pomodoro');
});

test('Desteklenmeyen tür reddedilmeli (XSS / Z9 koruması)', () => {
  assert.throws(
    () => validateWidgetSpec({ type: 'raw_html', title: 'Kötü' }),
    /Desteklenmeyen widget türü/
  );
});

test('Aynı şema her zaman aynı SHA-256 hash üretmeli (Determinizm)', async () => {
  const spec = validateWidgetSpec({ type: 'weather', title: 'Samsun', data: { city: 'Samsun' } });
  const h1 = await computeSpecHash(spec);
  const h2 = await computeSpecHash(spec);
  assert.equal(h1, h2);
});

test('Metamorfik varyant aynı widget tipini üretmeli', () => {
  const a = localFallbackIntent('final sınavıma geri sayım koy');
  const b = localFallbackIntent('   FİNAL   SINAVIMA   GERİ   SAYIM   KOY!!!  ');
  assert.equal(a.type, b.type);
});

test('Türkçe şehir adı baş harfi büyük biçimlendirilmeli', () => {
  const w = localFallbackIntent('samsun hava durumu');
  assert.equal(w.type, 'weather');
  assert.equal(w.data.city, 'Samsun');
  assert.equal(w.title, 'Samsun Hava Durumu');
});

test('Döviz miktarı ve para birimleri doğru ayrıştırılmalı', () => {
  const c = localFallbackIntent('100 euro kaç tl');
  assert.equal(c.type, 'currency');
  assert.equal(c.data.base, 'EUR');
  assert.equal(c.data.target, 'TRY');
  assert.equal(c.data.amount, 100);
});

test('Özellik kataloğu tam 50 özellik içermeli', () => {
  assert.equal(FEATURES_LIST.length, 50);
  const ids = new Set(FEATURES_LIST.map((f) => f.id));
  assert.equal(ids.size, 50);
});

test('Yeni 9 retro widget komutu doğru türü üretmeli', () => {
  const cases = [
    ['hesap makinesi', 'calculator'],
    ['kronometre aç', 'stopwatch'],
    ['birim dönüştürücü', 'converter'],
    ['ruh hali takibi', 'mood'],
    ['nefes egzersizi', 'breath'],
    ['şifre üretici', 'password'],
    ['zar at', 'dice'],
    ['renk paleti üret', 'palette'],
    ['ilham verici alıntı', 'quote'],
  ];
  for (const [prompt, expected] of cases) {
    const spec = localFallbackIntent(prompt);
    assert.equal(spec.type, expected, `${prompt} için ${expected} bekleniyordu`);
    assert.ok(ALLOWED_TYPES.includes(spec.type));
  }
});

test('Çakışan widgetlar otomatik olarak boş alanlara ayrılmalı', () => {
  const overlapping = [
    { id: '1', x: 20, y: 20, w: 300, h: 200 },
    { id: '2', x: 40, y: 40, w: 300, h: 200 },
    { id: '3', x: 20, y: 20, w: 300, h: 200 },
  ];
  const { widgets } = resolveOverlaps(overlapping, 1200);
  for (let i = 0; i < widgets.length; i++) {
    for (let j = i + 1; j < widgets.length; j++) {
      assert.equal(
        rectsOverlap(getWidgetRect(widgets[i]), getWidgetRect(widgets[j])),
        false,
        `${widgets[i].id} ve ${widgets[j].id} çakışmamalı`
      );
    }
  }
});

test('Boyutlandırma komşu widget sınırını aşmamalı', () => {
  const a = { id: 'a', x: 20, y: 20, w: 300, h: 220 };
  const b = { id: 'b', x: 380, y: 20, w: 300, h: 220 };
  const { w } = clampResizeToFree(a, 500, 220, [getWidgetRect(b)], 265, 210, 16);
  assert.ok(a.x + w + 16 <= b.x);
});

test('findNearestFreeSpot ve compactMasonryLayout çakışmasız çalışmalı', () => {
  const list = [
    { id: '1', x: 20, y: 20, w: 320, h: 260 },
    { id: '2', x: 20, y: 20, w: 340, h: 300 },
    { id: '3', x: 20, y: 20, w: 300, h: 240 },
    { id: '4', x: 20, y: 20, w: 330, h: 250 },
  ];
  const masonry = compactMasonryLayout(list, 1100);
  for (let i = 0; i < masonry.length; i++) {
    for (let j = i + 1; j < masonry.length; j++) {
      assert.equal(rectsOverlap(getWidgetRect(masonry[i]), getWidgetRect(masonry[j])), false);
    }
  }
  const spot = findNearestFreeSpot({ x: 20, y: 20, w: 300, h: 200 }, masonry.map(getWidgetRect), 1100);
  for (const m of masonry) {
    assert.equal(rectsOverlap({ ...spot, w: 300, h: 200 }, getWidgetRect(m)), false);
  }
});
