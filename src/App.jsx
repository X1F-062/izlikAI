import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Trash2,
  SlidersHorizontal,
  KeyRound,
  LogOut,
  Check,
  X,
  Code2,
  ArrowUp,
  Sparkles,
  Terminal,
  Plus,
  Copy,
  Lock,
  Unlock,
  Minimize2,
  Maximize2,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Layers,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Magnet,
  Volume2,
  VolumeX,
  Monitor,
  Download,
  Upload,
  Search,
  Command,
  Palette,
  RotateCcw,
  CloudSun,
  Coins,
  Timer,
  Droplets,
  Clock,
  CheckSquare,
  BarChart3,
  Calculator,
  Key,
  Dices,
  Wind,
  Smile,
  Quote,
} from 'lucide-react';
import { generateWidgetFromIntent, localFallbackIntent } from './llm';
import { computeSpecHash } from './schema';
import {
  getWidgetRect,
  findNearestFreeSpot,
  resolveOverlaps,
  clampResizeToFree,
  compactMasonryLayout,
  WIDGET_GAP,
} from './layout';
import { WidgetRenderer } from './components/Widgets';
import { CommandPaletteModal, FeatureCatalogModal } from './components/Overlays';
import {
  ACCENT_COLORS,
  CANVAS_PATTERNS,
  FEATURES_LIST,
  THEMES,
  TYPE_LABELS,
  WORKSPACE_TEMPLATES,
  playRetroSound,
} from './features';

const QUICK_PROMPTS = [
  { label: 'Samsun Hava', prompt: 'Samsun hava durumu', icon: CloudSun, color: '#2e5ea8' },
  { label: 'USD / TRY', prompt: 'Dolar kaç TL', icon: Coins, color: '#2a7f62' },
  { label: 'Pomodoro', prompt: '25 dk pomodoro kur', icon: Timer, color: '#e05a2b' },
  { label: 'Su Takibi', prompt: '8 bardak su takibi', icon: Droplets, color: '#2e5ea8' },
  { label: 'İstanbul Saati', prompt: 'İstanbul saati', icon: Clock, color: '#e0a422' },
  { label: 'Yapılacaklar', prompt: 'Yapılacaklar listesi', icon: CheckSquare, color: '#e05a2b' },
  { label: 'Grafik', prompt: 'Haftalık çalışma grafiği', icon: BarChart3, color: '#8b4275' },
  { label: 'Hesap Mak.', prompt: 'Hesap makinesi', icon: Calculator, color: '#2a7f62' },
  { label: 'Şifre Üret', prompt: 'Şifre üretici', icon: Key, color: '#1e1a16' },
  { label: 'Zar / Tura', prompt: 'Zar at', icon: Dices, color: '#e05a2b' },
  { label: 'Nefes 4-7-8', prompt: 'Nefes egzersizi', icon: Wind, color: '#2a7f62' },
  { label: 'Ruh Hali', prompt: 'Ruh hali takibi', icon: Smile, color: '#8b4275' },
  { label: 'Alıntı', prompt: 'İlham verici alıntı', icon: Quote, color: '#e0a422' },
];

const DEFAULT_PAGE = () => ({
  id: 'main',
  name: 'Ana Tuval',
  widgets: [],
});

