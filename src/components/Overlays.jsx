import React, { useMemo, useState } from 'react';
import {
  X,
  Search,
  CheckCircle2,
  Sparkles,
  LayoutGrid,
  Layers,
  Palette,
  Volume2,
  Download,
  Terminal,
  Plus,
} from 'lucide-react';
import { FEATURES_LIST, THEMES, WORKSPACE_TEMPLATES } from '../features';

/* -------------------------------------------------------------------------- */
/*                      21. COMMAND PALETTE (CTRL+K)                          */
/* -------------------------------------------------------------------------- */
export function CommandPaletteModal({
  open,
  onClose,
  onCreatePrompt,
  onSelectTheme,
  onApplyTemplate,
  onArrangeGrid,
  onArrangeCascade,
  onToggleSound,
  onExport,
  onOpenCatalog,
  soundEnabled,
}) {
  const [query, setQuery] = useState('');

  const items = useMemo(() => {
    const base = [
      { group: 'Yeni Widget', label: 'Hesap Makinesi Ekle', action: () => onCreatePrompt('Hesap makinesi'), icon: Plus },
      { group: 'Yeni Widget', label: 'Kronometre & Tur Sayacı Ekle', action: () => onCreatePrompt('Kronometre aç'), icon: Plus },
      { group: 'Yeni Widget', label: 'Birim Dönüştürücü Ekle', action: () => onCreatePrompt('Birim dönüştürücü'), icon: Plus },
      { group: 'Yeni Widget', label: 'Ruh Hali Takibi Ekle', action: () => onCreatePrompt('Ruh hali takibi'), icon: Plus },
      { group: 'Yeni Widget', label: '4-7-8 Nefes Egzersizi Ekle', action: () => onCreatePrompt('Nefes egzersizi'), icon: Plus },
      { group: 'Yeni Widget', label: 'Şifre Üretici Ekle', action: () => onCreatePrompt('Şifre üretici'), icon: Plus },
      { group: 'Yeni Widget', label: 'Zar & Yazı-Tura Ekle', action: () => onCreatePrompt('Zar at'), icon: Plus },
      { group: 'Yeni Widget', label: 'Retro Renk Paleti Ekle', action: () => onCreatePrompt('Renk paleti üret'), icon: Plus },
      { group: 'Yeni Widget', label: 'Günün Alıntısı Ekle', action: () => onCreatePrompt('İlham verici alıntı'), icon: Plus },
      { group: 'Yeni Widget', label: 'Samsun Hava Durumu Ekle', action: () => onCreatePrompt('Samsun hava durumu'), icon: Plus },
      { group: 'Yeni Widget', label: 'USD / TRY Kur Çevirici Ekle', action: () => onCreatePrompt('Dolar kaç TL'), icon: Plus },
      { group: 'Yeni Widget', label: '25 dk Pomodoro Ekle', action: () => onCreatePrompt('25 dk pomodoro kur'), icon: Plus },
      { group: 'Yeni Widget', label: 'Su Takibi Ekle', action: () => onCreatePrompt('8 bardak su takibi'), icon: Plus },
      { group: 'Yeni Widget', label: 'İstanbul Saati Ekle', action: () => onCreatePrompt('İstanbul saati'), icon: Plus },
      { group: 'Yeni Widget', label: 'Yapılacaklar Listesi Ekle', action: () => onCreatePrompt('Yapılacaklar listesi'), icon: Plus },
      { group: 'Yeni Widget', label: 'Haftalık Grafik Ekle', action: () => onCreatePrompt('Haftalık çalışma grafiği'), icon: Plus },
      { group: 'Düzen & Sistem', label: 'Otomatik Izgaraya Diz', action: onArrangeGrid, icon: LayoutGrid },
      { group: 'Düzen & Sistem', label: 'Kompakt Duvar (Çakışmasız) Diz', action: onArrangeCascade, icon: Layers },
      { group: 'Düzen & Sistem', label: `Retro Ses Efektleri: ${soundEnabled ? 'AÇIK' : 'KAPALI'}`, action: onToggleSound, icon: Volume2 },
      { group: 'Düzen & Sistem', label: 'Tuvali JSON Olarak Yedekle', action: onExport, icon: Download },
      { group: 'Düzen & Sistem', label: '50 Özellik Kataloğunu Aç', action: onOpenCatalog, icon: Sparkles },
      ...THEMES.map((t) => ({
        group: 'Tema',
        label: `Tema: ${t.name}`,
        action: () => onSelectTheme(t.id),
        icon: Palette,
      })),
      ...WORKSPACE_TEMPLATES.map((tpl) => ({
        group: 'Hazır Şablon',
        label: `Şablon Yükle: ${tpl.name}`,
        action: () => onApplyTemplate(tpl),
        icon: Terminal,
      })),
    ];

    const q = query.trim().toLocaleLowerCase('tr-TR');
    if (!q) return base;
    return base.filter(
      (it) =>
        it.label.toLocaleLowerCase('tr-TR').includes(q) ||
        it.group.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [query, soundEnabled, onCreatePrompt, onSelectTheme, onApplyTemplate, onArrangeGrid, onArrangeCascade, onToggleSound, onExport, onOpenCatalog]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1e1a16]/55 backdrop-blur-[2px] flex items-start justify-center pt-[10vh] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#fffbf2] border-2 border-[#1e1a16] retro-shadow-lg rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-9 px-3 bg-[#18221b] border-b-2 border-[#1e1a16] flex items-center justify-between text-[#72f1b8] text-[11px] font-mono-data font-bold">
          <span>KOMUT PALETİ // CTRL+K</span>
          <button onClick={onClose} className="hover:text-[#f5b942]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 border-b-2 border-[#1e1a16] bg-[#f4ecdc] flex items-center gap-2">
          <Search className="w-4 h-4 text-[#5e564c]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Widget, tema, şablon veya komut ara..."
            className="flex-1 bg-transparent font-mono-data text-sm focus:outline-none"
          />
        </div>

        <div className="max-h-80 overflow-auto p-2 space-y-1">
          {items.map((it, idx) => {
            const Icon = it.icon;
            return (
              <button
                key={idx}
                onClick={() => {
                  it.action();
                  onClose();
                  setQuery('');
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md hover:bg-[#f4ecdc] border border-transparent hover:border-[#1e1a16] text-left transition"
              >
                <span className="flex items-center gap-2.5 text-xs font-bold text-[#1e1a16]">
                  <Icon className="w-3.5 h-3.5 text-[#e05a2b]" />
                  {it.label}
                </span>
                <span className="text-[10px] font-mono-data font-semibold px-1.5 py-0.5 rounded bg-[#ebe1ce] border border-[#1e1a16]/40 text-[#5e564c]">
                  {it.group}
                </span>
              </button>
            );
          })}
          {items.length === 0 && (
            <div className="text-xs font-mono-data text-center text-[#5e564c] py-6">
              Sonuç bulunamadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                       50. FEATURE CATALOG MODAL                            */
/* -------------------------------------------------------------------------- */
export function FeatureCatalogModal({ open, onClose, onCreatePrompt }) {
  const [cat, setCat] = useState('Tümü');
  const [search, setSearch] = useState('');

  const categories = ['Tümü', 'Tuval', 'Görünüm', 'Kontrol', 'Widget+', 'Yeni Araç'];

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return FEATURES_LIST.filter((f) => {
      const catOk = cat === 'Tümü' || f.category === cat;
      const qOk =
        !q ||
        f.title.toLocaleLowerCase('tr-TR').includes(q) ||
        f.desc.toLocaleLowerCase('tr-TR').includes(q) ||
        String(f.id) === q;
      return catOk && qOk;
    });
  }, [cat, search]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1e1a16]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] bg-[#fffbf2] border-2 border-[#1e1a16] retro-shadow-lg rounded-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-11 px-4 bg-[#e05a2b] border-b-2 border-[#1e1a16] flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-2 font-mono-data font-bold text-xs tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>izlikAI // OS — 50 ÖZELLİK KATALOĞU</span>
            <span className="px-1.5 py-0.5 rounded bg-[#18221b] text-[#72f1b8] border border-white/30 text-[10px]">
              {FEATURES_LIST.length} / 50 AKTİF
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded bg-[#1e1a16] text-white hover:bg-[#fffbf2] hover:text-[#1e1a16]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="p-3 bg-[#f4ecdc] border-b-2 border-[#1e1a16] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-2.5 py-1 rounded-md border-2 border-[#1e1a16] text-[11px] font-mono-data font-bold retro-btn ${
                  cat === c ? 'bg-[#18221b] text-[#72f1b8]' : 'bg-[#fffbf2] text-[#1e1a16]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-md px-2.5 py-1">
            <Search className="w-3.5 h-3.5 text-[#5e564c]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Özellik ara..."
              className="text-xs font-mono-data bg-transparent focus:outline-none w-40"
            />
          </div>
        </div>

        {/* Grid of 50 features */}
        <div className="p-4 overflow-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filtered.map((f) => (
            <div
              key={f.id}
              className="bg-[#fffbf2] border-2 border-[#1e1a16] rounded-lg p-3 retro-shadow-sm flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono-data font-bold px-1.5 py-0.5 rounded bg-[#18221b] text-[#f5b942]">
                    #{String(f.id).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] font-mono-data font-bold uppercase px-1.5 py-0.5 rounded bg-[#f4ecdc] border border-[#1e1a16]/40 text-[#5e564c]">
                    {f.category}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#1e1a16] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2a7f62] shrink-0" />
                  <span>{f.title}</span>
                </div>
                <p className="text-[11px] text-[#5e564c] leading-snug mt-1">{f.desc}</p>
              </div>
              {f.prompt && (
                <button
                  onClick={() => {
                    onCreatePrompt(f.prompt);
                    onClose();
                  }}
                  className="self-start px-2.5 py-1 rounded bg-[#e05a2b] text-white text-[10px] font-mono-data font-bold border border-[#1e1a16] retro-btn"
                >
                  + Tuvale Ekle
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
