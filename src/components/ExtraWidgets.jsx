import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Flag,
  Copy,
  Check,
  RefreshCw,
  Lock,
  Unlock,
  Dices,
  Coins,
  ArrowRight,
  Delete,
  Wind,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*                           41. CALCULATOR                                   */
/* -------------------------------------------------------------------------- */
function safeEvaluate(expr) {
  const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/[^0-9+\-*/.%() ]/g, '');
  if (!sanitized.trim()) return '0';
  // Tokenize numbers & operators without eval/Function
  const tokens = sanitized.match(/(\d+\.?\d*|\.\d+|[+\-*/%()])/g);
  if (!tokens) return 'HATA';
  let idx = 0;

  const parseExpr = () => {
    let val = parseTerm();
    while (idx < tokens.length && (tokens[idx] === '+' || tokens[idx] === '-')) {
      const op = tokens[idx++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  };

  const parseTerm = () => {
    let val = parseFactor();
    while (idx < tokens.length && (tokens[idx] === '*' || tokens[idx] === '/' || tokens[idx] === '%')) {
      const op = tokens[idx++];
      const rhs = parseFactor();
      if (op === '*') val *= rhs;
      else if (op === '/') val = rhs === 0 ? NaN : val / rhs;
      else val = val % rhs;
    }
    return val;
  };

  const parseFactor = () => {
    if (tokens[idx] === '-') {
      idx++;
      return -parseFactor();
    }
    if (tokens[idx] === '+') {
      idx++;
      return parseFactor();
    }
    if (tokens[idx] === '(') {
      idx++;
      const val = parseExpr();
      if (tokens[idx] === ')') idx++;
      return val;
    }
    const num = Number(tokens[idx++]);
    return Number.isFinite(num) ? num : NaN;
  };

  const res = parseExpr();
  if (!Number.isFinite(res)) return 'HATA';
  return String(Math.round(res * 1e8) / 1e8);
}

export function CalculatorWidget({ data, accent, onUpdateData, onSound }) {
  const [expr, setExpr] = useState('0');
  const [history, setHistory] = useState(data.lastExpr || '');

  const press = (key) => {
    onSound?.('click');
    if (key === 'C') {
      setExpr('0');
      return;
    }
    if (key === 'DEL') {
      setExpr((prev) => (prev.length <= 1 || prev === 'HATA' ? '0' : prev.slice(0, -1)));
      return;
    }
    if (key === '=') {
      const result = safeEvaluate(expr);
      const nextHist = `${expr} = ${result}`;
      setHistory(nextHist);
      setExpr(result);
      onUpdateData?.({ ...data, lastExpr: nextHist });
      return;
    }
    setExpr((prev) => (prev === '0' || prev === 'HATA' ? (/[+\-×÷%]/.test(key) ? `0${key}` : key) : prev + key));
  };

  const keys = [
    'C', 'DEL', '%', '÷',
    '7', '8', '9', '×',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '=',
  ];

  return (
    <div className="flex flex-col h-full gap-2">
      <div className="crt-screen rounded-md px-3 py-2 text-right">
        <div className="text-[10px] font-mono-data text-[#9aa89d] h-3.5 truncate">
          {history || 'HAZIR'}
        </div>
        <div className="text-2xl font-mono-data font-bold text-[#72f1b8] tabular-nums truncate">
          {expr}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 flex-1">
        {keys.map((k) => {
          const isOp = ['÷', '×', '-', '+', '%'].includes(k);
          const isEq = k === '=';
          const isClear = k === 'C' || k === 'DEL';
          return (
            <button
              key={k}
              onClick={() => press(k)}
              className={`rounded-md border-2 border-[#1e1a16] font-mono-data font-bold text-sm retro-shadow-sm retro-btn flex items-center justify-center ${
                k === '0' ? 'col-span-2' : ''
              } ${
                isEq
                  ? 'text-white'
                  : isOp
                  ? 'bg-[#e0a422] text-[#1e1a16]'
                  : isClear
                  ? 'bg-[#f4ecdc] text-[#ba441b]'
                  : 'bg-[#fffbf2] text-[#1e1a16]'
              }`}
              style={isEq ? { backgroundColor: accent } : undefined}
            >
              {k === 'DEL' ? <Delete className="w-4 h-4" /> : k}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            42. STOPWATCH                                   */
/* -------------------------------------------------------------------------- */
export function StopwatchWidget({ data, accent, onUpdateData, onSound }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState(Array.isArray(data.laps) ? data.laps : []);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsed;
    const id = setInterval(() => setElapsed(Date.now() - start), 37);
    return () => clearInterval(id);
  }, [running]);

  const fmt = (ms) => {
    const mins = String(Math.floor(ms / 60000)).padStart(2, '0');
    const secs = String(Math.floor((ms / 1000) % 60)).padStart(2, '0');
    const cs = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
    return `${mins}:${secs}.${cs}`;
  };

  const addLap = () => {
    onSound?.('click');
    const next = [fmt(elapsed), ...laps].slice(0, 6);
    setLaps(next);
    onUpdateData?.({ ...data, laps: next });
  };

  const reset = () => {
    onSound?.('click');
    setRunning(false);
    setElapsed(0);
    setLaps([]);
    onUpdateData?.({ ...data, laps: [] });
  };

  return (
    <div className="flex flex-col h-full justify-between gap-2">
      <div className="crt-screen rounded-md px-3 py-3 text-center">
        <div className="text-3xl font-mono-data font-bold text-[#72f1b8] tabular-nums tracking-wider">
          {fmt(elapsed)}
        </div>
        <div className="text-[9px] font-mono-data text-[#f5b942] uppercase mt-1">
          {running ? '● KAYITTA' : 'BEKLEMEDE'}
        </div>
      </div>

      <div className="flex gap-1.5">
        <button
          onClick={() => {
            onSound?.('click');
            setRunning((r) => !r);
          }}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md border-2 border-[#1e1a16] text-white font-mono-data text-xs font-bold retro-shadow-sm retro-btn"
          style={{ backgroundColor: running ? '#1e1a16' : accent }}
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'DUR' : 'BAŞLAT'}
        </button>
        <button
          onClick={addLap}
          disabled={elapsed === 0}
          className="px-3 py-1.5 rounded-md border-2 border-[#1e1a16] bg-[#e0a422] text-[#1e1a16] font-mono-data text-xs font-bold disabled:opacity-40 retro-shadow-sm retro-btn flex items-center gap-1"
        >
          <Flag className="w-3.5 h-3.5" /> TUR
        </button>
        <button
          onClick={reset}
          className="p-1.5 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] text-[#1e1a16] retro-shadow-sm retro-btn"
          title="Sıfırla"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-md p-2 overflow-auto">
        {laps.length === 0 ? (
          <div className="text-[10px] font-mono-data text-[#7d7366] text-center py-2">
            Tur kaydetmek için TUR tuşuna bas.
          </div>
        ) : (
          <div className="space-y-1">
            {laps.map((lap, i) => (
              <div
                key={i}
                className="flex justify-between text-[11px] font-mono-data px-2 py-0.5 rounded bg-[#fffbf2] border border-[#1e1a16]/25"
              >
                <span className="text-[#5e564c] font-bold">TUR #{laps.length - i}</span>
                <span className="font-bold tabular-nums">{lap}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           43. UNIT CONVERTER                               */
/* -------------------------------------------------------------------------- */
const UNIT_GROUPS = {
  length: {
    label: 'UZUNLUK',
    units: { m: 1, km: 1000, cm: 0.01, mil: 1609.34, ft: 0.3048 },
    defaultFrom: 'km',
    defaultTo: 'mil',
  },
  weight: {
    label: 'AĞIRLIK',
    units: { kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495 },
    defaultFrom: 'kg',
    defaultTo: 'lb',
  },
  temp: {
    label: 'ISI',
    units: { '°C': 1, '°F': 1, K: 1 },
    defaultFrom: '°C',
    defaultTo: '°F',
  },
};

export function ConverterWidget({ data, accent }) {
  const [cat, setCat] = useState(UNIT_GROUPS[data.category] ? data.category : 'length');
  const group = UNIT_GROUPS[cat];
  const [from, setFrom] = useState(group.defaultFrom);
  const [to, setTo] = useState(group.defaultTo);
  const [val, setVal] = useState(10);

  const changeCat = (next) => {
    setCat(next);
    setFrom(UNIT_GROUPS[next].defaultFrom);
    setTo(UNIT_GROUPS[next].defaultTo);
  };

  const result = useMemo(() => {
    const n = Number(val) || 0;
    if (cat === 'temp') {
      let c = n;
      if (from === '°F') c = ((n - 32) * 5) / 9;
      if (from === 'K') c = n - 273.15;
      if (to === '°F') return (c * 9) / 5 + 32;
      if (to === 'K') return c + 273.15;
      return c;
    }
    const base = n * group.units[from];
    return base / group.units[to];
  }, [cat, from, to, val, group]);

  return (
    <div className="flex flex-col h-full justify-between gap-2">
      <div className="grid grid-cols-3 gap-1">
        {Object.entries(UNIT_GROUPS).map(([k, g]) => (
          <button
            key={k}
            onClick={() => changeCat(k)}
            className={`py-1 rounded-md border-2 border-[#1e1a16] font-mono-data text-[10px] font-bold retro-btn ${
              cat === k ? 'text-white retro-shadow-sm' : 'bg-[#f4ecdc] text-[#5e564c]'
            }`}
            style={cat === k ? { backgroundColor: accent } : undefined}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5">
        <input
          type="number"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="flex-1 min-w-0 px-2 py-1.5 rounded-md border-2 border-[#1e1a16] bg-[#fffbf2] font-mono-data text-sm font-bold focus:outline-none"
        />
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="px-2 py-1.5 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] font-mono-data text-xs font-bold"
        >
          {Object.keys(group.units).map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
        <ArrowRight className="w-4 h-4 shrink-0 text-[#5e564c]" />
        <select
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="px-2 py-1.5 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] font-mono-data text-xs font-bold"
        >
          {Object.keys(group.units).map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>

      <div className="crt-screen rounded-md px-3 py-3 text-center">
        <div className="text-[10px] font-mono-data text-[#9aa89d]">
          {val || 0} {from} =
        </div>
        <div className="text-2xl font-mono-data font-bold text-[#72f1b8] tabular-nums mt-0.5">
          {Number.isFinite(result) ? result.toLocaleString('tr-TR', { maximumFractionDigits: 3 }) : '—'}{' '}
          <span className="text-sm text-[#f5b942]">{to}</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            44. MOOD TRACKER                                */
/* -------------------------------------------------------------------------- */
const MOODS = [
  { score: 1, emoji: '😫', label: 'Zor', color: '#ba441b' },
  { score: 2, emoji: '😕', label: 'Düşük', color: '#e05a2b' },
  { score: 3, emoji: '😐', label: 'Normal', color: '#e0a422' },
  { score: 4, emoji: '🙂', label: 'İyi', color: '#2e5ea8' },
  { score: 5, emoji: '🤩', label: 'Harika', color: '#2a7f62' },
];

export function MoodWidget({ data, onUpdateData, onSound }) {
  const history = Array.isArray(data.history) ? data.history : [];
  const todayLabel = new Date().toLocaleDateString('tr-TR', { weekday: 'short' });
  const latest = history[history.length - 1];
  const avg = history.length > 0 ? history.reduce((a, h) => a + Number(h.score || 3), 0) / history.length : 0;

  const logMood = (score) => {
    onSound?.('pin');
    const next = [...history, { day: todayLabel, score }].slice(-7);
    onUpdateData?.({ ...data, history: next });
  };

  return (
    <div className="flex flex-col h-full justify-between gap-2">
      <div className="grid grid-cols-5 gap-1.5">
        {MOODS.map((m) => (
          <button
            key={m.score}
            onClick={() => logMood(m.score)}
            className={`py-2 rounded-md border-2 border-[#1e1a16] flex flex-col items-center gap-0.5 retro-btn ${
              latest?.score === m.score ? 'retro-shadow-sm scale-[1.03]' : 'bg-[#f4ecdc]'
            }`}
            style={latest?.score === m.score ? { backgroundColor: m.color, color: '#fff' } : undefined}
          >
            <span className="text-lg leading-none">{m.emoji}</span>
            <span className="text-[9px] font-mono-data font-bold">{m.label}</span>
          </button>
        ))}
      </div>

      <div className="bg-[#f4ecdc] border-2 border-[#1e1a16] rounded-md p-2 flex-1 flex flex-col justify-between">
        <div className="flex justify-between text-[10px] font-mono-data font-bold">
          <span>SON {history.length} KAYIT</span>
          <span className="text-[#2a7f62]">ORT: {avg.toFixed(1)}/5</span>
        </div>
        <div className="flex items-end justify-around gap-1.5 h-20 pt-2">
          {history.map((h, i) => {
            const meta = MOODS.find((m) => m.score === Number(h.score)) || MOODS[2];
            return (
              <div key={i} className="flex flex-col items-center flex-1 h-full justify-end">
                <div
                  className="w-full max-w-[26px] border-2 border-[#1e1a16] retro-hatch rounded-xs transition-all"
                  style={{ height: `${(Number(h.score) / 5) * 100}%`, backgroundColor: meta.color }}
                  title={`${h.day}: ${meta.label}`}
                />
                <span className="text-[9px] font-mono-data text-[#5e564c] mt-0.5">{h.day}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           45. BREATHING 4-7-8                              */
/* -------------------------------------------------------------------------- */
export function BreathWidget({ data, accent, onSound }) {
  const phases = [
    { key: 'inhale', label: 'NEFES AL', secs: Number(data.inhale) || 4, color: '#2a7f62', scale: 1.18 },
    { key: 'hold', label: 'TUT', secs: Number(data.hold) || 7, color: '#e0a422', scale: 1.18 },
    { key: 'exhale', label: 'NEFES VER', secs: Number(data.exhale) || 8, color: accent, scale: 0.78 },
  ];
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [left, setLeft] = useState(phases[0].secs);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          const nextIdx = (phaseIdx + 1) % phases.length;
          setPhaseIdx(nextIdx);
          onSound?.('click');
          return phases[nextIdx].secs;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, phaseIdx]);

  const current = phases[phaseIdx];

  return (
    <div className="flex flex-col items-center justify-between h-full gap-2">
      <div className="flex-1 flex items-center justify-center relative w-full">
        <div
          className="w-28 h-28 rounded-full border-4 border-[#1e1a16] flex flex-col items-center justify-center transition-transform duration-1000 ease-in-out retro-shadow"
          style={{
            backgroundColor: running ? current.color : '#f4ecdc',
            color: running ? '#fffbf2' : '#1e1a16',
            transform: `scale(${running ? current.scale : 1})`,
          }}
        >
          <Wind className="w-5 h-5 mb-0.5" />
          <div className="text-2xl font-mono-data font-bold tabular-nums leading-none">
            {running ? left : '4·7·8'}
          </div>
          <div className="text-[9px] font-mono-data font-bold tracking-widest mt-1">
            {running ? current.label : 'HAZIR'}
          </div>
        </div>
      </div>

      <button
        onClick={() => {
          onSound?.('click');
          if (!running) {
            setPhaseIdx(0);
            setLeft(phases[0].secs);
          }
          setRunning((r) => !r);
        }}
        className="w-full py-2 rounded-md border-2 border-[#1e1a16] font-mono-data text-xs font-bold uppercase text-white retro-shadow-sm retro-btn"
        style={{ backgroundColor: running ? '#1e1a16' : '#2a7f62' }}
      >
        {running ? 'DURDUR' : 'EGZERSİZİ BAŞLAT'}
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                          46. PASSWORD GENERATOR                            */
/* -------------------------------------------------------------------------- */
function generatePass(len, useNum, useSym) {
  let chars = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
  if (useNum) chars += '23456789';
  if (useSym) chars += '!@#$%&*?+-=';
  let out = '';
  const arr = new Uint32Array(len);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 1e6);
  }
  for (let i = 0; i < len; i++) out += chars[arr[i] % chars.length];
  return out;
}

export function PasswordWidget({ data, accent, onSound }) {
  const [len, setLen] = useState(Number(data.length) || 14);
  const [useNum, setUseNum] = useState(true);
  const [useSym, setUseSym] = useState(true);
  const [pwd, setPwd] = useState(() => generatePass(Number(data.length) || 14, true, true));
  const [copied, setCopied] = useState(false);

  const regen = (l = len, n = useNum, s = useSym) => {
    onSound?.('click');
    setPwd(generatePass(l, n, s));
    setCopied(false);
  };

  const copy = () => {
    navigator.clipboard?.writeText(pwd).catch(() => {});
    onSound?.('pin');
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const strength = Math.min(100, Math.round((len / 20) * 55 + (useNum ? 20 : 0) + (useSym ? 25 : 0)));
  const strengthColor = strength >= 80 ? '#2a7f62' : strength >= 55 ? '#e0a422' : '#ba441b';

  return (
    <div className="flex flex-col h-full justify-between gap-2.5">
      <div className="crt-screen rounded-md px-3 py-2.5 flex items-center justify-between gap-2">
        <span className="font-mono-data text-sm font-bold text-[#72f1b8] break-all select-all">
          {pwd}
        </span>
        <button
          onClick={copy}
          className="p-1.5 rounded bg-[#2a382e] hover:bg-[#3a4d40] text-[#fffbf2] border border-white/25 shrink-0"
          title="Kopyala"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#72f1b8]" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] font-mono-data font-bold">
          <span>UZUNLUK: {len}</span>
          <span style={{ color: strengthColor }}>
            GÜÇ: {strength >= 80 ? 'ÇOK GÜÇLÜ' : strength >= 55 ? 'ORTA' : 'ZAYIF'}
          </span>
        </div>
        <input
          type="range"
          min="6"
          max="28"
          value={len}
          onChange={(e) => {
            const v = Number(e.target.value);
            setLen(v);
            regen(v, useNum, useSym);
          }}
          className="w-full accent-[#1e1a16]"
        />
        <div className="w-full h-2 bg-[#ebe1ce] border border-[#1e1a16] rounded-xs overflow-hidden">
          <div className="h-full transition-all" style={{ width: `${strength}%`, backgroundColor: strengthColor }} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-data font-bold">
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={useNum}
            onChange={(e) => {
              setUseNum(e.target.checked);
              regen(len, e.target.checked, useSym);
            }}
            className="accent-[#e05a2b]"
          />
          123
        </label>
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={useSym}
            onChange={(e) => {
              setUseSym(e.target.checked);
              regen(len, useNum, e.target.checked);
            }}
            className="accent-[#e05a2b]"
          />
          !@#
        </label>
        <button
          onClick={() => regen()}
          className="flex items-center gap-1 px-3 py-1.5 rounded-md border-2 border-[#1e1a16] text-white retro-shadow-sm retro-btn"
          style={{ backgroundColor: accent }}
        >
          <RefreshCw className="w-3.5 h-3.5" /> YENİLE
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           47. DICE & COIN                                  */
/* -------------------------------------------------------------------------- */
const DICE_PIPS = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]],
};

export function DiceWidget({ data, accent, onUpdateData, onSound }) {
  const [die, setDie] = useState(5);
  const [coin, setCoin] = useState('YAZI');
  const [rolling, setRolling] = useState(false);
  const [rolls, setRolls] = useState(Array.isArray(data.lastRolls) ? data.lastRolls : []);

  const rollDice = () => {
    onSound?.('dice');
    setRolling(true);
    setTimeout(() => {
      const n = Math.floor(Math.random() * 6) + 1;
      setDie(n);
      const next = [`D6:${n}`, ...rolls].slice(0, 6);
      setRolls(next);
      onUpdateData?.({ ...data, lastRolls: next });
      setRolling(false);
    }, 300);
  };

  const flipCoin = () => {
    onSound?.('dice');
    setRolling(true);
    setTimeout(() => {
      const res = Math.random() < 0.5 ? 'YAZI' : 'TURA';
      setCoin(res);
      const next = [res, ...rolls].slice(0, 6);
      setRolls(next);
      onUpdateData?.({ ...data, lastRolls: next });
      setRolling(false);
    }, 300);
  };

  return (
    <div className="flex flex-col h-full justify-between gap-2.5">
      <div className="flex items-center justify-around py-1">
        <div className={rolling ? 'dice-rolling' : ''}>
          <svg width="78" height="78" viewBox="0 0 100 100">
            <rect
              x="6"
              y="6"
              width="88"
              height="88"
              rx="16"
              fill="#fffbf2"
              stroke="#1e1a16"
              strokeWidth="6"
            />
            {DICE_PIPS[die].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="9" fill={accent} stroke="#1e1a16" strokeWidth="2.5" />
            ))}
          </svg>
        </div>
        <div
          className={`w-[78px] h-[78px] rounded-full border-4 border-[#1e1a16] bg-[#e0a422] retro-shadow-sm flex items-center justify-center font-mono-data font-bold text-sm text-[#1e1a16] ${
            rolling ? 'dice-rolling' : ''
          }`}
        >
          {coin}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={rollDice}
          className="flex items-center justify-center gap-1.5 py-2 rounded-md border-2 border-[#1e1a16] text-white font-mono-data text-xs font-bold retro-shadow-sm retro-btn"
          style={{ backgroundColor: accent }}
        >
          <Dices className="w-4 h-4" /> ZAR AT
        </button>
        <button
          onClick={flipCoin}
          className="flex items-center justify-center gap-1.5 py-2 rounded-md border-2 border-[#1e1a16] bg-[#18221b] text-[#72f1b8] font-mono-data text-xs font-bold retro-shadow-sm retro-btn"
        >
          <Coins className="w-4 h-4" /> YAZI-TURA
        </button>
      </div>

      <div className="flex flex-wrap gap-1 min-h-[24px]">
        {rolls.map((r, i) => (
          <span
            key={i}
            className="text-[10px] font-mono-data font-bold px-1.5 py-0.5 rounded bg-[#f4ecdc] border border-[#1e1a16]"
          >
            {r}
          </span>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           48. COLOR PALETTE                                */
/* -------------------------------------------------------------------------- */
function randomHex() {
  const palette = [
    '#e05a2b', '#c84b31', '#e0a422', '#d49a3a', '#2a7f62', '#3d8b6e',
    '#2e5ea8', '#4169a3', '#8b4275', '#a3527b', '#524b42', '#7a6f5d',
    '#d97757', '#5a8f7b', '#3f72af', '#9f5f80', '#e36414', '#0f4c5c',
  ];
  return palette[Math.floor(Math.random() * palette.length)];
}

export function PaletteWidget({ data, onUpdateData, onSound }) {
  const [colors, setColors] = useState(
    Array.isArray(data.colors) && data.colors.length === 5
      ? data.colors
      : ['#e05a2b', '#e0a422', '#2a7f62', '#2e5ea8', '#8b4275']
  );
  const [locked, setLocked] = useState([false, false, false, false, false]);
  const [copiedIdx, setCopiedIdx] = useState(null);

  const shuffle = () => {
    onSound?.('click');
    const next = colors.map((c, i) => (locked[i] ? c : randomHex()));
    setColors(next);
    onUpdateData?.({ ...data, colors: next });
  };

  const copyHex = (hex, idx) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    onSound?.('pin');
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1100);
  };

  return (
    <div className="flex flex-col h-full justify-between gap-2">
      <div className="grid grid-cols-5 gap-1.5 flex-1">
        {colors.map((c, i) => (
          <div
            key={i}
            className="flex flex-col rounded-md border-2 border-[#1e1a16] overflow-hidden retro-shadow-sm"
          >
            <button
              onClick={() => copyHex(c, i)}
              className="flex-1 min-h-[75px] flex items-center justify-center text-[10px] font-mono-data font-bold text-white"
              style={{ backgroundColor: c }}
              title="HEX kopyala"
            >
              {copiedIdx === i ? 'OK!' : ''}
            </button>
            <div className="bg-[#fffbf2] border-t-2 border-[#1e1a16] py-1 px-0.5 text-center">
              <div className="text-[8px] font-mono-data font-bold uppercase truncate">{c}</div>
              <button
                onClick={() => setLocked((prev) => prev.map((l, idx) => (idx === i ? !l : l)))}
                className="mt-0.5 text-[#5e564c] hover:text-[#1e1a16]"
                title={locked[i] ? 'Kilidi aç' : 'Kilitle'}
              >
                {locked[i] ? <Lock className="w-3 h-3 mx-auto" /> : <Unlock className="w-3 h-3 mx-auto" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={shuffle}
        className="w-full py-1.5 rounded-md border-2 border-[#1e1a16] bg-[#1e1a16] hover:bg-[#e05a2b] text-white font-mono-data text-xs font-bold uppercase retro-shadow-sm retro-btn flex items-center justify-center gap-1.5"
      >
        <RefreshCw className="w-3.5 h-3.5" /> YENİ PALET ÜRET
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               49. QUOTE                                    */
/* -------------------------------------------------------------------------- */
const QUOTES = [
  { text: 'Basitlik, karmaşıklığın en yüksek noktasıdır.', author: 'Leonardo da Vinci' },
  { text: 'Önce problemi çöz, sonra kodu yaz.', author: 'John Johnson' },
  { text: 'Küçük adımlar her gün atıldığında büyük yollar kat edilir.', author: 'Retro Atasözü' },
  { text: 'İyi tasarım az ama öz tasarımdır.', author: 'Dieter Rams' },
  { text: 'Detaylar detay değildir; tasarımı oluşturan onlardır.', author: 'Charles Eames' },
  { text: 'Ölçebildiğin şeyi iyileştirebilirsin.', author: 'Peter Drucker' },
  { text: 'Hata yapmaktan korkmayan, en hızlı öğrenendir.', author: 'Tuval OS' },
];

export function QuoteWidget({ data, accent, onUpdateData, onSound }) {
  const [idx, setIdx] = useState(Number(data.index) || 0);
  const [copied, setCopied] = useState(false);
  const q = QUOTES[idx % QUOTES.length];

  const next = () => {
    onSound?.('click');
    const n = (idx + 1) % QUOTES.length;
    setIdx(n);
    onUpdateData?.({ ...data, index: n });
  };

  const copy = () => {
    navigator.clipboard?.writeText(`"${q.text}" — ${q.author}`).catch(() => {});
    onSound?.('pin');
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="flex flex-col h-full justify-between gap-2">
      <div
        className="flex-1 rounded-md border-2 border-[#1e1a16] p-3.5 flex flex-col justify-center gap-2 relative"
        style={{ backgroundColor: '#fff6da' }}
      >
        <span className="font-display text-3xl leading-none font-bold" style={{ color: accent }}>
          “
        </span>
        <p className="font-display text-base font-semibold leading-snug text-[#1e1a16] -mt-2">
          {q.text}
        </p>
        <div className="text-[11px] font-mono-data font-bold text-[#5e564c]">— {q.author}</div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono-data text-[#5e564c] font-bold">
          #{(idx % QUOTES.length) + 1} / {QUOTES.length}
        </span>
        <div className="flex gap-1.5">
          <button
            onClick={copy}
            className="px-2.5 py-1 rounded-md border-2 border-[#1e1a16] bg-[#f4ecdc] text-[10px] font-mono-data font-bold retro-shadow-sm retro-btn"
          >
            {copied ? 'KOPYALANDI' : 'KOPYALA'}
          </button>
          <button
            onClick={next}
            className="px-3 py-1 rounded-md border-2 border-[#1e1a16] text-white text-[10px] font-mono-data font-bold retro-shadow-sm retro-btn"
            style={{ backgroundColor: accent }}
          >
            SONRAKİ →
          </button>
        </div>
      </div>
    </div>
  );
}
