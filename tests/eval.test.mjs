import fs from 'node:fs';
import { validateWidgetSpec } from '../src/schema.js';
import { generateWidgetFromIntent } from '../src/llm.js';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('Hata: GEMINI_API_KEY ortam değişkeni tanımlı değil.');
  process.exit(1);
}

const golden = JSON.parse(fs.readFileSync('./tests/golden.json', 'utf-8'));
const FIXED_DATE = '2026-12-19T12:00:00.000Z';

let passed = 0;
for (const item of golden) {
  try {
    const result = await generateWidgetFromIntent(item.intent, apiKey, null, FIXED_DATE);
    validateWidgetSpec(result);
    const ok = result.type === item.expectedType;
    console.log(
      `[${ok ? 'PASS' : 'FAIL'}] #${item.id} | Beklenen: ${item.expectedType} | Gelen: ${result.type}`
    );
    if (ok) passed++;
  } catch (err) {
    console.log(`[ERROR] #${item.id} | ${err.message}`);
  }
}

console.log(
  `\nSonuç: ${passed}/${golden.length} başarılı (%${((passed / golden.length) * 100).toFixed(0)})`
);
process.exit(passed === golden.length ? 0 : 1);
