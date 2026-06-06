import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Zap, Minus, Leaf, Clock, Coins, Utensils, Car, Snowflake, CheckCircle2, Sparkles } from 'lucide-react';
import WattMascot from '@/components/watt/WattMascot';
import StatusBadge from '@/components/watt/StatusBadge';
import { getPriceNow, getLatestBill } from '@/lib/wattnow-api';
import { getOrCreateEmail, getProfile } from '@/lib/watt-store';
import { format } from 'date-fns';
import confetti from 'canvas-confetti';

const WATT_QUIPS = {
  cheap: ["Watt's the move? Run everything NOW.", "Cheap watts — go go go!", "Watt now? Laundry, dishwasher, charge everything!"],
  medium: ["Steady as she goes, Watt's watching.", "Not bad, not great — Watt's keeping tabs.", "Moderate vibes. Nothing urgent."],
  high: ["Watt?! Peak alert — hold off big loads.", "Pricey watts right now. Watt says: wait.", "Peak time! Watt's worried. Delay if you can."],
};

function getQuip(status) {
  const arr = WATT_QUIPS[status] || WATT_QUIPS.medium;
  return arr[Math.floor(Date.now() / 10000) % arr.length];
}

// Turn the forecast array from /api/price/now into a short human string.
// (Rendering the raw array as a React child would crash.)
function summariseForecast(forecast) {
  if (!Array.isArray(forecast) || forecast.length === 0) return null;
  const hour = (iso) => format(new Date(iso), 'ha').toLowerCase();
  const nextHigh = forecast.find((f) => f.status === 'high');
  const nextCheap = forecast.find((f) => f.status === 'cheap');
  if (nextHigh) return `Peak ~${nextHigh.cents_per_kwh}c around ${hour(nextHigh.time)}`;
  if (nextCheap) return `Cheaper (~${nextCheap.cents_per_kwh}c) around ${hour(nextCheap.time)}`;
  return `Holding ~${forecast[0].cents_per_kwh}c/kWh`;
}

function moodFromStatus(status) {
  if (status === 'cheap') return 'cheap';
  if (status === 'high') return 'peak';
  return 'think';
}

const ACTION_ICONS = { dish: Utensils, ev: Car, snow: Snowflake };
const STATUS_COLOR = { cheap: '#3DF07A', high: '#FF6B5B', medium: '#FFE14D' };

// Tiny inline sparkline from the forecast array (next ~12h), coloured by status.
function Sparkline({ forecast }) {
  if (!Array.isArray(forecast) || forecast.length === 0) return null;
  const vals = forecast.map((f) => Number(f.cents_per_kwh) || 0);
  const max = Math.max(...vals, 1);
  return (
    <div className="flex items-end gap-1 h-10">
      {forecast.map((f, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm"
          style={{
            height: `${Math.max(8, (vals[i] / max) * 100)}%`,
            background: STATUS_COLOR[f.status] || '#FFE14D',
            opacity: 0.85,
          }}
          title={`${vals[i]}c`}
        />
      ))}
    </div>
  );
}

