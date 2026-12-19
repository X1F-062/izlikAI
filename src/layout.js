export const WIDGET_GAP = 16;
export const COLLAPSED_HEIGHT = 48;
export const MIN_POS = 12;

export function getWidgetRect(w) {
  return {
    x: Number(w.x) || MIN_POS,
    y: Number(w.y) || MIN_POS,
    w: Number(w.w) || 320,
    h: w.collapsed ? COLLAPSED_HEIGHT : Number(w.h) || 260,
  };
}

export function rectsOverlap(a, b, gap = WIDGET_GAP) {
  return (
    a.x < b.x + b.w + gap &&
    a.x + a.w + gap > b.x &&
    a.y < b.y + b.h + gap &&
    a.y + a.h + gap > b.y
  );
}

export function hasAnyOverlap(rect, others, gap = WIDGET_GAP) {
  for (const o of others) {
    if (rectsOverlap(rect, o, gap)) return true;
  }
  return false;
}

/**
 * Hedef kutuyu diğer kutularla çakışmayacak EN YAKIN boş konuma yerleştirir.
 */
export function findNearestFreeSpot(target, others, maxWidth = 1200, gap = WIDGET_GAP) {
  const baseX = Math.max(MIN_POS, target.x);
  const baseY = Math.max(MIN_POS, target.y);
  const baseRect = { x: baseX, y: baseY, w: target.w, h: target.h };

  if (!hasAnyOverlap(baseRect, others, gap)) {
    return { x: baseX, y: baseY };
  }

  // Önce çakışan kutuların tam yanındaki (sağ/sol/alt/üst) kenar adaylarını dene
  const candidates = [];
  for (const o of others) {
    const right = { x: o.x + o.w + gap, y: baseY };
    const left = { x: o.x - target.w - gap, y: baseY };
    const bottom = { x: baseX, y: o.y + o.h + gap };
    const top = { x: baseX, y: o.y - target.h - gap };
    // Ayrıca köşe hizalı alternatifler
    const bottomAligned = { x: o.x, y: o.y + o.h + gap };
    const rightAligned = { x: o.x + o.w + gap, y: o.y };

    for (const c of [right, left, bottom, top, bottomAligned, rightAligned]) {
      if (c.x < MIN_POS || c.y < MIN_POS) continue;
      const candRect = { x: c.x, y: c.y, w: target.w, h: target.h };
      if (!hasAnyOverlap(candRect, others, gap)) {
        const dist = Math.hypot(c.x - baseX, c.y - baseY);
        candidates.push({ x: c.x, y: c.y, dist });
      }
    }
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => a.dist - b.dist);
    return { x: candidates[0].x, y: candidates[0].y };
  }

  // Yoğun düzende yukarıdan aşağıya 20px adımlı garanti boş alan taraması
  const scanStep = 20;
  const maxX = Math.max(maxWidth - target.w, MIN_POS + 200);
  for (let y = MIN_POS; y < 4000; y += scanStep) {
    for (let x = MIN_POS; x <= maxX; x += scanStep) {
      const candRect = { x, y, w: target.w, h: target.h };
      if (!hasAnyOverlap(candRect, others, gap)) {
        return { x, y };
      }
    }
  }

  // Teorik son çare: en alttaki kutunun altına koy
  const bottomMost = others.reduce((m, o) => Math.max(m, o.y + o.h), MIN_POS);
  return { x: MIN_POS, y: bottomMost + gap };
}

/**
 * Tüm listedeki widget'ların birbirinin üstüne binmediğini garanti eder.
 * İlk widget'tan itibaren yerleşenleri sabit tutar, çakışanları en yakın boş alana kaydırır.
 */
export function resolveOverlaps(widgets, maxWidth = 1200, gap = WIDGET_GAP) {
  const placedRects = [];
  let changed = false;

  const result = widgets.map((w) => {
    const rect = getWidgetRect(w);
    const spot = findNearestFreeSpot(rect, placedRects, maxWidth, gap);
    if (spot.x !== w.x || spot.y !== w.y) {
      changed = true;
    }
    const nextRect = { x: spot.x, y: spot.y, w: rect.w, h: rect.h };
    placedRects.push(nextRect);
    return spot.x !== w.x || spot.y !== w.y ? { ...w, x: spot.x, y: spot.y } : w;
  });

  return { widgets: result, changed };
}

/**
 * Boyutlandırma sırasında kutunun komşularının içine girmesini engeller.
 */
export function clampResizeToFree(widget, desiredW, desiredH, others, minW = 265, minH = 210, gap = WIDGET_GAP) {
  const cur = getWidgetRect(widget);
  const clampedW = Math.max(minW, desiredW);
  const clampedH = Math.max(minH, desiredH);

  // Eğer istenen boyut zaten kimseyle çakışmıyorsa doğrudan ver
  if (!hasAnyOverlap({ x: cur.x, y: cur.y, w: clampedW, h: clampedH }, others, gap)) {
    return { w: clampedW, h: clampedH };
  }

  // Önce sadece genişliği kısıtlamayı dene
  let safeW = clampedW;
  for (const o of others) {
    const yOverlap = cur.y < o.y + o.h + gap && cur.y + clampedH + gap > o.y;
    if (yOverlap && o.x >= cur.x + cur.w) {
      const limit = o.x - cur.x - gap;
      if (limit >= minW) safeW = Math.min(safeW, limit);
    }
  }
  if (!hasAnyOverlap({ x: cur.x, y: cur.y, w: safeW, h: clampedH }, others, gap)) {
    return { w: safeW, h: clampedH };
  }

  // Sonra yüksekliği kısıtlamayı dene
  let safeH = clampedH;
  for (const o of others) {
    const xOverlap = cur.x < o.x + o.w + gap && cur.x + safeW + gap > o.x;
    if (xOverlap && o.y >= cur.y + cur.h) {
      const limit = o.y - cur.y - gap;
      if (limit >= minH) safeH = Math.min(safeH, limit);
    }
  }
  if (!hasAnyOverlap({ x: cur.x, y: cur.y, w: safeW, h: safeH }, others, gap)) {
    return { w: safeW, h: safeH };
  }

  // İkisi de yetmezse mevcut geçerli boyutta tut
  return { w: cur.w, h: cur.h };
}

/**
 * Çakışmasız kompakt sütun/duvar (masonry) yerleşimi.
 */
export function compactMasonryLayout(widgets, maxWidth = 1200, gap = WIDGET_GAP) {
  const colW = 350;
  const cols = Math.max(1, Math.floor((maxWidth - MIN_POS) / (colW + gap)));
  const colHeights = Array(cols).fill(MIN_POS);

  const arranged = widgets.map((w) => {
    const rect = getWidgetRect(w);
    let bestCol = 0;
    for (let i = 1; i < cols; i++) {
      if (colHeights[i] < colHeights[bestCol]) bestCol = i;
    }
    const x = MIN_POS + bestCol * (Math.max(colW, rect.w) + gap);
    const y = colHeights[bestCol];
    colHeights[bestCol] = y + rect.h + gap;
    return { ...w, x, y };
  });

  return resolveOverlaps(arranged, Math.max(maxWidth, cols * (colW + gap) + 80), gap).widgets;
}
