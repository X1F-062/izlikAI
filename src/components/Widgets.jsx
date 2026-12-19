import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Minus,
  Wind,
  Droplets,
  RefreshCw,
  ArrowLeftRight,
  Thermometer,
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Trash2,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
} from 'lucide-react';
import {
  CalculatorWidget,
  StopwatchWidget,
  ConverterWidget,
  MoodWidget,
  BreathWidget,
  PasswordWidget,
  DiceWidget,
  PaletteWidget,
  QuoteWidget,
} from './ExtraWidgets';

export function WidgetRenderer({ widget, onUpdateData, onSound }) {
  const { type, data = {}, accent = '#e05a2b' } = widget;

  switch (type) {
    case 'countdown':
      return <CountdownWidget data={data} accent={accent} />;
    case 'pomodoro':
      return <PomodoroWidget data={data} accent={accent} onSound={onSound} />;
    case 'todo':
      return <TodoWidget data={data} accent={accent} onUpdateData={onUpdateData} />;
    case 'habit':
      return <HabitWidget data={data} accent={accent} onUpdateData={onUpdateData} />;
    case 'weather':
      return <LiveWeatherWidget data={data} accent={accent} />;
    case 'currency':
      return <LiveCurrencyWidget data={data} accent={accent} onUpdateData={onUpdateData} />;
    case 'clock':
      return <ClockWidget data={data} accent={accent} />;
    case 'note':
      return <NoteWidget data={data} accent={accent} onUpdateData={onUpdateData} />;
    case 'link':
      return <LinkWidget data={data} accent={accent} onUpdateData={onUpdateData} />;
    case 'chart':
      return <ChartWidget data={data} accent={accent} onUpdateData={onUpdateData} />;
    case 'calculator':
      return <CalculatorWidget data={data} accent={accent} onUpdateData={onUpdateData} onSound={onSound} />;
    case 'stopwatch':
      return <StopwatchWidget data={data} accent={accent} onUpdateData={onUpdateData} onSound={onSound} />;
    case 'converter':
      return <ConverterWidget data={data} accent={accent} />;
    case 'mood':
      return <MoodWidget data={data} onUpdateData={onUpdateData} onSound={onSound} />;
    case 'breath':
      return <BreathWidget data={data} accent={accent} onSound={onSound} />;
    case 'password':
      return <PasswordWidget data={data} accent={accent} onSound={onSound} />;
    case 'dice':
      return <DiceWidget data={data} accent={accent} onUpdateData={onUpdateData} onSound={onSound} />;
    case 'palette':
      return <PaletteWidget data={data} onUpdateData={onUpdateData} onSound={onSound} />;
    case 'quote':
      return <QuoteWidget data={data} accent={accent} onUpdateData={onUpdateData} onSound={onSound} />;
    default:
      return <div className="text-xs font-mono-data text-[#5e564c]">Desteklenmeyen bileşen</div>;
  }
}