// "Saved today" is a per-day running total of checked-off actions (local only).
function todayKey() {
  return new Date().toISOString().slice(0, 10);
}
function loadDone() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset_done') === 'true') {
      localStorage.removeItem('wn_now_done');
      params.delete('reset_done');
      const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}${window.location.hash}`;
      window.history.replaceState({}, document.title, nextUrl);
      return {};
    }
    const raw = JSON.parse(localStorage.getItem('wn_now_done') || '{}');
    return raw.date === todayKey() ? (raw.map || {}) : {};
  } catch {
    return {};
  }
}
function saveDone(map) {
  localStorage.setItem('wn_now_done', JSON.stringify({ date: todayKey(), map }));
}

function numberOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getBillStats(bill) {
  const usageKwh = numberOrNull(bill?.usageKwh ?? bill?.usage_kwh);
  const dailyAverageKwh = numberOrNull(bill?.dailyAverageKwh ?? bill?.daily_average_kwh);
  const totalCents = numberOrNull(bill?.totalCents ?? bill?.total_cents);

  return {
    usageKwh,
    dailyAverageKwh,
    totalCents,
  };
}

export default function NowScreen({ onNoBill }) {
  const [priceData, setPriceData] = useState(null);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [done, setDone] = useState(loadDone);
  const [rewardAction, setRewardAction] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const email = getOrCreateEmail();
  const profile = getProfile() || {};
  const liteMode = profile.lite_mode || false;

  const load = useCallback(async () => {
    const [priceRes, billData] = await Promise.all([
      getPriceNow(profile.postcode),
      getLatestBill(),
    ]);

    if (!billData?.bill) { onNoBill?.(); return; }
    setBill(billData.bill);

    if (!priceRes.ok) {
      setError(true);
    } else {
      setError(false);
      setPriceData(priceRes.data);
    }

    setLastUpdated(new Date());
    setLoading(false);
  }, [email, onNoBill]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, [load]);

  // Derive status from live price data, fall back to medium
  const livePrice = priceData?.cents_per_kwh ?? priceData?.price_cents_kwh ?? priceData?.price ?? null;
  const heroStatus = priceData?.status || (livePrice > 30 ? 'high' : livePrice < 15 ? 'cheap' : 'medium') || 'medium';
  const wattMood = moodFromStatus(heroStatus);
  const forecastText = summariseForecast(priceData?.forecast);
  const billStats = getBillStats(bill);

  // Enriched live-dashboard signals (data already on the price payload).
  const avgPrice = numberOrNull(priceData?.avg_cents_kwh);
  const vsAvgPct = livePrice != null && avgPrice ? Math.round((1 - livePrice / avgPrice) * 100) : null;
  const cleanScore = numberOrNull(priceData?.renewables_pct);
  const forecastArr = Array.isArray(priceData?.forecast) ? priceData.forecast : [];
  const nextPeak = forecastArr.find((f) => f.status === 'high') || null;
  const peakMultiple = nextPeak && livePrice ? (nextPeak.cents_per_kwh / livePrice) : null;
  const actions = Array.isArray(priceData?.actions) ? priceData.actions : [];

  const savedToday = Object.values(done).reduce((sum, v) => sum + (Number(v) || 0), 0);
  function actOn(a) {
    if (done[a.id] != null) return;
    const savedAmount = Number(a.save) || 0;
    const next = { ...done, [a.id]: savedAmount };
    setDone(next);
    saveDone(next);
    setRewardAction(a.id);
    setCelebration({ id: a.id, amount: savedAmount, title: a.title });
    confetti({
      particleCount: 120,
      spread: 85,
      startVelocity: 36,
      scalar: 0.95,
      origin: { x: 0.5, y: 0.45 },
      colors: ['#3DF07A', '#46E0FF', '#FFE14D', '#FFFFFF'],
      disableForReducedMotion: true,
    });
    window.setTimeout(() => {
      setRewardAction((current) => (current === a.id ? null : current));
    }, 2200);
    window.setTimeout(() => {
      setCelebration((current) => (current?.id === a.id ? null : current));
    }, 3200);
  }

  const glowClass = heroStatus === 'cheap'
    ? 'animate-glow-green'
    : heroStatus === 'high'
    ? 'animate-glow-coral'
    : 'animate-glow-yellow';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <WattMascot mood="think" size={72} />
        <p className="text-white/60 text-sm font-medium" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Crunching your watts…
        </p>
      </div>
    );
  }

  // Lite mode — simplified high-contrast view
  if (liteMode) {
    const liteMsg = heroStatus === 'cheap'
      ? 'Grid is CHEAP! Run appliances now.'
      : heroStatus === 'high'
      ? 'PEAK TIME. Delay big appliances.'
      : 'Grid is steady. Nothing urgent.';
    const liteBorder = heroStatus === 'cheap' ? '#3DF07A' : heroStatus === 'high' ? '#FF6B5B' : '#FFE14D';
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 gap-6 text-center">
        <WattMascot mood={wattMood} size={120} />
        <div
          className="w-full rounded-3xl p-6"
          style={{ background: '#FFFFFF', border: `2px solid ${liteBorder}` }}
        >
          {livePrice !== null && (
            <p className="text-5xl font-bold mono mb-2" style={{ color: '#0B1B2B' }}>
              {Number(livePrice).toFixed(1)}<span className="text-lg opacity-50">c/kWh</span>
            </p>
          )}
          <p className="text-lg font-bold" style={{ color: '#0B1B2B' }}>{liteMsg}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 px-6">
        <WattMascot mood="peak" size={72} />
        <p className="text-white/60 text-sm text-center">Couldn't fetch live prices — is the API reachable?</p>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
          style={{ background: 'rgba(255,107,91,0.15)', color: '#FF6B5B', border: '1px solid rgba(255,107,91,0.3)' }}
        >
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 px-4 pb-28 pt-6">
      {celebration && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center px-6 pointer-events-none"
          style={{ background: 'rgba(11,27,43,0.28)', backdropFilter: 'blur(2px)' }}
        >
          <div
            className="w-full max-w-sm rounded-3xl px-6 py-7 text-center animate-fade-up"
            style={{
              background: '#FFFFFF',
              color: '#0B1B2B',
              boxShadow: '0 24px 70px rgba(0,0,0,0.35), 0 0 52px rgba(61,240,122,0.35)',
              border: '2px solid rgba(61,240,122,0.65)',
              transform: 'scale(1)',
              animation: 'fade-up 0.35s ease-out, reward-pop 0.55s ease-out',
            }}
          >
            <div
              className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ background: '#3DF07A', boxShadow: '0 12px 30px rgba(61,240,122,0.35)' }}
            >
              <Sparkles size={24} color="#06251A" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#14C75E' }}>Nice move</p>
            <p className="mono mt-2 text-5xl font-bold tracking-normal" style={{ color: '#0B1B2B' }}>
              ${celebration.amount.toFixed(2)}
            </p>
            <p className="mt-2 text-lg font-bold" style={{ color: '#0B1B2B', fontFamily: "'Bricolage Grotesque', sans-serif" }}>
              saved just now
            </p>
            <p className="mt-2 truncate text-sm" style={{ color: 'rgba(11,27,43,0.55)' }}>
              {celebration.title}
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes reward-pop {
          0% { transform: scale(0.86); opacity: 0; }
          55% { transform: scale(1.04); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            Right Now
          </h1>
          {lastUpdated && (
            <p className="text-white/40 text-xs mono">
              {format(lastUpdated, 'h:mm a')}
            </p>
          )}
        </div>
        <button
          onClick={load}
          className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.07)' }}
        >
          <RefreshCw size={16} color="rgba(255,255,255,0.6)" />
        </button>
      </div>

      {/* Hero card — live price */}
      <div
        className={`rounded-3xl p-5 ${glowClass} animate-fade-up`}
        style={{
          background: '#FFFFFF',
          border: heroStatus === 'cheap'
            ? '1.5px solid rgba(61,240,122,0.4)'
            : heroStatus === 'high'
            ? '1.5px solid rgba(255,107,91,0.4)'
            : '1.5px solid rgba(255,225,77,0.3)',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <StatusBadge status={heroStatus} size="md" />
          <WattMascot mood={wattMood} size={56} />
        </div>

        {livePrice !== null ? (
          <div className="mb-3">
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold mono" style={{ color: '#0B1B2B' }}>
                {Number(livePrice).toFixed(1)}
              </span>
              <span className="text-lg font-semibold" style={{ color: '#0B1B2B', opacity: 0.6 }}>c/kWh</span>
              {vsAvgPct != null && vsAvgPct !== 0 && (
                <span className="mono text-xs font-bold" style={{ color: vsAvgPct > 0 ? '#14C75E' : '#FF6B5B' }}>
                  {vsAvgPct > 0 ? `↓ ${vsAvgPct}% vs avg` : `↑ ${Math.abs(vsAvgPct)}% vs avg`}
                </span>
              )}
            </div>
            {forecastText && (
              <p className="text-xs mt-1 font-medium" style={{ color: '#0B1B2B', opacity: 0.5 }}>
                Forecast: {forecastText}
              </p>
            )}
            {bill && (
              <p className="text-sm font-medium mt-0.5" style={{ color: '#0B1B2B', opacity: 0.55 }}>
                via {bill.provider}
              </p>
            )}
          </div>
        ) : bill && (
          <div className="mb-3">
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-bold mono" style={{ color: '#0B1B2B' }}>
                {billStats.totalCents !== null && billStats.usageKwh > 0
                  ? ((billStats.totalCents / billStats.usageKwh / 100) * 10).toFixed(1)
                  : '—'}
              </span>
              <span className="text-lg font-semibold" style={{ color: '#0B1B2B', opacity: 0.6 }}>c/kWh</span>
            </div>
            <p className="text-xs mt-1 opacity-40" style={{ color: '#0B1B2B' }}>From your last bill</p>
          </div>
        )}

        <p className="text-base font-semibold" style={{ color: '#0B1B2B', fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          {getQuip(heroStatus)}
        </p>
      </div>

      {/* Bill stats strip */}
      {bill && (
        <div className="grid grid-cols-3 gap-2 animate-fade-up delay-100">
          {[
            {
              label: 'Daily avg',
              value: billStats.dailyAverageKwh !== null ? `${billStats.dailyAverageKwh.toFixed(1)} kWh` : 'Not found',
              icon: Zap,
            },
            {
              label: 'This bill',
              value: billStats.totalCents !== null ? `$${(billStats.totalCents / 100).toFixed(2)}` : 'Not found',
            },
            {
              label: 'Usage',
              value: billStats.usageKwh !== null ? `${billStats.usageKwh.toFixed(1)} kWh` : 'Not found',
              icon: Minus,
            },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl p-3 flex flex-col gap-1"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              {Icon && <Icon size={14} color="rgba(255,255,255,0.4)" />}
              <p className="mono text-base font-bold text-white">{value}</p>
              <p className="text-xs text-white/40">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Clean score + Next peak */}
      {(cleanScore != null || nextPeak) && (
        <div className="grid grid-cols-2 gap-2 animate-fade-up delay-100">
          <div className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-1.5 mb-1.5">
              <Leaf size={14} color="#46E0FF" />
              <span className="text-xs text-white/45 uppercase tracking-wider">Clean score</span>
            </div>
            <p className="mono text-2xl font-bold text-white">{cleanScore != null ? `${cleanScore}%` : '—'}</p>
            <div className="mt-2 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <div className="h-full rounded-full" style={{ width: `${cleanScore ?? 0}%`, background: '#46E0FF' }} />
            </div>
          </div>
          <div className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-1.5 mb-1.5">
              <Clock size={14} color="#FF6B5B" />
              <span className="text-xs text-white/45 uppercase tracking-wider">Next peak</span>
            </div>
            <p className="mono text-2xl font-bold text-white">
              {nextPeak ? format(new Date(nextPeak.time), 'ha').toLowerCase() : '—'}
            </p>
            {peakMultiple && peakMultiple >= 1.3 && (
              <p className="text-xs mt-1 font-semibold" style={{ color: '#FF6B5B' }}>
                Prices {peakMultiple >= 2.5 ? 'triple' : peakMultiple >= 1.8 ? 'double' : 'jump'} →
              </p>
            )}
          </div>
        </div>
      )}

      {/* Forecast sparkline */}
      {forecastArr.length > 0 && (
        <div className="rounded-2xl p-3 animate-fade-up delay-200" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/45 uppercase tracking-wider">Next 12 hours</span>
            <span className="text-xs text-white/30 mono">c/kWh</span>
          </div>
          <Sparkline forecast={forecastArr} />
        </div>
      )}

      {/* Saved today banner */}
      <div
        className="flex items-center gap-3 rounded-2xl px-4 py-3 animate-fade-up delay-200"
        style={{ background: '#3DF07A', boxShadow: '0 10px 24px rgba(61,240,122,0.3)' }}
      >
        <Coins size={24} color="#06251A" />
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: '#06251A', opacity: 0.7 }}>Saved today</p>
          <p className="text-sm font-bold" style={{ color: '#06251A' }}>
            {savedToday > 0 ? 'Nice moves so far' : 'Tap an action to start saving'}
          </p>
        </div>
        <span className="mono text-2xl font-bold" style={{ color: '#06251A' }}>${savedToday.toFixed(2)}</span>
      </div>

      {/* Do this now */}
      {actions.length > 0 && (
        <div className="flex flex-col gap-2 animate-fade-up delay-200">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white/50 uppercase tracking-widest">Do this now</h2>
            <span className="text-xs text-white/35 mono">{Object.keys(done).length}/{actions.length} done</span>
          </div>
          {actions.map((a) => {
            const ActionIcon = ACTION_ICONS[a.icon] || Zap;
            const isDone = done[a.id] != null;
            const isRewarding = rewardAction === a.id;
            return (
              <div
                key={a.id}
                className="rounded-2xl p-3 flex items-center gap-3 relative overflow-hidden transition-all"
                style={{
                  background: isDone ? 'rgba(61,240,122,0.08)' : 'rgba(255,255,255,0.05)',
                  border: isDone ? '1px solid rgba(61,240,122,0.3)' : '1px solid rgba(255,255,255,0.07)',
                  opacity: isDone ? 0.9 : 1,
                  boxShadow: isRewarding ? '0 0 32px rgba(61,240,122,0.25)' : 'none',
                }}
              >
                {isRewarding && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at 82% 35%, rgba(61,240,122,0.32), transparent 28%), radial-gradient(circle at 55% 85%, rgba(70,224,255,0.18), transparent 24%)',
                      animation: 'fade-up 0.45s ease-out',
                    }}
                  />
                )}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 relative z-10"
                  style={{ background: isDone ? '#3DF07A' : 'rgba(255,255,255,0.08)' }}
                >
                  {isDone ? (
                    <CheckCircle2 size={20} color="#06251A" />
                  ) : (
                    <ActionIcon size={18} color="#3DF07A" />
                  )}
                </div>
                <div className="flex-1 min-w-0 relative z-10">
                  <p className="text-white font-semibold text-sm" style={{ textDecoration: isDone ? 'line-through' : 'none' }}>{a.title}</p>
                  <p className="text-white/45 text-xs">
                    {isRewarding ? `Nice. +$${a.save} power saved.` : a.sub}
                  </p>
                </div>
                <button
                  onClick={() => actOn(a)}
                  disabled={isDone}
                  className="mono text-xs font-bold px-3 py-2 rounded-xl flex-shrink-0 relative z-10 min-w-[74px] flex items-center justify-center gap-1"
                  style={isDone
                    ? { background: 'rgba(61,240,122,0.12)', color: '#3DF07A', border: '1px solid rgba(61,240,122,0.25)' }
                    : { background: '#0B1B2B', color: '#fff', border: '1px solid rgba(255,255,255,0.12)' }}
                >
                  {isRewarding && <Sparkles size={12} />}
                  {isDone ? 'Done' : `Done +$${a.save}`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
