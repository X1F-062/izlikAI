export const ALLOWED_TYPES = [
  'countdown',
  'pomodoro',
  'todo',
  'habit',
  'weather',
  'currency',
  'clock',
  'note',
  'link',
  'chart',
  'calculator',
  'stopwatch',
  'converter',
  'mood',
  'breath',
  'password',
  'dice',
  'palette',
  'quote',
];

export function validateWidgetSpec(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error('Model geçerli bir JSON nesnesi döndürmedi.');
  }
  if (!ALLOWED_TYPES.includes(obj.type)) {
    throw new Error(
      `Desteklenmeyen widget türü: "${obj.type}". İzin verilenler: ${ALLOWED_TYPES.join(', ')}`
    );
  }
  if (!obj.title || typeof obj.title !== 'string' || !obj.title.trim()) {
    throw new Error('Widget başlığı (title) eksik veya geçersiz.');
  }

  return {
    type: obj.type,
    title: obj.title.trim().slice(0, 72),
    subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.trim().slice(0, 90) : '',
    w: Math.min(Math.max(Number(obj.w) || 340, 250), 700),
    h: Math.min(Math.max(Number(obj.h) || 265, 190), 600),
    accent:
      typeof obj.accent === 'string' && /^#[0-9a-fA-F]{3,6}$/.test(obj.accent.trim())
        ? obj.accent.trim()
        : '#e05a2b',
    data: obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data) ? obj.data : {},
  };
}

export async function computeSpecHash(spec) {
  const stable = JSON.stringify({
    type: spec.type,
    title: spec.title,
    data: spec.data,
  });
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(stable));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 12);
  }
  return 'local-hash';
}