/* -------------------------------------------------------------------------- */
/*                               COUNTDOWN                                    */
/* -------------------------------------------------------------------------- */
function CountdownWidget({ data, accent }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const targetMs = new Date(data.target || '2027-01-15T09:00:00').getTime();
  const safeTarget = Number.isNaN(targetMs) ? Date.now() + 86400000 : targetMs;
  const diff = Math.max(safeTarget - now, 0);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const mins = Math.floor((diff / 60000) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  const showProgress = data.showProgress !== false;
  const startMs = data.start ? new Date(data.start).getTime() : safeTarget - 30 * 86400000;
  const safeStart = Number.isNaN(startMs) ? safeTarget - 30 * 86400000 : startMs;
  const progress = Math.min(
    Math.max(((now - safeStart) / Math.max(safeTarget - safeStart, 1)) * 100, 0),
    100
  );

  const targetDateLabel = new Date(safeTarget).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col justify-between h-full gap-3">
      {/* Flip-clock style cards */}
      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          { label: 'GÜN', val: days },
          { label: 'SAAT', val: hours },
          { label: 'DK', val: mins },
          { label: 'SN', val: secs },
        ].map((u) => (
          <div
            key={u.label}
            className="relative bg-[#18221b] border-2 border-[#1e1a16] rounded-lg py-2.5 px-1 retro-shadow-sm overflow-hidden"
          >
            {/* Horizontal flip hinge line */}
            <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-black/50 z-10 pointer-events-none" />
            <div
              className="text-2xl font-mono-data font-bold leading-none tabular-nums"
              style={{ color: u.label === 'SN' ? '#f5b942' : '#fffbf2' }}
            >
              {String(u.val).padStart(2, '0')}
            </div>
            <div className="text-[9px] font-mono-data font-semibold tracking-widest text-[#9aa89d] mt-1.5">
              {u.label}
            </div>
          </div>
        ))}
      </div>

      {/* Progress meter */}
      {showProgress && (
        <div className="bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-lg p-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono-data font-semibold uppercase">
            <span className="text-[#5e564c]">HEDEF: {targetDateLabel}</span>
            <span
              className="px-1.5 py-0.5 rounded border border-[#1e1a16] text-white"
              style={{ backgroundColor: accent }}
            >
              %{progress.toFixed(1)}
            </span>
          </div>
          <div className="w-full h-3 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-sm overflow-hidden">
            <div
              className="h-full retro-progress-stripes transition-all duration-500"
              style={{ width: `${Math.max(progress, 2)}%`, backgroundColor: accent }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                POMODORO                                    */
/* -------------------------------------------------------------------------- */
function PomodoroWidget({ data, accent, onSound }) {
  const focusSec = (Number(data.focusMinutes) || 25) * 60;
  const breakSec = (Number(data.breakMinutes) || 5) * 60;
  const [mode, setMode] = useState('focus');
  const [remaining, setRemaining] = useState(focusSec);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    setRunning(false);
    setMode('focus');
    setRemaining(focusSec);
  }, [focusSec]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          onSound?.('chime');
          if (mode === 'focus') {
            setSessions((s) => s + 1);
            setMode('break');
            return breakSec;
          }
          setMode('focus');
          return focusSec;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, focusSec, breakSec, onSound]);

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const total = mode === 'focus' ? focusSec : breakSec;
  const ratio = Math.max(0, Math.min(1, remaining / Math.max(total, 1)));
  const activeColor = mode === 'focus' ? accent : '#2a7f62';

  // Circular gauge math
  const size = 128;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="flex flex-col items-center justify-between h-full gap-2">
      {/* Mode toggle */}
      <div className="flex gap-1.5 w-full">
        <button
          onClick={() => {
            setRunning(false);
            setMode('focus');
            setRemaining(focusSec);
          }}
          className={`flex-1 py-1 rounded-md text-[11px] font-mono-data font-semibold uppercase border-2 border-[#1e1a16] retro-btn ${
            mode === 'focus' ? 'text-white retro-shadow-sm' : 'bg-[#f4ecdc] text-[#5e564c]'
          }`}
          style={mode === 'focus' ? { backgroundColor: accent } : undefined}
        >
          ODAK · {Math.round(focusSec / 60)}dk
        </button>
        <button
          onClick={() => {
            setRunning(false);
            setMode('break');
            setRemaining(breakSec);
          }}
          className={`flex-1 py-1 rounded-md text-[11px] font-mono-data font-semibold uppercase border-2 border-[#1e1a16] retro-btn ${
            mode === 'break' ? 'bg-[#2a7f62] text-white retro-shadow-sm' : 'bg-[#f4ecdc] text-[#5e564c]'
          }`}
        >
          MOLA · {Math.round(breakSec / 60)}dk
        </button>
      </div>

      {/* Circular gauge */}
      <div className="relative flex items-center justify-center my-0.5">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          {/* Dial ticks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = size / 2 + Math.cos(angle) * 60;
            const y1 = size / 2 + Math.sin(angle) * 60;
            const x2 = size / 2 + Math.cos(angle) * 56;
            const y2 = size / 2 + Math.sin(angle) * 56;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#1e1a16"
                strokeWidth={i % 3 === 0 ? 2.5 : 1.5}
              />
            );
          })}
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="#18221b"
            stroke="#1e1a16"
            strokeWidth="3"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - 6}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="8"
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius - 6}
            fill="none"
            stroke={activeColor}
            strokeWidth="8"
            strokeDasharray={2 * Math.PI * (radius - 6)}
            strokeDashoffset={2 * Math.PI * (radius - 6) * (1 - ratio)}
            strokeLinecap="butt"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-2xl font-mono-data font-bold tracking-tight tabular-nums"
            style={{ color: running ? '#72f1b8' : '#fffbf2' }}
          >
            {mins}:{secs}
          </span>
          <span className="text-[9px] font-mono-data uppercase tracking-widest text-[#9aa89d]">
            {running ? (mode === 'focus' ? 'ÇALIŞIYOR' : 'DİNLENİYOR') : 'HAZIR'}
          </span>
        </div>
        {/* Hidden reference to dashOffset to avoid unused var */}
        <span className="sr-only">{Math.round(dashOffset)}</span>
      </div>

      {/* Controls + session dots */}
      <div className="flex items-center justify-between w-full gap-2">
        <div className="flex items-center gap-1" title={`Tamamlanan oturum: ${sessions}`}>
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="w-2.5 h-2.5 rounded-sm border border-[#1e1a16]"
              style={{
                backgroundColor: idx < sessions % 4 || (sessions >= 4 && sessions % 4 === 0) ? accent : '#e5d8c1',
              }}
            />
          ))}
          <span className="text-[10px] font-mono-data text-[#5e564c] ml-1">{sessions}×</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setRunning((r) => !r)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border-2 border-[#1e1a16] text-[11px] font-mono-data font-bold uppercase text-white retro-shadow-sm retro-btn"
            style={{ backgroundColor: running ? '#1e1a16' : activeColor }}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? 'DUR' : 'BAŞLAT'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setRemaining(mode === 'focus' ? focusSec : breakSec);
            }}
            className="p-1.5 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] text-[#1e1a16] retro-shadow-sm retro-btn"
            title="Sıfırla"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  TODO                                      */