export default function App() {
  // Z1: Kullanıcı oturumu
  const [user, setUser] = useState(() => localStorage.getItem('tuval_v2_user') || '');
  const [loginInput, setLoginInput] = useState('');

  // API Anahtarı & Anahtarsız Demo Modu
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('tuval_v2_gemini_key') || '');
  const [useLocalMode, setUseLocalMode] = useState(() => !localStorage.getItem('tuval_v2_gemini_key'));
  const [showSettings, setShowSettings] = useState(false);

  // Çoklu Tuval Sayfaları (1) + Undo/Redo geçmişi (22)
  const [pages, setPages] = useState([DEFAULT_PAGE()]);
  const [activePageId, setActivePageId] = useState('main');
  const [historyPast, setHistoryPast] = useState([]);
  const [historyFuture, setHistoryFuture] = useState([]);
  const [renamingPageId, setRenamingPageId] = useState(null);
  const [renameDraft, setRenameDraft] = useState('');

  // Görünüm & Çalışma Alanı Tercihleri (4, 7, 13, 14, 15, 18, 19)
  const [theme, setTheme] = useState(() => localStorage.getItem('tuval_v2_theme') || 'cream');
  const [pattern, setPattern] = useState(() => localStorage.getItem('tuval_v2_pattern') || 'grid');
  const [scanlines, setScanlines] = useState(() => localStorage.getItem('tuval_v2_scanlines') === '1');
  const [snapGrid, setSnapGrid] = useState(() => localStorage.getItem('tuval_v2_snap') !== '0');
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('tuval_v2_sound') !== '0');
  const [showToolbar, setShowToolbar] = useState(true);
  const [zoom, setZoom] = useState(1);

  // Arama & Tür Filtreleme (17)
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Üst çubuk canlı saati (20)
  const [headerClock, setHeaderClock] = useState(() => new Date().toLocaleTimeString('tr-TR'));

  // Modallar (21, 50)
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  // Widget Etkileşim Durumları
  const [intent, setIntent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [preview, setPreview] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [inspectId, setInspectId] = useState(null);
  const [accentMenuId, setAccentMenuId] = useState(null);
  const [maximizedId, setMaximizedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const zCounterRef = useRef(20);

  // Sesli giriş
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  const sfx = useCallback((kind) => playRetroSound(kind, soundEnabled), [soundEnabled]);

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2200);
  }, []);

  // Aktif sayfa & widget listesi
  const activePage = useMemo(
    () => pages.find((p) => p.id === activePageId) || pages[0] || DEFAULT_PAGE(),
    [pages, activePageId]
  );
  const widgets = activePage.widgets || [];

  const updateActiveWidgets = useCallback(
    (updater, recordHistory = true) => {
      setPages((prevPages) => {
        const curPage = prevPages.find((p) => p.id === activePageId) || prevPages[0];
        if (!curPage) return prevPages;
        const nextWidgets = typeof updater === 'function' ? updater(curPage.widgets) : updater;
        if (recordHistory) {
          setHistoryPast((past) => [...past.slice(-24), curPage.widgets]);
          setHistoryFuture([]);
        }
        return prevPages.map((p) => (p.id === curPage.id ? { ...p, widgets: nextWidgets } : p));
      });
    },
    [activePageId]
  );

  // Canlı saat
  useEffect(() => {
    const id = setInterval(() => setHeaderClock(new Date().toLocaleTimeString('tr-TR')), 1000);
    return () => clearInterval(id);
  }, []);

  // Tercihleri sakla
  useEffect(() => {
    localStorage.setItem('tuval_v2_theme', theme);
    localStorage.setItem('tuval_v2_pattern', pattern);
    localStorage.setItem('tuval_v2_scanlines', scanlines ? '1' : '0');
    localStorage.setItem('tuval_v2_snap', snapGrid ? '1' : '0');
    localStorage.setItem('tuval_v2_sound', soundEnabled ? '1' : '0');
  }, [theme, pattern, scanlines, snapGrid, soundEnabled]);

  // Kullanıcı sayfalarını yükle (eski formatla geriye uyumlu + çakışmaları gider)
  useEffect(() => {
    if (!user) return;
    const maxW = Math.max(window.innerWidth - 60, 960);
    try {
      const savedPages = localStorage.getItem(`tuval_v2_pages_${user}`);
      if (savedPages) {
        const parsed = JSON.parse(savedPages);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.map((p) => ({
            ...p,
            widgets: resolveOverlaps(Array.isArray(p.widgets) ? p.widgets : [], maxW).widgets,
          }));
          setPages(cleaned);
          setActivePageId(cleaned[0].id);
          return;
        }
      }
      const legacy = localStorage.getItem(`tuval_v2_widgets_${user}`);
      const legacyWidgets = legacy ? JSON.parse(legacy) : [];
      const resolved = resolveOverlaps(Array.isArray(legacyWidgets) ? legacyWidgets : [], maxW).widgets;
      const firstPage = { id: 'main', name: 'Ana Tuval', widgets: resolved };
      setPages([firstPage]);
      setActivePageId('main');
    } catch {
      setPages([DEFAULT_PAGE()]);
      setActivePageId('main');
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`tuval_v2_pages_${user}`, JSON.stringify(pages));
    const main = pages[0];
    if (main) localStorage.setItem(`tuval_v2_widgets_${user}`, JSON.stringify(main.widgets || []));
  }, [pages, user]);

  // Undo / Redo (22)
  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return;
    sfx('click');
    const prev = historyPast[historyPast.length - 1];
    setHistoryPast((p) => p.slice(0, -1));
    setHistoryFuture((f) => [widgets, ...f.slice(0, 24)]);
    updateActiveWidgets(prev, false);
    notify('Son işlem geri alındı');
  }, [historyPast, widgets, updateActiveWidgets, sfx, notify]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return;
    sfx('click');
    const next = historyFuture[0];
    setHistoryFuture((f) => f.slice(1));
    setHistoryPast((p) => [...p.slice(-24), widgets]);
    updateActiveWidgets(next, false);
    notify('İşlem yinelendi');
  }, [historyFuture, widgets, updateActiveWidgets, sfx, notify]);

  // Klavye kısayolları (Ctrl+K, Ctrl+Z, Ctrl+Y, Esc)
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmdPalette((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'Escape') {
        setShowCmdPalette(false);
        setShowCatalog(false);
        setShowTemplates(false);
        setAccentMenuId(null);
        setMaximizedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo, handleRedo]);

  const handleLogin = (e) => {
    e.preventDefault();
    const cleaned = loginInput.trim();
    if (!cleaned) return;
    sfx('pin');
    localStorage.setItem('tuval_v2_user', cleaned);
    setUser(cleaned);
    setLoginInput('');
  };

  const handleLogout = () => {
    sfx('click');
    localStorage.removeItem('tuval_v2_user');
    setUser('');
    setPages([DEFAULT_PAGE()]);
    setPreview(null);
  };

  const handleSaveKey = (val) => {
    setApiKey(val);
    localStorage.setItem('tuval_v2_gemini_key', val);
    if (val.trim()) setUseLocalMode(false);
  };

  // Çoklu Sayfa İşlemleri (1)
  const addPage = () => {
    sfx('pin');
    const id = `p-${Date.now()}`;
    const nextPage = { id, name: `Sayfa ${pages.length + 1}`, widgets: [] };
    setPages((prev) => [...prev, nextPage]);
    setActivePageId(id);
    setHistoryPast([]);
    setHistoryFuture([]);
  };

  const deletePage = (id) => {
    if (pages.length <= 1) return;
    sfx('delete');
    const remaining = pages.filter((p) => p.id !== id);
    setPages(remaining);
    if (activePageId === id) setActivePageId(remaining[0].id);
  };

  const commitRenamePage = () => {
    if (!renamingPageId || !renameDraft.trim()) {
      setRenamingPageId(null);
      return;
    }
    setPages((prev) =>
      prev.map((p) => (p.id === renamingPageId ? { ...p, name: renameDraft.trim().slice(0, 24) } : p))
    );
    setRenamingPageId(null);
  };

  // Z3: Eylemden widget üret -> Z4 önizleme
  const createFromPrompt = async (text) => {
    const clean = String(text || '').trim();
    if (!clean || loading) return;
    setError('');
    setLoading(true);
    try {
      const spec =
        apiKey.trim() && !useLocalMode
          ? await generateWidgetFromIntent(clean, apiKey)
          : localFallbackIntent(clean);
      const hash = await computeSpecHash(spec);
      const maxW = Math.max(window.innerWidth - 60, 960);
      const existingRects = widgets.map(getWidgetRect);
      const spot = findNearestFreeSpot(
        { x: 24, y: 52, w: spec.w, h: spec.h },
        existingRects,
        maxW
      );
      sfx('click');
      setPreview({
        ...spec,
        id: crypto.randomUUID(),
        hash,
        zIndex: ++zCounterRef.current,
        x: spot.x,
        y: spot.y,
      });
      setIntent('');
    } catch (err) {
      setError(err.message || 'Widget oluşturulurken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    createFromPrompt(intent);
  };

  // Z4: "Saklayayım mı?" -> Sabitle (çakışmasız)
  const confirmPreview = () => {
    if (!preview) return;
    sfx('pin');
    const maxW = Math.max(window.innerWidth - 60, 960);
    updateActiveWidgets((prev) => {
      const spot = findNearestFreeSpot(getWidgetRect(preview), prev.map(getWidgetRect), maxW);
      return [...prev, { ...preview, x: spot.x, y: spot.y, zIndex: ++zCounterRef.current }];
    });
    setPreview(null);
    notify('Widget tuvale sabitlendi');
  };

  // Şablon Yükle (23) — çakışmasız
  const applyTemplate = async (tpl) => {
    setShowTemplates(false);
    sfx('pin');
    const maxW = Math.max(window.innerWidth - 60, 960);
    const created = [];
    for (let i = 0; i < tpl.prompts.length; i++) {
      const spec = localFallbackIntent(tpl.prompts[i]);
      const hash = await computeSpecHash(spec);
      created.push({
        ...spec,
        id: crypto.randomUUID(),
        hash,
        zIndex: ++zCounterRef.current,
        x: 24,
        y: 24,
      });
    }
    updateActiveWidgets((prev) => resolveOverlaps([...prev, ...created], maxW).widgets);
    notify(`"${tpl.name}" şablonu eklendi`);
  };

  // Otomatik Diz (5) & Kompakt Duvar Dizilimi (6) — her ikisi de çakışmasız
  const arrangeGrid = () => {
    sfx('click');
    const gap = WIDGET_GAP;
    let x = 20;
    let y = 20;
    let rowMaxH = 0;
    const maxW = Math.max(window.innerWidth - 60, 760);
    updateActiveWidgets((prev) => {
      const arranged = prev.map((w) => {
        if (x + w.w > maxW && x > 20) {
          x = 20;
          y += rowMaxH + gap;
          rowMaxH = 0;
        }
        const placed = { ...w, x, y };
        x += w.w + gap;
        rowMaxH = Math.max(rowMaxH, w.collapsed ? 48 : w.h);
        return placed;
      });
      return resolveOverlaps(arranged, maxW).widgets;
    });
    notify('Izgaraya dizildi');
  };

  const arrangeCascade = () => {
    sfx('click');
    const maxW = Math.max(window.innerWidth - 60, 960);
    updateActiveWidgets((prev) => compactMasonryLayout(prev, maxW));
    notify('Kompakt duvar düzenine dizildi');
  };

  // Z6: Kutu iyileştirme
  const handleRefine = async (widget) => {
    if (!editPrompt.trim() || loading) return;
    setError('');
    setLoading(true);
    try {
      const updatedSpec =
        apiKey.trim() && !useLocalMode
          ? await generateWidgetFromIntent(editPrompt, apiKey, widget)
          : localFallbackIntent(editPrompt, widget);
      const hash = await computeSpecHash(updatedSpec);
      const maxW = Math.max(window.innerWidth - 60, 960);
      sfx('pin');
      updateActiveWidgets((prev) => {
        const nextList = prev.map((w) =>
          w.id === widget.id ? { ...w, ...updatedSpec, id: w.id, x: w.x, y: w.y, hash } : w
        );
        return resolveOverlaps(nextList, maxW).widgets;
      });
      setEditingId(null);
      setEditPrompt('');
      notify('Widget güncellendi');
    } catch (err) {
      setError(err.message || 'Widget güncellenirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const deleteWidget = (widget) => {
    if (widget.locked) {
      notify('Önce kilidi açın');
      return;
    }
    sfx('delete');
    updateActiveWidgets((prev) => prev.filter((w) => w.id !== widget.id));
    if (editingId === widget.id) setEditingId(null);
    if (inspectId === widget.id) setInspectId(null);
    if (maximizedId === widget.id) setMaximizedId(null);
  };

  const duplicateWidget = (widget) => {
    sfx('pin');
    const maxW = Math.max(window.innerWidth - 60, 960);
    updateActiveWidgets((prev) => {
      const spot = findNearestFreeSpot(
        { x: widget.x + widget.w + WIDGET_GAP, y: widget.y, w: widget.w, h: widget.collapsed ? 48 : widget.h },
        prev.map(getWidgetRect),
        maxW
      );
      const copy = {
        ...structuredClone(widget),
        id: crypto.randomUUID(),
        x: spot.x,
        y: spot.y,
        locked: false,
        zIndex: ++zCounterRef.current,
      };
      return [...prev, copy];
    });
    notify('Widget kopyalandı');
  };

  const toggleFlag = (id, key) => {
    sfx('click');
    const maxW = Math.max(window.innerWidth - 60, 960);
    updateActiveWidgets((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, [key]: !w[key] } : w));
      // Başlıktan açıldığında alttaki widget ile çakışmayı otomatik gider
      return key === 'collapsed' ? resolveOverlaps(next, maxW).widgets : next;
    }, false);
  };

  const setWidgetAccent = (id, color) => {
    sfx('click');
    updateActiveWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, accent: color } : w)));
    setAccentMenuId(null);
  };

  const bringToFront = (id) => {
    const nextZ = ++zCounterRef.current;
    setPages((prev) =>
      prev.map((p) =>
        p.id === activePage.id
          ? { ...p, widgets: p.widgets.map((w) => (w.id === id ? { ...w, zIndex: nextZ } : w)) }
          : p
      )
    );
  };

  const copyWidgetJson = (w) => {
    const txt = JSON.stringify({ type: w.type, title: w.title, data: w.data, hash: w.hash }, null, 2);
    navigator.clipboard?.writeText(txt).catch(() => {});
    sfx('pin');
    setCopiedId(w.id);
    setTimeout(() => setCopiedId(null), 1300);
  };

  // Dışa / İçe Aktar (28)
  const handleExport = () => {
    sfx('pin');
    const payload = JSON.stringify({ user, theme, pattern, pages }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tuval-backup-${user}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('JSON yedek indirildi');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.pages) && parsed.pages.length > 0) {
          const maxW = Math.max(window.innerWidth - 60, 960);
          const cleaned = parsed.pages.map((p) => ({
            ...p,
            widgets: resolveOverlaps(Array.isArray(p.widgets) ? p.widgets : [], maxW).widgets,
          }));
          setPages(cleaned);
          setActivePageId(cleaned[0].id);
          if (parsed.theme) setTheme(parsed.theme);
          if (parsed.pattern) setPattern(parsed.pattern);
          sfx('pin');
          notify('Yedek başarıyla yüklendi');
        } else {
          setError('Geçersiz yedek dosyası formatı.');
        }
      } catch {
        setError('JSON dosyası okunamadı.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const clearActivePage = () => {
    if (widgets.length === 0) return;
    sfx('delete');
    updateActiveWidgets([]);
    notify('Sayfa temizlendi (Ctrl+Z ile geri alabilirsin)');
  };

  // Sürükle-bırak (çakışma önlemeli + Snap-to-grid + Bring-to-front)
  const startDrag = (e, widget, isPreview = false) => {
    if (!isPreview && (widget.locked || maximizedId === widget.id)) return;
    e.preventDefault();
    if (!isPreview) bringToFront(widget.id);
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = widget.x;
    const origY = widget.y;
    const snap = (v) => (snapGrid ? Math.round(v / 20) * 20 : v);
    const maxW = Math.max(window.innerWidth - 60, 960);

    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / zoom;
      const dy = (ev.clientY - startY) / zoom;
      const rawX = Math.max(12, snap(origX + dx));
      const rawY = Math.max(12, snap(origY + dy));
      if (isPreview) {
        setPreview((p) => {
          if (!p) return null;
          const spot = findNearestFreeSpot(
            { x: rawX, y: rawY, w: p.w, h: p.h },
            widgets.map(getWidgetRect),
            maxW
          );
          return { ...p, x: spot.x, y: spot.y };
        });
      } else {
        updateActiveWidgets((prev) => {
          const cur = prev.find((w) => w.id === widget.id);
          if (!cur) return prev;
          const others = prev.filter((w) => w.id !== widget.id).map(getWidgetRect);
          const rect = getWidgetRect(cur);
          const spot = findNearestFreeSpot(
            { x: rawX, y: rawY, w: rect.w, h: rect.h },
            others,
            maxW
          );
          return prev.map((w) => (w.id === widget.id ? { ...w, x: spot.x, y: spot.y } : w));
        }, false);
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Boyutlandırma (komşu widget sınırına kadar izin verir, üstüne çıkmaz)
  const startResize = (e, widget) => {
    if (widget.locked || widget.collapsed || maximizedId === widget.id) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = widget.w;
    const origH = widget.h;
    const snap = (v) => (snapGrid ? Math.round(v / 20) * 20 : v);

    const onMove = (ev) => {
      const desiredW = Math.min(Math.max(snap(origW + (ev.clientX - startX) / zoom), 265), 740);
      const desiredH = Math.min(Math.max(snap(origH + (ev.clientY - startY) / zoom), 210), 640);
      updateActiveWidgets((prev) => {
        const cur = prev.find((w) => w.id === widget.id);
        if (!cur) return prev;
        const others = prev.filter((w) => w.id !== widget.id).map(getWidgetRect);
        const { w: nw, h: nh } = clampResizeToFree(cur, desiredW, desiredH, others, 265, 210);
        return prev.map((w) => (w.id === widget.id ? { ...w, w: nw, h: nh } : w));
      }, false);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const toggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Tarayıcınız sesli girişi desteklemiyor.');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'tr-TR';
    rec.onresult = (ev) => {
      const text = ev.results[0][0].transcript;
      setIntent((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  // Filtrelenmiş widget'lar (17)
  const visibleWidgets = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return widgets.filter((w) => {
      const typeOk = typeFilter === 'ALL' || w.type === typeFilter;
      const qOk =
        !q ||
        w.title.toLocaleLowerCase('tr-TR').includes(q) ||
        (w.subtitle || '').toLocaleLowerCase('tr-TR').includes(q) ||
        w.type.toLocaleLowerCase('tr-TR').includes(q);
      return typeOk && qOk;
    });
  }, [widgets, searchQuery, typeFilter]);

  const presentTypes = useMemo(() => Array.from(new Set(widgets.map((w) => w.type))), [widgets]);

  // Z1: Retro Giriş Penceresi
  if (!user) {
    return (
      <div className={`min-h-screen theme-${theme} pattern-${pattern} flex items-center justify-center p-6`}>
        <div className="w-full max-w-md bg-[#fffbf2] rounded-xl border-2 border-[#1e1a16] retro-shadow-lg overflow-hidden">
          <div className="h-9 px-3 bg-[#e05a2b] border-b-2 border-[#1e1a16] flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#fffbf2] border border-[#1e1a16]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#e0a422] border border-[#1e1a16]" />
              </div>
              <span className="text-[11px] font-mono-data font-bold tracking-widest uppercase">
                TUVAL // OS v3.0
              </span>
            </div>
            <span className="text-[10px] font-mono-data font-bold bg-[#18221b] text-[#72f1b8] px-1.5 py-0.5 rounded">
              50 ÖZELLİK
            </span>
          </div>

          <form onSubmit={handleLogin} className="p-7 space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#18221b] text-[#72f1b8] text-[10px] font-mono-data font-bold border-2 border-[#1e1a16]">
                <Terminal className="w-3.5 h-3.5" /> RETRO AI WORKSPACE
              </div>
              <h1 className="font-display text-3xl font-bold text-[#1e1a16] tracking-tight pt-1">
                Tuvaline hoş geldin.
              </h1>
              <p className="text-sm text-[#5e564c] leading-relaxed">
                19 etkileşimli widget, 5 retro tema, çoklu çalışma sayfaları ve toplam 50 özellik
                tek masada seni bekliyor.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono-data font-bold uppercase text-[#5e564c]">
                Kullanıcı Adı
              </label>
              <input
                type="text"
                placeholder="örn. savas"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#f4ecdc] border-2 border-[#1e1a16] font-mono-data text-sm focus:outline-none focus:bg-[#fffbf2]"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1e1a16] hover:bg-[#e05a2b] text-[#fffbf2] border-2 border-[#1e1a16] font-mono-data text-sm font-bold uppercase tracking-wider retro-shadow retro-btn"
            >
              Oturumu Başlat →
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col theme-${theme} pattern-${pattern}`}>
      {scanlines && <div className="crt-overlay" />}

      {/* Üst Çubuk (20) */}
      <header className="h-14 px-4 bg-[#fffbf2] border-b-2 border-[#1e1a16] flex items-center justify-between gap-2 sticky top-0 z-30 shadow-[0_3px_0_rgba(30,26,22,0.12)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-md bg-[#e05a2b] border-2 border-[#1e1a16] retro-shadow-sm flex items-center justify-center text-white shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-[#1e1a16] hidden sm:inline">
            Tuval
          </span>
          <span className="text-[10px] font-mono-data font-bold px-1.5 py-0.5 rounded bg-[#f4ecdc] border border-[#1e1a16] text-[#1e1a16] truncate">
            @{user}
          </span>
          <span className="hidden lg:inline-flex items-center gap-1.5 text-[10px] font-mono-data font-bold px-2 py-0.5 rounded bg-[#18221b] text-[#72f1b8] border border-[#1e1a16]">
            <Clock className="w-3 h-3 text-[#f5b942]" />
            {headerClock}
          </span>
          <span className="hidden xl:inline-flex items-center gap-1.5 text-[10px] font-mono-data font-semibold text-[#5e564c]">
            <span className="w-2 h-2 rounded-full bg-[#2a7f62] border border-[#1e1a16]" />
            {widgets.length} WIDGET
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowCmdPalette(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-mono-data font-bold border-2 border-[#1e1a16] bg-[#fffbf2] hover:bg-[#e0a422] text-[#1e1a16] retro-shadow-sm retro-btn"
            title="Komut Paleti (Ctrl+K)"
          >
            <Command className="w-3.5 h-3.5" />
            <span className="hidden md:inline">CTRL+K</span>
          </button>

          <button
            onClick={() => setShowCatalog(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-mono-data font-bold border-2 border-[#1e1a16] bg-[#18221b] text-[#72f1b8] hover:bg-[#e05a2b] hover:text-white retro-shadow-sm retro-btn"
            title="50 Özellik Kataloğu"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#f5b942]" />
            <span>{FEATURES_LIST.length} ÖZELLİK</span>
          </button>

          <button
            onClick={() => setShowToolbar((v) => !v)}
            className="p-1.5 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] hover:bg-[#e0a422] retro-shadow-sm retro-btn"
            title="Araç çubuğunu gizle/göster"
          >
            {showToolbar ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setShowSettings((s) => !s)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-mono-data font-bold border-2 border-[#1e1a16] bg-[#f4ecdc] hover:bg-[#e0a422] text-[#1e1a16] retro-shadow-sm retro-btn"
            title="API Ayarları"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#e05a2b]" />
            <span className="hidden sm:inline">{apiKey && !useLocalMode ? 'GEMINI' : 'YEREL'}</span>
          </button>

          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2] hover:bg-[#e05a2b] hover:text-white text-[#1e1a16] retro-shadow-sm retro-btn"
            title="Çıkış Yap"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Kompakt Kontrol Şeridi (1, 4, 5, 6, 7, 13, 14, 15, 17, 19, 22, 23, 28, 30) */}
      {showToolbar && (
        <div className="bg-[#f4ecdc] border-b-2 border-[#1e1a16] px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-20">
          {/* Çoklu Sayfa Sekmeleri */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-full">
            {pages.map((p) => {
              const active = p.id === activePage.id;
              return (
                <div
                  key={p.id}
                  className={`flex items-center rounded-md border-2 border-[#1e1a16] text-[11px] font-mono-data font-bold overflow-hidden shrink-0 ${
                    active ? 'bg-[#18221b] text-[#72f1b8]' : 'bg-[#fffbf2] text-[#1e1a16]'
                  }`}
                >
                  {renamingPageId === p.id ? (
                    <input
                      autoFocus
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={commitRenamePage}
                      onKeyDown={(e) => e.key === 'Enter' && commitRenamePage()}
                      className="px-2 py-0.5 w-24 bg-[#fffbf2] text-[#1e1a16] focus:outline-none"
                    />
                  ) : (
                    <button
                      onClick={() => {
                        sfx('click');
                        setActivePageId(p.id);
                      }}
                      onDoubleClick={() => {
                        setRenamingPageId(p.id);
                        setRenameDraft(p.name);
                      }}
                      className="px-2.5 py-0.5"
                      title="Çift tıkla: yeniden adlandır"
                    >
                      {p.name} ({p.widgets.length})
                    </button>
                  )}
                  {pages.length > 1 && (
                    <button
                      onClick={() => deletePage(p.id)}
                      className="px-1.5 py-0.5 border-l border-[#1e1a16]/30 hover:bg-[#e05a2b] hover:text-white"
                      title="Sayfayı sil"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
            <button
              onClick={addPage}
              className="px-2 py-0.5 rounded-md border-2 border-[#1e1a16] bg-[#e0a422] text-[#1e1a16] font-mono-data font-bold text-[11px] retro-btn shrink-0"
              title="Yeni çalışma sayfası"
            >
              + Sayfa
            </button>
          </div>

          {/* Arama, Şablon, Düzen, Tema, Zoom, Ses, Yedek */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Arama */}
            <div className="flex items-center gap-1 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-md px-2 py-0.5">
              <Search className="w-3 h-3 text-[#5e564c]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ara..."
                className="w-20 sm:w-24 text-[11px] font-mono-data bg-transparent focus:outline-none"
              />
            </div>

            {presentTypes.length > 0 && (
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-[10px] font-mono-data font-bold px-1.5 py-1 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2]"
                title="Türe göre filtrele"
              >
                <option value="ALL">TÜMÜ</option>
                {presentTypes.map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABELS[t] || t.toUpperCase()}
                  </option>
                ))}
              </select>
            )}

            {/* Şablonlar */}
            <div className="relative">
              <button
                onClick={() => setShowTemplates((v) => !v)}
                className="px-2 py-1 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2] hover:bg-[#e0a422] text-[10px] font-mono-data font-bold retro-btn"
              >
                Şablonlar
              </button>
              {showTemplates && (
                <div className="absolute right-0 top-9 w-60 bg-[#fffbf2] border-2 border-[#1e1a16] retro-shadow rounded-lg p-1.5 z-40 space-y-1">
                  {WORKSPACE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => applyTemplate(tpl)}
                      className="w-full text-left p-2 rounded hover:bg-[#f4ecdc] border border-transparent hover:border-[#1e1a16]"
                    >
                      <div className="text-xs font-bold text-[#1e1a16]">{tpl.name}</div>
                      <div className="text-[10px] text-[#5e564c]">{tpl.desc}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Düzenleme Araçları */}
            <div className="flex items-center border-2 border-[#1e1a16] rounded-md overflow-hidden bg-[#fffbf2]">
              <button onClick={handleUndo} disabled={historyPast.length === 0} className="p-1 hover:bg-[#e0a422] disabled:opacity-30" title="Geri Al (Ctrl+Z)">
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={handleRedo} disabled={historyFuture.length === 0} className="p-1 border-l border-[#1e1a16]/25 hover:bg-[#e0a422] disabled:opacity-30" title="Yinele (Ctrl+Y)">
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={arrangeGrid} className="p-1 border-l border-[#1e1a16]/25 hover:bg-[#e0a422]" title="Otomatik Izgaraya Diz">
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button onClick={arrangeCascade} className="p-1 border-l border-[#1e1a16]/25 hover:bg-[#e0a422]" title="Kompakt Duvar (Çakışmasız) Diz">
                <Layers className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  sfx('click');
                  setSnapGrid((v) => !v);
                }}
                className={`p-1 border-l border-[#1e1a16]/25 ${snapGrid ? 'bg-[#2a7f62] text-white' : 'hover:bg-[#e0a422]'}`}
                title={`Izgaraya Yapıştır: ${snapGrid ? 'AÇIK' : 'KAPALI'}`}
              >
                <Magnet className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Zoom */}
            <div className="flex items-center border-2 border-[#1e1a16] rounded-md overflow-hidden bg-[#fffbf2] text-[10px] font-mono-data font-bold">
              <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))} className="p-1 hover:bg-[#e0a422]" title="Uzaklaştır">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setZoom(1)} className="px-1.5 border-x border-[#1e1a16]/25 hover:bg-[#f4ecdc]" title="Sıfırla">
                {Math.round(zoom * 100)}%
              </button>
              <button onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))} className="p-1 hover:bg-[#e0a422]" title="Yakınlaştır">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Tema Swatches */}
            <div className="flex items-center gap-1 px-1.5 py-1 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2]">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    sfx('click');
                    setTheme(t.id);
                  }}
                  className={`w-4 h-4 rounded-sm border ${theme === t.id ? 'border-2 border-[#1e1a16] scale-110' : 'border-[#1e1a16]/50'}`}
                  style={{ backgroundColor: t.swatch }}
                  title={`Tema: ${t.name}`}
                />
              ))}
            </div>

            {/* Desen, CRT, Ses */}
            <select
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="text-[10px] font-mono-data font-bold px-1.5 py-1 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2]"
              title="Tuval deseni"
            >
              {CANVAS_PATTERNS.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  {pt.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => setScanlines((v) => !v)}
              className={`p-1 rounded-md border-2 border-[#1e1a16] ${scanlines ? 'bg-[#18221b] text-[#72f1b8]' : 'bg-[#fffbf2] hover:bg-[#e0a422]'}`}
              title={`CRT Tarama Çizgileri: ${scanlines ? 'AÇIK' : 'KAPALI'}`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setSoundEnabled((v) => !v)}
              className={`p-1 rounded-md border-2 border-[#1e1a16] ${soundEnabled ? 'bg-[#fffbf2] hover:bg-[#e0a422]' : 'bg-[#ebe1ce] text-[#7d7366]'}`}
              title={`Ses Efektleri: ${soundEnabled ? 'AÇIK' : 'KAPALI'}`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {/* Yedekle / Yükle / Sıfırla */}
            <div className="flex items-center border-2 border-[#1e1a16] rounded-md overflow-hidden bg-[#fffbf2]">
              <button onClick={handleExport} className="p-1 hover:bg-[#e0a422]" title="JSON Yedek İndir">
                <Download className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => fileInputRef.current?.click()} className="p-1 border-l border-[#1e1a16]/25 hover:bg-[#e0a422]" title="JSON Yedek Yükle">
                <Upload className="w-3.5 h-3.5" />
              </button>
              <button onClick={clearActivePage} className="p-1 border-l border-[#1e1a16]/25 hover:bg-[#e05a2b] hover:text-white" title="Sayfayı Temizle">
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </div>
        </div>
      )}

      {/* Model / API Ayar Çekmecesi */}
      {showSettings && (
        <div className="bg-[#f4ecdc] border-b-2 border-[#1e1a16] px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-data z-20">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-bold text-[#1e1a16]">Gemini API Anahtarı:</span>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => handleSaveKey(e.target.value)}
              placeholder="AIza..."
              className="px-3 py-1.5 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2] w-64 font-mono-data"
            />
            <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-[#1e1a16]">
              <input
                type="checkbox"
                checked={useLocalMode}
                onChange={(e) => setUseLocalMode(e.target.checked)}
                className="accent-[#e05a2b]"
              />
              Anahtarsız yerel motoru kullan
            </label>
          </div>
          <button
            onClick={() => setShowSettings(false)}
            className="px-3 py-1 rounded-md bg-[#1e1a16] text-white font-bold border-2 border-[#1e1a16] retro-btn"
          >
            KAPAT
          </button>
        </div>
      )}

      {/* Bildirim / Hata */}
      {error && (
        <div className="mx-6 mt-3 px-4 py-2 rounded-lg bg-[#ffe6dc] border-2 border-[#1e1a16] retro-shadow-sm text-[#8a260a] text-xs font-mono-data font-bold flex items-center justify-between z-20">
          <span>[HATA] {error}</span>
          <button onClick={() => setError('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed top-28 right-5 z-50 px-3.5 py-2 rounded-lg bg-[#18221b] text-[#72f1b8] border-2 border-[#1e1a16] retro-shadow text-[11px] font-mono-data font-bold">
          ✓ {toast}
        </div>
      )}

      {/* Ana Tuval */}
      <main className="flex-1 relative overflow-auto p-6 pb-32">
        {widgets.length === 0 && !preview ? (
          <div className="h-full min-h-[56vh] flex flex-col items-center justify-center text-center max-w-2xl mx-auto gap-5">
            <div className="bg-[#fffbf2] border-2 border-[#1e1a16] retro-shadow-lg rounded-xl overflow-hidden w-full">
              <div className="h-7 px-3 bg-[#18221b] border-b-2 border-[#1e1a16] flex items-center justify-between text-[#72f1b8] text-[10px] font-mono-data">
                <span>READY &gt;_ {activePage.name}</span>
                <span>19 ARAÇ · 50 ÖZELLİK</span>
              </div>
              <div className="p-6 space-y-4">
                <h2 className="font-display text-3xl font-bold text-[#1e1a16]">
                  Bugün masanda ne olsun?
                </h2>
                <p className="text-sm text-[#5e564c] leading-relaxed">
                  Aşağıya yaz, <span className="font-mono-data font-bold">Ctrl+K</span> ile komut
                  paletini aç veya hızlı kısayollardan birini seç.
                </p>
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((q) => {
                    const Icon = q.icon;
                    return (
                      <button
                        key={q.label}
                        onClick={() => createFromPrompt(q.prompt)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] hover:bg-[#fffbf2] text-[11px] font-mono-data font-bold text-[#1e1a16] retro-shadow-sm retro-btn"
                      >
                        <Icon className="w-3.5 h-3.5" style={{ color: q.color }} />
                        {q.label}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-2 border-t-2 border-dashed border-[#1e1a16]/15 flex flex-wrap justify-center gap-2">
                  {WORKSPACE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      onClick={() => applyTemplate(tpl)}
                      className="px-3 py-1 rounded-md bg-[#18221b] hover:bg-[#e05a2b] text-[#72f1b8] hover:text-white border-2 border-[#1e1a16] text-[10px] font-mono-data font-bold transition"
                    >
                      ⚡ {tpl.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: '0 0',
              minWidth: '100%',
              minHeight: '72vh',
            }}
            className="relative"
          >
            {/* Hayalet Önizleme */}
            {preview && (
              <div
                style={{
                  left: preview.x,
                  top: preview.y,
                  width: preview.w,
                  height: preview.h,
                  zIndex: 999,
                }}
                className="absolute bg-[#fffbf2] rounded-xl border-2 border-dashed border-[#e05a2b] shadow-[6px_6px_0px_rgba(224,90,43,0.45)] flex flex-col overflow-visible"
              >
                <div className="absolute -top-12 left-0 right-0 flex items-center justify-between bg-[#18221b] text-[#72f1b8] border-2 border-[#1e1a16] px-3 py-1.5 rounded-lg retro-shadow-sm text-[11px] font-mono-data font-bold">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#f5b942] retro-blink" />
                    SAKLAYAYIM MI?
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreview(null)}
                      className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#2a382e] hover:bg-[#3a4d40] text-[#fffbf2] border border-white/20"
                    >
                      <X className="w-3 h-3" /> Hayır
                    </button>
                    <button
                      onClick={confirmPreview}
                      className="flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#e05a2b] hover:bg-[#ba441b] text-white border border-white/30"
                    >
                      <Check className="w-3 h-3" /> Sabitle
                    </button>
                  </div>
                </div>

                <div
                  onPointerDown={(e) => startDrag(e, preview, true)}
                  className="px-3 py-2 border-b-2 border-dashed border-[#e05a2b]/60 retro-stripes flex items-center justify-between cursor-grab active:cursor-grabbing select-none rounded-t-xl"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-3 h-3 rounded-xs border border-[#1e1a16] shrink-0"
                      style={{ backgroundColor: preview.accent }}
                    />
                    <span className="font-bold text-sm text-[#1e1a16] truncate">{preview.title}</span>
                  </div>
                  <span className="text-[10px] font-mono-data font-bold px-1.5 py-0.5 rounded bg-[#e05a2b] text-white border border-[#1e1a16] shrink-0">
                    {TYPE_LABELS[preview.type] || preview.type.toUpperCase()}
                  </span>
                </div>

                <div className="p-3 flex-1 overflow-auto">
                  <WidgetRenderer widget={preview} onSound={sfx} />
                </div>
              </div>
            )}

            {/* Sabitlenmiş Widget'lar */}
            {visibleWidgets.map((w) => {
              const isMax = maximizedId === w.id;
              return (
                <div
                  key={w.id}
                  onPointerDown={() => bringToFront(w.id)}
                  style={
                    isMax
                      ? { left: 16, top: 16, width: 'calc(100% - 32px)', height: '72vh', zIndex: 1000 }
                      : {
                          left: w.x,
                          top: w.y,
                          width: w.w,
                          height: w.collapsed ? 48 : w.h,
                          zIndex: w.zIndex || 1,
                        }
                  }
                  className={`absolute bg-[#fffbf2] rounded-xl border-2 border-[#1e1a16] retro-shadow hover:shadow-[6px_6px_0px_#1e1a16] transition-shadow flex flex-col overflow-hidden ${
                    w.locked ? 'ring-2 ring-[#e0a422] ring-offset-1' : ''
                  }`}
                >
                  {/* Pencere Başlık Çubuğu */}
                  <div
                    onPointerDown={(e) => startDrag(e, w)}
                    className={`px-2.5 py-1.5 bg-[#f4ecdc] border-b-2 border-[#1e1a16] retro-stripes flex items-center justify-between gap-1.5 select-none shrink-0 ${
                      w.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1 relative">
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setAccentMenuId(accentMenuId === w.id ? null : w.id)}
                        className="w-3.5 h-3.5 rounded-sm border-2 border-[#1e1a16] shrink-0 hover:scale-110 transition"
                        style={{ backgroundColor: w.accent || '#e05a2b' }}
                        title="Renk değiştir"
                      />
                      {accentMenuId === w.id && (
                        <div
                          onPointerDown={(e) => e.stopPropagation()}
                          className="absolute left-0 top-6 bg-[#fffbf2] border-2 border-[#1e1a16] retro-shadow-sm rounded-md p-1 flex gap-1 z-40"
                        >
                          {ACCENT_COLORS.map((c) => (
                            <button
                              key={c.value}
                              onClick={() => setWidgetAccent(w.id, c.value)}
                              className="w-4 h-4 rounded-xs border border-[#1e1a16] hover:scale-110"
                              style={{ backgroundColor: c.value }}
                              title={c.name}
                            />
                          ))}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs leading-tight text-[#1e1a16] truncate">
                          {w.title}
                        </div>
                        {!w.collapsed && w.subtitle && (
                          <div className="text-[9px] font-mono-data text-[#5e564c] truncate">
                            {w.subtitle}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Aksiyon Tuşları (Kopyala, Kilitle, Küçült, Büyüt, JSON, Düzenle, Sil) */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => duplicateWidget(w)}
                        className="p-1 rounded border border-[#1e1a16]/70 bg-[#fffbf2] hover:bg-[#e0a422]"
                        title="Kopyala"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => toggleFlag(w.id, 'locked')}
                        className={`p-1 rounded border border-[#1e1a16]/70 ${w.locked ? 'bg-[#e0a422] text-[#1e1a16]' : 'bg-[#fffbf2] hover:bg-[#e0a422]'}`}
                        title={w.locked ? 'Kilidi aç' : 'Kilitle'}
                      >
                        {w.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      </button>
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => toggleFlag(w.id, 'collapsed')}
                        className="p-1 rounded border border-[#1e1a16]/70 bg-[#fffbf2] hover:bg-[#e0a422]"
                        title={w.collapsed ? 'Aç' : 'Başlığa katla'}
                      >
                        <Minimize2 className="w-3 h-3" />
                      </button>
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setMaximizedId(isMax ? null : w.id)}
                        className={`p-1 rounded border border-[#1e1a16]/70 ${isMax ? 'bg-[#18221b] text-[#72f1b8]' : 'bg-[#fffbf2] hover:bg-[#e0a422]'}`}
                        title={isMax ? 'Normal boyut' : 'Odak büyüt'}
                      >
                        <Maximize2 className="w-3 h-3" />
                      </button>
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setInspectId(inspectId === w.id ? null : w.id)}
                        className={`p-1 rounded border border-[#1e1a16]/70 ${inspectId === w.id ? 'bg-[#18221b] text-[#72f1b8]' : 'bg-[#fffbf2] hover:bg-[#e0a422]'}`}
                        title="JSON & SHA-256 Denetle"
                      >
                        <Code2 className="w-3 h-3" />
                      </button>
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => {
                          setEditingId(editingId === w.id ? null : w.id);
                          setEditPrompt('');
                        }}
                        className={`p-1 rounded border border-[#1e1a16]/70 ${editingId === w.id ? 'bg-[#e05a2b] text-white' : 'bg-[#fffbf2] hover:bg-[#e0a422]'}`}
                        title="İyileştir / Değiştir"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                      </button>
                      <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => deleteWidget(w)}
                        className="p-1 rounded border border-[#1e1a16]/70 bg-[#fffbf2] hover:bg-[#e05a2b] hover:text-white"
                        title="Sil"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Gövde */}
                  {!w.collapsed && (
                    <>
                      {editingId === w.id && (
                        <div className="mx-3 mt-2 p-1 bg-[#ebe1ce] rounded-md border-2 border-[#1e1a16] flex items-center gap-1.5 shrink-0">
                          <input
                            type="text"
                            value={editPrompt}
                            onChange={(e) => setEditPrompt(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleRefine(w)}
                            placeholder="Değiştir (mavi yap, büyüt)"
                            className="flex-1 min-w-0 text-[11px] font-mono-data px-2 py-1 bg-[#fffbf2] border border-[#1e1a16] rounded-sm focus:outline-none"
                          />
                          <button
                            onClick={() => handleRefine(w)}
                            disabled={loading}
                            className="px-2 py-1 rounded-sm bg-[#e05a2b] hover:bg-[#ba441b] text-white border border-[#1e1a16] font-mono-data font-bold text-[10px] uppercase"
                          >
                            Uygula
                          </button>
                        </div>
                      )}

                      <div className="p-3 flex-1 overflow-auto min-h-0">
                        {inspectId === w.id ? (
                          <div className="h-full crt-screen rounded-md p-3 font-mono-data text-[10px] text-[#72f1b8] overflow-auto space-y-2">
                            <div className="flex items-center justify-between text-[#f5b942] border-b border-white/15 pb-1">
                              <span>SHA256:{w.hash || '—'}</span>
                              <button
                                onClick={() => copyWidgetJson(w)}
                                className="px-2 py-0.5 rounded bg-[#2a382e] hover:bg-[#e05a2b] text-white border border-white/25"
                              >
                                {copiedId === w.id ? 'KOPYALANDI!' : 'KOPYALA'}
                              </button>
                            </div>
                            <pre className="whitespace-pre-wrap leading-relaxed">
                              {JSON.stringify({ type: w.type, title: w.title, data: w.data }, null, 2)}
                            </pre>
                          </div>
                        ) : (
                          <WidgetRenderer
                            widget={w}
                            onSound={sfx}
                            onUpdateData={(newData) =>
                              updateActiveWidgets(
                                (prev) => prev.map((item) => (item.id === w.id ? { ...item, data: newData } : item)),
                                false
                              )
                            }
                          />
                        )}
                      </div>

                      {!isMax && !w.locked && (
                        <div
                          onPointerDown={(e) => startResize(e, w)}
                          className="w-5 h-5 absolute right-0.5 bottom-0.5 cursor-nwse-resize flex items-end justify-end p-1 text-[#7d7366] hover:text-[#e05a2b] select-none"
                          title="Boyutlandır"
                        >
                          <svg width="10" height="10" viewBox="0 0 10 10" className="stroke-current stroke-[1.8]">
                            <line x1="9" y1="2" x2="2" y2="9" />
                            <line x1="9" y1="6" x2="6" y2="9" />
                          </svg>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Retro Komut Satırı Alt Çubuğu */}
      <footer className="fixed bottom-4 left-0 right-0 px-4 z-30 pointer-events-none">
        <form
          onSubmit={handleCreate}
          className="pointer-events-auto max-w-2xl mx-auto bg-[#fffbf2] border-2 border-[#1e1a16] retro-shadow-lg rounded-xl p-2 pl-3 flex items-center gap-2"
        >
          <span className="font-mono-data font-bold text-sm text-[#e05a2b] select-none shrink-0">
            &gt;_
          </span>
          <input
            type="text"
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder="Bir araç iste: 'hesap makinesi', 'kronometre', 'şifre üret', 'Samsun hava'..."
            className="flex-1 min-w-0 bg-transparent text-sm font-mono-data text-[#1e1a16] placeholder:text-[#8c806d] focus:outline-none"
          />
          <button
            type="button"
            onClick={toggleVoice}
            className={`p-2 rounded-lg border-2 border-[#1e1a16] transition retro-btn ${
              listening ? 'bg-[#e05a2b] text-white animate-pulse' : 'bg-[#f4ecdc] text-[#1e1a16] hover:bg-[#e0a422]'
            }`}
            title="Sesle Söyle"
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="submit"
            disabled={loading || !intent.trim()}
            className="h-9 px-3.5 rounded-lg bg-[#e05a2b] hover:bg-[#ba441b] text-white border-2 border-[#1e1a16] flex items-center justify-center gap-1 font-mono-data font-bold text-xs uppercase disabled:opacity-40 retro-shadow-sm retro-btn shrink-0"
            title="Widget Oluştur"
          >
            <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">OLUŞTUR</span>
          </button>
        </form>
      </footer>

      {/* Modallar (21, 50) */}
      <CommandPaletteModal
        open={showCmdPalette}
        onClose={() => setShowCmdPalette(false)}
        onCreatePrompt={createFromPrompt}
        onSelectTheme={setTheme}
        onApplyTemplate={applyTemplate}
        onArrangeGrid={arrangeGrid}
        onArrangeCascade={arrangeCascade}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        onExport={handleExport}
        onOpenCatalog={() => setShowCatalog(true)}
        soundEnabled={soundEnabled}
      />

      <FeatureCatalogModal
        open={showCatalog}
        onClose={() => setShowCatalog(false)}
        onCreatePrompt={createFromPrompt}
      />
    </div>
  );
}