/* -------------------------------------------------------------------------- */
function TodoWidget({ data, accent, onUpdateData }) {
  const items = Array.isArray(data.items) ? data.items : [];
  const [newTask, setNewTask] = useState('');

  const doneCount = items.filter((it) => it.done).length;
  const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  const toggle = (idx) => {
    if (!onUpdateData) return;
    onUpdateData({
      ...data,
      items: items.map((it, i) => (i === idx ? { ...it, done: !it.done } : it)),
    });
  };

  const remove = (idx) => {
    if (!onUpdateData) return;
    onUpdateData({
      ...data,
      items: items.filter((_, i) => i !== idx),
    });
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim() || !onUpdateData) return;
    onUpdateData({
      ...data,
      items: [...items, { text: newTask.trim(), done: false }],
    });
    setNewTask('');
  };

  return (
    <div className="flex flex-col h-full justify-between gap-2">
      {/* Progress header */}
      <div className="bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-md p-2">
        <div className="flex justify-between text-[10px] font-mono-data font-bold uppercase mb-1">
          <span>
            {doneCount}/{items.length} TAMAMLANDI
          </span>
          <span style={{ color: pct === 100 ? '#2a7f62' : accent }}>%{pct}</span>
        </div>
        <div className="w-full h-2.5 bg-[#fffbf2] border border-[#1e1a16] rounded-sm overflow-hidden">
          <div
            className="h-full retro-progress-stripes transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: pct === 100 ? '#2a7f62' : accent }}
          />
        </div>
      </div>

      {/* Tasks */}
      <ul className="space-y-1.5 text-xs overflow-auto flex-1 pr-1">
        {items.map((it, i) => (
          <li
            key={i}
            className={`group/item flex items-center gap-2 py-1.5 px-2 rounded-md border border-[#1e1a16]/25 transition ${
              it.done ? 'bg-[#ebe1ce]/60' : 'bg-[#fffbf2] hover:bg-[#f4ecdc]'
            }`}
          >
            <button
              onClick={() => toggle(i)}
              className="w-4 h-4 rounded-sm border-2 border-[#1e1a16] flex items-center justify-center shrink-0 transition"
              style={{ backgroundColor: it.done ? accent : '#fffbf2' }}
              aria-label="Görevi işaretle"
            >
              {it.done && <Check className="w-3 h-3 text-white stroke-[3]" />}
            </button>
            <span
              onClick={() => toggle(i)}
              className={`flex-1 cursor-pointer select-none font-medium ${
                it.done ? 'line-through text-[#7d7366]' : 'text-[#1e1a16]'
              }`}
            >
              {it.text}
            </span>
            {onUpdateData && (
              <button
                onClick={() => remove(i)}
                className="opacity-40 hover:opacity-100 text-[#5e564c] hover:text-[#ba441b] transition p-0.5"
                title="Görevi sil"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </li>
        ))}
        {items.length === 0 && (
          <li className="text-[11px] font-mono-data text-[#7d7366] text-center py-4">
            Liste boş — aşağıdan görev ekle.
          </li>
        )}
      </ul>

      {/* Add form */}
      {onUpdateData && (
        <form onSubmit={addTask} className="flex gap-1.5 pt-1">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Yeni görev yaz..."
            className="flex-1 text-xs font-mono-data px-2.5 py-1.5 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-md focus:outline-none placeholder:text-[#9c907c]"
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded-md border-2 border-[#1e1a16] text-white font-mono-data font-bold text-xs retro-shadow-sm retro-btn"
            style={{ backgroundColor: accent }}
            title="Ekle"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  HABIT                                     */
/* -------------------------------------------------------------------------- */
function HabitWidget({ data, accent, onUpdateData }) {
  const goal = Math.max(Number(data.goal) || 8, 1);
  const count = Math.max(Number(data.count) || 0, 0);
  const unit = data.unit || 'kez';
  const pct = Math.min(Math.round((count / goal) * 100), 100);
  const isWater = /su|bardak|litre/i.test(unit);
  const achieved = count >= goal;

  const updateCount = (delta) => {
    if (!onUpdateData) return;
    onUpdateData({ ...data, count: Math.max(0, Math.min(goal * 2, count + delta)) });
  };

  const segments = Array.from({ length: Math.min(goal, 12) });
  const r = 30;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex flex-col justify-between h-full gap-3">
      {/* Top visual ring + counter + controls */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative w-[72px] h-[72px] shrink-0">
            <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
              <circle cx="36" cy="36" r={r} fill="#f4ecdc" stroke="#1e1a16" strokeWidth="2" />
              <circle
                cx="36"
                cy="36"
                r={r - 5}
                fill="none"
                stroke="#dfd3be"
                strokeWidth="7"
              />
              <circle
                cx="36"
                cy="36"
                r={r - 5}
                fill="none"
                stroke={achieved ? '#2a7f62' : accent}
                strokeWidth="7"
                strokeDasharray={2 * Math.PI * (r - 5)}
                strokeDashoffset={2 * Math.PI * (r - 5) * (1 - pct / 100)}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-mono-data text-xs font-bold">
              %{pct}
            </div>
            <span className="sr-only">{Math.round(circ)}</span>
          </div>

          <div>
            <div className="flex items-baseline gap-1">
              <span
                className="text-3xl font-mono-data font-bold leading-none tabular-nums"
                style={{ color: achieved ? '#2a7f62' : accent }}
              >
                {count}
              </span>
              <span className="text-xs font-mono-data text-[#5e564c]">
                / {goal} {unit}
              </span>
            </div>
            <div className="mt-1">
              {achieved ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#2a7f62] text-white text-[10px] font-mono-data font-bold border border-[#1e1a16]">
                  <Check className="w-3 h-3" /> HEDEF TAMAM
                </span>
              ) : (
                <span className="text-[10px] font-mono-data text-[#5e564c]">
                  {goal - count} {unit} kaldı
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <button
            onClick={() => updateCount(1)}
            className="w-8 h-8 rounded-md border-2 border-[#1e1a16] text-white flex items-center justify-center retro-shadow-sm retro-btn"
            style={{ backgroundColor: achieved ? '#2a7f62' : accent }}
            title="Artır"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
          <button
            onClick={() => updateCount(-1)}
            className="w-8 h-8 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] text-[#1e1a16] flex items-center justify-center retro-shadow-sm retro-btn"
            title="Azalt"
          >
            <Minus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Clickable retro meter tiles */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 p-2 bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-md">
        {segments.map((_, i) => {
          const active = i < count;
          return (
            <button
              key={i}
              onClick={() => onUpdateData && onUpdateData({ ...data, count: active && i === count - 1 ? i : i + 1 })}
              className="h-9 rounded-sm border-2 border-[#1e1a16] flex items-center justify-center transition-all retro-btn"
              style={{
                backgroundColor: active ? (achieved ? '#2a7f62' : accent) : '#fffbf2',
              }}
              title={`${i + 1} / ${goal}`}
            >
              {isWater ? (
                <Droplets
                  className={`w-3.5 h-3.5 ${active ? 'text-white fill-white/40' : 'text-[#9c907c]'}`}
                />
              ) : (
                <span className={`text-[10px] font-mono-data font-bold ${active ? 'text-white' : 'text-[#7d7366]'}`}>
                  {i + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 WEATHER                                    */
/* -------------------------------------------------------------------------- */
function getWeatherMeta(code, isDay) {
  if (code === 0) {
    return {
      label: isDay ? 'Açık Güneşli' : 'Açık Gece',
      Icon: isDay ? Sun : Moon,
      bg: isDay ? '#f5b942' : '#2e5ea8',
      fg: isDay ? '#1e1a16' : '#fffbf2',
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: code === 1 ? 'Az Bulutlu' : 'Parçalı Bulutlu',
      Icon: isDay ? CloudSun : CloudMoon,
      bg: '#f0cfa0',
      fg: '#1e1a16',
    };
  }
  if (code === 3) {
    return { label: 'Çok Bulutlu', Icon: Cloud, bg: '#cbd5e1', fg: '#1e1a16' };
  }
  if (code === 45 || code === 48) {
    return { label: 'Sisli', Icon: CloudFog, bg: '#d6d3cd', fg: '#1e1a16' };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Yağışlı', Icon: CloudRain, bg: '#6ea8d6', fg: '#1e1a16' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Karlı', Icon: CloudSnow, bg: '#dbeafe', fg: '#1e1a16' };
  }
  if (code >= 95) {
    return { label: 'Fırtınalı', Icon: CloudLightning, bg: '#8b4275', fg: '#fffbf2' };
  }
  return { label: 'Değişken', Icon: CloudSun, bg: '#e5d8c1', fg: '#1e1a16' };
}

function WeatherSparkline({ temps, currentHour, accent }) {
  if (!Array.isArray(temps) || temps.length < 4) return null;
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const range = Math.max(max - min, 1);
  const W = 280;
  const H = 50;
  const padX = 8;
  const padY = 8;

  const points = temps.map((t, i) => {
    const x = padX + (i / (temps.length - 1)) * (W - padX * 2);
    const y = H - padY - ((t - min) / range) * (H - padY * 2);
    return { x, y, t, i };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${H - 2} L${points[0].x.toFixed(1)},${H - 2} Z`;
  const activePt = points[Math.min(Math.max(currentHour, 0), points.length - 1)];

  return (
    <div className="bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-md px-2 pt-1.5 pb-1">
      <div className="flex justify-between text-[9px] font-mono-data font-bold text-[#5e564c] uppercase mb-0.5">
        <span>24S SICAKLIK EĞRİSİ</span>
        <span>
          {Math.round(min)}° / {Math.round(max)}°
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-11 overflow-visible">
        <path d={areaPath} fill={accent} fillOpacity="0.22" />
        <path d={linePath} fill="none" stroke={accent} strokeWidth="2.5" strokeLinejoin="round" />
        {activePt && (
          <g>
            <line
              x1={activePt.x}
              y1={0}
              x2={activePt.x}
              y2={H}
              stroke="#1e1a16"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <circle cx={activePt.x} cy={activePt.y} r="4" fill="#e05a2b" stroke="#1e1a16" strokeWidth="1.8" />
          </g>
        )}
      </svg>
      <div className="flex justify-between text-[9px] font-mono-data text-[#7d7366]">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
    </div>
  );
}

function LiveWeatherWidget({ data, accent }) {
  const city = data.city || 'İstanbul';
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errMsg, setErrMsg] = useState('');

  const loadWeather = useCallback(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    setStatus('loading');
    setErrMsg('');

    fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        city
      )}&count=1&language=tr&format=json`,
      { signal: controller.signal }
    )
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((geo) => {
        const place = geo?.results?.[0];
        if (!place) throw new Error(`"${city}" bulunamadı`);
        return fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&hourly=temperature_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`,
          { signal: controller.signal }
        )
          .then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          })
          .then((w) => {
            const currentHour = w?.current?.time ? new Date(w.current.time).getHours() : new Date().getHours();
            return {
              name: place.name,
              country: place.country_code || '',
              temp: Math.round(w.current.temperature_2m),
              feelsLike: Math.round(w.current.apparent_temperature),
              humidity: Math.round(w.current.relative_humidity_2m),
              wind: Math.round(w.current.wind_speed_10m),
              code: Number(w.current.weather_code ?? 0),
              isDay: w.current.is_day !== 0,
              min: Math.round(w?.daily?.temperature_2m_min?.[0] ?? w.current.temperature_2m),
              max: Math.round(w?.daily?.temperature_2m_max?.[0] ?? w.current.temperature_2m),
              hourly: w?.hourly?.temperature_2m || [],
              currentHour: Number.isNaN(currentHour) ? 12 : currentHour,
            };
          });
      })
      .then((res) => {
        clearTimeout(timer);
        setWeather(res);
        setStatus('ok');
      })
      .catch((err) => {
        clearTimeout(timer);
        setErrMsg(err.name === 'AbortError' ? 'Bağlantı zaman aşımına uğradı' : err.message || 'Veri alınamadı');
        setStatus('error');
      });

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [city]);

  useEffect(() => {
    return loadWeather();
  }, [loadWeather]);

  if (status === 'loading') {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 text-xs font-mono-data text-[#5e564c]">
        <RefreshCw className="w-5 h-5 animate-spin" style={{ color: accent }} />
        <span>{city} verisi alınıyor...</span>
      </div>
    );
  }

  if (status === 'error' || !weather) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-2 text-center px-3">
        <AlertTriangle className="w-5 h-5 text-[#e05a2b]" />
        <div className="text-xs font-mono-data text-[#1e1a16]">{errMsg || `${city} için veri alınamadı.`}</div>
        <button
          onClick={loadWeather}
          className="px-3 py-1 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] text-[11px] font-mono-data font-bold retro-shadow-sm retro-btn flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" /> Tekrar Dene
        </button>
      </div>
    );
  }

  const meta = getWeatherMeta(weather.code, weather.isDay);
  const WeatherIcon = meta.Icon;

  return (
    <div className="flex flex-col justify-between h-full gap-2.5">
      {/* Main hero row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-lg border-2 border-[#1e1a16] retro-shadow-sm flex items-center justify-center shrink-0"
            style={{ backgroundColor: meta.bg, color: meta.fg }}
          >
            <WeatherIcon className="w-8 h-8 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-4xl font-mono-data font-bold leading-none tabular-nums" style={{ color: accent }}>
              {weather.temp}°C
            </div>
            <div className="text-[11px] font-mono-data font-semibold text-[#1e1a16] mt-1">
              {meta.label}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded border-2 border-[#1e1a16] bg-[#18221b] text-[#72f1b8] text-[11px] font-mono-data font-bold">
            {weather.name}
            {weather.country ? `, ${weather.country}` : ''}
          </div>
          <div className="flex items-center justify-end gap-1 text-[10px] font-mono-data text-[#5e564c] mt-1">
            <Thermometer className="w-3 h-3" /> Hissedilen {weather.feelsLike}°
          </div>
        </div>
      </div>

      {/* Hourly temperature curve */}
      <WeatherSparkline temps={weather.hourly} currentHour={weather.currentHour} accent={accent} />

      {/* Metric gauges */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-[#fffbf2] border-2 border-[#1e1a16] rounded-md p-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono-data font-semibold mb-1">
            <span className="flex items-center gap-1 text-[#5e564c]">
              <Droplets className="w-3 h-3 text-[#2e5ea8]" /> NEM
            </span>
            <span>%{weather.humidity}</span>
          </div>
          <div className="w-full h-2 bg-[#ebe1ce] border border-[#1e1a16] rounded-xs overflow-hidden">
            <div
              className="h-full bg-[#2e5ea8] transition-all"
              style={{ width: `${Math.min(Math.max(weather.humidity, 0), 100)}%` }}
            />
          </div>
        </div>
        <div className="bg-[#fffbf2] border-2 border-[#1e1a16] rounded-md p-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono-data font-semibold mb-1">
            <span className="flex items-center gap-1 text-[#5e564c]">
              <Wind className="w-3 h-3 text-[#2a7f62]" /> RÜZGÂR
            </span>
            <span>{weather.wind} km/s</span>
          </div>
          <div className="w-full h-2 bg-[#ebe1ce] border border-[#1e1a16] rounded-xs overflow-hidden">
            <div
              className="h-full bg-[#2a7f62] transition-all"
              style={{ width: `${Math.min(Math.max((weather.wind / 60) * 100, 6), 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 CURRENCY                                   */
/* -------------------------------------------------------------------------- */
function RateSparkline({ points, color }) {
  if (!Array.isArray(points) || points.length < 2) return null;
  const vals = points.map((p) => p.rate);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = Math.max(max - min, 0.0001);
  const W = 260;
  const H = 40;
  const pad = 4;

  const coords = points.map((p, i) => {
    const x = pad + (i / (points.length - 1)) * (W - pad * 2);
    const y = H - pad - ((p.rate - min) / range) * (H - pad * 2);
    return { x, y };
  });

  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `${line} L${coords[coords.length - 1].x.toFixed(1)},${H} L${coords[0].x.toFixed(1)},${H} Z`;
  const last = coords[coords.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-9 overflow-visible">
      <path d={area} fill={color} fillOpacity="0.22" />
      <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="3.5" fill={color} stroke="#1e1a16" strokeWidth="1.5" />
    </svg>
  );
}

function LiveCurrencyWidget({ data, accent, onUpdateData }) {
  const initialBase = (data.base || 'USD').toUpperCase();
  const initialTarget = (data.target || 'TRY').toUpperCase();
  const [base, setBase] = useState(initialBase);
  const [target, setTarget] = useState(initialTarget);
  const [amount, setAmount] = useState(Number(data.amount) || 1);
  const [rate, setRate] = useState(null);
  const [history, setHistory] = useState([]);
  const [rateDate, setRateDate] = useState('');
  const [source, setSource] = useState('');
  const [status, setStatus] = useState('loading');
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    setBase((data.base || 'USD').toUpperCase());
    setTarget((data.target || 'TRY').toUpperCase());
    if (data.amount) setAmount(Number(data.amount) || 1);
  }, [data.base, data.target, data.amount]);

  const fetchRate = useCallback(() => {
    if (base === target) {
      setRate(1);
      setHistory([]);
      setRateDate('1:1');
      setSource('Sabit');
      setStatus('ok');
      return () => {};
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    setStatus('loading');
    setErrMsg('');

    const end = new Date();
    const start = new Date(end.getTime() - 10 * 86400000);
    const fmt = (d) => d.toISOString().slice(0, 10);

    const loadPrimary = async () => {
      const res = await fetch(
        `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(base)}&symbols=${encodeURIComponent(target)}`,
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const val = json?.rates?.[target];
      if (!val) throw new Error('Kur bulunamadı');
      return { val, date: json.date || fmt(end), src: 'Frankfurter' };
    };

    const loadBackup = async () => {
      const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const val = json?.rates?.[target];
      if (!val) throw new Error('Yedek API kuru bulamadı');
      return { val, date: (json.time_last_update_utc || '').slice(5, 16), src: 'ExchangeRate API' };
    };

    loadPrimary()
      .catch(() => loadBackup())
      .then(({ val, date, src }) => {
        clearTimeout(timer);
        setRate(val);
        setRateDate(date);
        setSource(src);
        setStatus('ok');

        // Fetch 7-day sparkline asynchronously (non-blocking)
        fetch(
          `https://api.frankfurter.dev/v1/${fmt(start)}..${fmt(end)}?base=${encodeURIComponent(
            base
          )}&symbols=${encodeURIComponent(target)}`
        )
          .then((r) => (r.ok ? r.json() : null))
          .then((hist) => {
            if (!hist?.rates) return;
            const pts = Object.entries(hist.rates)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([d, obj]) => ({ date: d, rate: Number(obj?.[target]) }))
              .filter((p) => Number.isFinite(p.rate));
            setHistory(pts);
          })
          .catch(() => setHistory([]));
      })
      .catch((err) => {
        clearTimeout(timer);
        setErrMsg(err.name === 'AbortError' ? 'Zaman aşımı (10 sn)' : 'Kur servisine ulaşılamadı');
        setStatus('error');
      });

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [base, target]);

  useEffect(() => {
    return fetchRate();
  }, [fetchRate]);

  const swap = () => {
    const nextBase = target;
    const nextTarget = base;
    setBase(nextBase);
    setTarget(nextTarget);
    if (onUpdateData) {
      onUpdateData({ ...data, base: nextBase, target: nextTarget, amount });
    }
  };

  const deltaPct = useMemo(() => {
    if (history.length < 2) return null;
    const first = history[0].rate;
    const last = history[history.length - 1].rate;
    if (!first) return null;
    return ((last - first) / first) * 100;
  }, [history]);

  const converted = rate ? amount * rate : 0;

  return (
    <div className="flex flex-col justify-between h-full gap-2">
      {/* Input + swap row */}
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          min="0"
          step="any"
          value={amount}
          onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
          className="w-24 px-2 py-1.5 rounded-md bg-[#fffbf2] border-2 border-[#1e1a16] font-mono-data text-sm font-bold focus:outline-none tabular-nums"
        />
        <span className="px-2 py-1.5 rounded-md bg-[#f4ecdc] border-2 border-[#1e1a16] font-mono-data text-xs font-bold">
          {base}
        </span>
        <button
          onClick={swap}
          className="p-1.5 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2] hover:bg-[#e0a422] text-[#1e1a16] retro-shadow-sm retro-btn"
          title="Para birimlerini çevir"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
        </button>
        <span className="px-2 py-1.5 rounded-md bg-[#f4ecdc] border-2 border-[#1e1a16] font-mono-data text-xs font-bold">
          {target}
        </span>
      </div>

      {/* Quick amount chips */}
      <div className="flex gap-1">
        {[1, 10, 100, 1000].map((v) => (
          <button
            key={v}
            onClick={() => setAmount(v)}
            className={`flex-1 py-0.5 rounded-sm border border-[#1e1a16] text-[10px] font-mono-data font-bold transition ${
              amount === v ? 'text-white' : 'bg-[#f4ecdc] text-[#5e564c] hover:bg-[#ebe1ce]'
            }`}
            style={amount === v ? { backgroundColor: accent } : undefined}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Retro LCD readout */}
      <div className="crt-screen rounded-md px-3 py-2.5 flex items-center justify-between gap-2">
        {status === 'loading' ? (
          <div className="flex items-center gap-2 text-[#f5b942] font-mono-data text-xs">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>KUR ALINIYOR...</span>
          </div>
        ) : status === 'error' ? (
          <div className="flex items-center justify-between w-full gap-2">
            <span className="text-[#ff8f70] font-mono-data text-[11px]">{errMsg}</span>
            <button
              onClick={fetchRate}
              className="px-2 py-0.5 rounded bg-[#e05a2b] text-white font-mono-data text-[10px] font-bold border border-white/30"
            >
              TEKRAR
            </button>
          </div>
        ) : (
          <div className="w-full">
            <div className="text-[10px] font-mono-data text-[#9aa89d] uppercase tracking-wider flex justify-between">
              <span>
                1 {base} = {rate.toFixed(4)} {target}
              </span>
              <button
                onClick={fetchRate}
                className="hover:text-[#72f1b8] transition"
                title="Kuru yenile"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
            <div className="text-2xl font-mono-data font-bold text-[#72f1b8] tabular-nums leading-tight mt-0.5 truncate">
              {converted.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
              <span className="text-sm text-[#f5b942]">{target}</span>
            </div>
          </div>
        )}
      </div>

      {/* 7-day trend chart */}
      <div className="bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-md px-2 py-1.5">
        <div className="flex items-center justify-between text-[9px] font-mono-data font-bold mb-0.5">
          <span className="text-[#5e564c] uppercase">
            {history.length >= 2 ? 'SON 10 GÜN TRENDİ' : `${source || 'API'} · ${rateDate || 'CANLI'}`}
          </span>
          {deltaPct !== null && (
            <span
              className={`inline-flex items-center gap-0.5 ${
                deltaPct >= 0 ? 'text-[#2a7f62]' : 'text-[#ba441b]'
              }`}
            >
              {deltaPct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {deltaPct >= 0 ? '+' : ''}
              {deltaPct.toFixed(2)}%
            </span>
          )}
        </div>
        {history.length >= 2 ? (
          <RateSparkline points={history} color={deltaPct >= 0 ? '#2a7f62' : '#e05a2b'} />
        ) : (
          <div className="text-[10px] font-mono-data text-[#7d7366] py-1">
            {status === 'ok' ? `Güncel kaynak: ${source} (${rateDate})` : 'Bekleniyor...'}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  CLOCK                                     */
/* -------------------------------------------------------------------------- */
function ClockWidget({ data, accent }) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const tz = data.timezone || 'Europe/Istanbul';
  let h = time.getHours();
  let m = time.getMinutes();
  let s = time.getSeconds();
  let formatted = '';
  let dateLabel = '';
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(time);
    h = Number(parts.find((p) => p.type === 'hour')?.value ?? h) % 24;
    m = Number(parts.find((p) => p.type === 'minute')?.value ?? m);
    s = Number(parts.find((p) => p.type === 'second')?.value ?? s);
    formatted = time.toLocaleTimeString('tr-TR', { timeZone: tz });
    dateLabel = time.toLocaleDateString('tr-TR', {
      timeZone: tz,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  } catch {
    formatted = time.toLocaleTimeString('tr-TR');
    dateLabel = time.toLocaleDateString('tr-TR');
  }

  const isDay = h >= 6 && h < 19;
  const secDeg = s * 6;
  const minDeg = m * 6 + s * 0.1;
  const hourDeg = (h % 12) * 30 + m * 0.5;

  return (
    <div className="flex items-center justify-between h-full gap-3 px-1">
      {/* Retro Analog Clock SVG */}
      <div className="shrink-0">
        <svg width="118" height="118" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="55" fill="#fffbf2" stroke="#1e1a16" strokeWidth="4" />
          <circle cx="60" cy="60" r="49" fill="none" stroke="#e5d8c1" strokeWidth="2" />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = ((i * 30 - 90) * Math.PI) / 180;
            const r1 = i % 3 === 0 ? 41 : 44;
            const r2 = 49;
            return (
              <line
                key={i}
                x1={60 + Math.cos(ang) * r1}
                y1={60 + Math.sin(ang) * r1}
                x2={60 + Math.cos(ang) * r2}
                y2={60 + Math.sin(ang) * r2}
                stroke="#1e1a16"
                strokeWidth={i % 3 === 0 ? 3.5 : 1.8}
                strokeLinecap="round"
              />
            );
          })}
          {/* Hour hand */}
          <line
            x1="60"
            y1="60"
            x2="60"
            y2="32"
            stroke="#1e1a16"
            strokeWidth="4.5"
            strokeLinecap="round"
            transform={`rotate(${hourDeg} 60 60)`}
          />
          {/* Minute hand */}
          <line
            x1="60"
            y1="60"
            x2="60"
            y2="22"
            stroke="#1e1a16"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${minDeg} 60 60)`}
          />
          {/* Second hand */}
          <line
            x1="60"
            y1="68"
            x2="60"
            y2="19"
            stroke={accent === '#1c1b19' ? '#e05a2b' : accent}
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${secDeg} 60 60)`}
          />
          <circle cx="60" cy="60" r="4.5" fill="#e05a2b" stroke="#1e1a16" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Digital LCD info */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <div className="crt-screen rounded-md px-2.5 py-2 text-center">
          <div className="text-xl font-mono-data font-bold text-[#72f1b8] tabular-nums tracking-wider">
            {formatted}
          </div>
          <div className="text-[10px] font-mono-data text-[#f5b942] uppercase mt-0.5 truncate">
            {dateLabel}
          </div>
        </div>
        <div className="flex items-center justify-between bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-md px-2 py-1 text-[10px] font-mono-data font-bold">
          <span className="truncate">{data.label || tz}</span>
          <span className="flex items-center gap-1 shrink-0" style={{ color: isDay ? '#ba7a12' : '#2e5ea8' }}>
            {isDay ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {isDay ? 'GÜNDÜZ' : 'GECE'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   NOTE                                     */
/* -------------------------------------------------------------------------- */
function NoteWidget({ data, accent, onUpdateData }) {
  const text = data.content || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="flex flex-col h-full gap-1.5">
      <div
        className="flex-1 rounded-md border-2 border-[#1e1a16] p-2.5 overflow-hidden"
        style={{ backgroundColor: '#fff6da' }}
      >
        <textarea
          value={text}
          onChange={(e) => onUpdateData && onUpdateData({ ...data, content: e.target.value })}
          placeholder="Notunu buraya yaz..."
          className="w-full h-full resize-none bg-transparent text-xs font-mono-data text-[#1e1a16] retro-ruled focus:outline-none"
        />
      </div>
      <div className="flex items-center justify-between text-[10px] font-mono-data font-semibold text-[#5e564c] px-0.5">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-xs border border-[#1e1a16]" style={{ backgroundColor: accent }} />
          {words} kelime
        </span>
        <span>{text.length} karakter</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   LINK                                     */
/* -------------------------------------------------------------------------- */
function LinkWidget({ data, accent, onUpdateData }) {
  const links = Array.isArray(data.links) ? data.links : [];
  const palette = ['#e05a2b', '#2e5ea8', '#2a7f62', '#8b4275', '#e0a422'];
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');

  const addLink = (e) => {
    e.preventDefault();
    if (!url.trim() || !onUpdateData) return;
    const normalized = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
    onUpdateData({
      ...data,
      links: [...links, { label: label.trim() || normalized.replace(/^https?:\/\//, ''), url: normalized }],
    });
    setLabel('');
    setUrl('');
  };

  const removeLink = (idx) => {
    if (!onUpdateData) return;
    onUpdateData({ ...data, links: links.filter((_, i) => i !== idx) });
  };

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex flex-col gap-1.5 flex-1 overflow-auto pr-0.5">
        {links.map((l, i) => {
          const safeUrl = typeof l.url === 'string' && /^https?:\/\//i.test(l.url) ? l.url : '#';
          let host = '';
          try {
            host = new URL(safeUrl).hostname.replace(/^www\./, '');
          } catch {
            host = safeUrl;
          }
          const badgeColor = i === 0 ? accent : palette[i % palette.length];
          return (
            <div
              key={i}
              className="flex items-center gap-2 p-2 rounded-md bg-[#f4ecdc] hover:bg-[#fffbf2] border-2 border-[#1e1a16] retro-shadow-sm transition"
            >
              <a
                href={safeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 flex-1 min-w-0"
              >
                <div
                  className="w-7 h-7 rounded-md border-2 border-[#1e1a16] text-white font-mono-data font-bold text-xs flex items-center justify-center shrink-0"
                  style={{ backgroundColor: badgeColor }}
                >
                  {(l.label || host || '?').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#1e1a16] truncate">{l.label || host}</div>
                  <div className="text-[10px] font-mono-data text-[#5e564c] truncate">{host}</div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#1e1a16] shrink-0" />
              </a>
              {onUpdateData && (
                <button
                  onClick={() => removeLink(i)}
                  className="opacity-45 hover:opacity-100 text-[#5e564c] hover:text-[#ba441b] p-0.5"
                  title="Bağlantıyı sil"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {onUpdateData && (
        <form onSubmit={addLink} className="flex gap-1 pt-1">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Ad"
            className="w-20 text-[10px] font-mono-data px-2 py-1 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-sm focus:outline-none"
          />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="site.com"
            className="flex-1 min-w-0 text-[10px] font-mono-data px-2 py-1 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-sm focus:outline-none"
          />
          <button
            type="submit"
            className="px-2 py-1 rounded-sm border-2 border-[#1e1a16] text-white font-mono-data font-bold text-[10px]"
            style={{ backgroundColor: accent }}
            title="Link ekle"
          >
            +
          </button>
        </form>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  CHART                                     */
/* -------------------------------------------------------------------------- */
function ChartWidget({ data, accent, onUpdateData }) {
  const bars = Array.isArray(data.bars) ? data.bars : [];
  const vals = bars.map((b) => Number(b.value) || 0);
  const maxVal = Math.max(...vals, 1);
  const total = vals.reduce((acc, v) => acc + v, 0);
  const avg = vals.length > 0 ? total / vals.length : 0;
  const barColors = [accent, '#2e5ea8', '#2a7f62', '#e0a422', '#8b4275'];
  const [label, setLabel] = useState('');
  const [value, setValue] = useState('');

  const addBar = (e) => {
    e.preventDefault();
    if (!label.trim() || !onUpdateData) return;
    onUpdateData({
      ...data,
      bars: [...bars, { label: label.trim().slice(0, 8), value: Number(value) || 1 }].slice(-8),
    });
    setLabel('');
    setValue('');
  };

  return (
    <div className="flex flex-col h-full justify-between gap-2">
      {/* Summary pills */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="bg-[#f4ecdc] border border-[#1e1a16] rounded-sm py-1">
          <div className="text-[9px] font-mono-data text-[#5e564c]">TOPLAM</div>
          <div className="text-xs font-mono-data font-bold">{total}</div>
        </div>
        <div className="bg-[#f4ecdc] border border-[#1e1a16] rounded-sm py-1">
          <div className="text-[9px] font-mono-data text-[#5e564c]">ORT.</div>
          <div className="text-xs font-mono-data font-bold">{avg.toFixed(1)}</div>
        </div>
        <div className="bg-[#f4ecdc] border border-[#1e1a16] rounded-sm py-1">
          <div className="text-[9px] font-mono-data text-[#5e564c]">ZİRVE</div>
          <div className="text-xs font-mono-data font-bold" style={{ color: accent }}>
            {maxVal}
          </div>
        </div>
      </div>

      {/* Bar chart area */}
      <div className="relative flex-1 min-h-[100px] bg-[#fffbf2] border-2 border-[#1e1a16] rounded-md px-3 pt-5 pb-2 flex items-end justify-around gap-2">
        {[25, 50, 75].map((pct) => (
          <div
            key={pct}
            style={{ bottom: `${pct}%` }}
            className="absolute left-2 right-2 border-t border-dashed border-[#1e1a16]/20 pointer-events-none"
          />
        ))}
        {bars.map((b, i) => {
          const val = Number(b.value) || 0;
          const hPct = Math.max((val / maxVal) * 100, 8);
          return (
            <div key={i} className="relative z-10 flex flex-col items-center flex-1 h-full justify-end group/bar">
              <div className="text-[10px] font-mono-data font-bold text-[#1e1a16] mb-1">
                {val}
              </div>
              <div
                className="w-full max-w-[34px] border-2 border-[#1e1a16] retro-hatch transition-all duration-300 group-hover/bar:-translate-y-0.5"
                style={{
                  height: `${hPct * 0.78}%`,
                  backgroundColor: barColors[i % barColors.length],
                }}
              />
              <div className="text-[10px] font-mono-data font-bold text-[#5e564c] mt-1 truncate w-full text-center">
                {b.label}
              </div>
            </div>
          );
        })}
      </div>

      {onUpdateData && (
        <form onSubmit={addBar} className="flex gap-1">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Etiket (Cmt)"
            className="flex-1 min-w-0 text-[10px] font-mono-data px-2 py-1 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-sm focus:outline-none"
          />
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Değer"
            className="w-16 text-[10px] font-mono-data px-2 py-1 bg-[#fffbf2] border-2 border-[#1e1a16] rounded-sm focus:outline-none"
          />
          <button
            type="submit"
            className="px-2 py-1 rounded-sm border-2 border-[#1e1a16] text-white font-mono-data font-bold text-[10px]"
            style={{ backgroundColor: accent }}
            title="Sütun ekle"
          >
            +
          </button>
        </form>
      )}
    </div>
  );
}
