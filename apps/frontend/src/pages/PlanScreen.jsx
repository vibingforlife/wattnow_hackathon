import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import WattMascot from '@/components/watt/WattMascot';
import StatusBadge from '@/components/watt/StatusBadge';
import { getPlan, upsertSavingsAction } from '@/lib/wattnow-api';
import { getOrCreateEmail } from '@/lib/watt-store';
import { getLatestBill } from '@/lib/wattnow-api';

function priorityToStatus(priority) {
  if (priority === 'high') return 'high';
  if (priority === 'low') return 'cheap';
  return 'medium';
}

export default function PlanScreen({ onNoBill }) {
  const [moves, setMoves] = useState([]);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const email = getOrCreateEmail();

  const bankedMoves = moves.filter(m => m.status === 'banked');
  const totalBanked = bankedMoves.reduce((sum, m) => sum + (m.annual_delta ?? 0), 0);

  async function load() {
    setLoading(true);
    setError(false);
    const [billData, planRes] = await Promise.all([
      getLatestBill(),
      getPlan(email),
    ]);

    if (!billData?.bill) { onNoBill?.(); setLoading(false); return; }
    setBill(billData.bill);

    if (!planRes.ok) {
      setError(true);
    } else {
      const raw = planRes.data?.moves || planRes.data?.notifications || planRes.data || [];
      setMoves(raw.map(m => ({ ...m, status: m.status || 'pending' })));
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [email]);

  // Idempotent upsert — POST /actions does INSERT…ON CONFLICT, so it works whether
  // or not the move has been saved before (avoids 404 on first Bank It).
  async function persist(move, newStatus) {
    const moveId = move.move_id || move.id;
    setMoves(prev => prev.map(m => (m.move_id || m.id) === moveId ? { ...m, status: newStatus } : m));
    await upsertSavingsAction(email, {
      move_id: moveId,
      title: move.title,
      body: move.body || move.sub || move.description || '',
      priority: move.priority,
      type: move.type,
      annual_delta_cents: move.annual_delta != null
        ? Math.round(move.annual_delta * 100)
        : (move.annual_delta_cents ?? 0),
      status: newStatus,
    });
  }

  function handleBank(move) {
    return persist(move, move.status === 'banked' ? 'pending' : 'banked');
  }

  function handleDismiss(move) {
    return persist(move, 'dismissed');
  }

  const visible = moves.filter(m => m.status !== 'dismissed');

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <WattMascot mood="think" size={72} />
        <p className="text-white/60 text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Building your plan…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 px-6">
        <WattMascot mood="peak" size={72} />
        <p className="text-white/60 text-sm text-center">Couldn't load your plan. Backend offline?</p>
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
      <div>
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Your Plan
        </h1>
        <p className="text-white/40 text-sm">Tap 'Bank It' to commit to a saving move</p>
      </div>

      {/* Banked savings total */}
      {bankedMoves.length > 0 && (
        <div
          className="rounded-3xl p-5 animate-fade-up animate-glow-green"
          style={{ background: '#FFFFFF', border: '1.5px solid rgba(61,240,122,0.4)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold" style={{ color: '#0B1B2B', opacity: 0.6 }}>Banked savings</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-4xl font-bold mono" style={{ color: '#0B1B2B' }}>
                  ${totalBanked > 0 ? totalBanked.toFixed(0) : Math.round(bankedMoves.length * 85)}
                </span>
                <span className="text-sm" style={{ color: '#0B1B2B', opacity: 0.5 }}>/yr est.</span>
              </div>
              <p className="text-xs mt-1" style={{ color: '#06251A', opacity: 0.6 }}>
                {bankedMoves.length} move{bankedMoves.length !== 1 ? 's' : ''} committed
              </p>
            </div>
            <WattMascot mood="win" size={60} />
          </div>
        </div>
      )}

      {/* Action cards */}
      <div className="flex flex-col gap-3">
        {visible.length === 0 && (
          <div className="rounded-2xl p-6 text-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <WattMascot mood="night" size={56} />
            <p className="text-white/40 text-sm mt-3">All done! No pending actions.</p>
          </div>
        )}
        {visible.map((move, i) => {
          const s = priorityToStatus(move.priority);
          const isBanked = move.status === 'banked';
          const accentColor = s === 'cheap' ? '#3DF07A' : s === 'high' ? '#FF6B5B' : '#FFE14D';

          return (
            <div
              key={move.id || move.move_id || i}
              className="rounded-2xl p-4 animate-fade-up"
              style={{
                animationDelay: `${i * 0.08}s`,
                background: isBanked ? 'rgba(61,240,122,0.08)' : 'rgba(255,255,255,0.05)',
                border: isBanked
                  ? '1px solid rgba(61,240,122,0.3)'
                  : '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                  style={{ background: accentColor }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={s} size="sm" />
                    {move.annual_delta > 0 && (
                      <span className="mono text-xs font-bold" style={{ color: '#3DF07A' }}>
                        +${move.annual_delta}/yr
                      </span>
                    )}
                  </div>
                  <p className="text-white font-semibold text-sm leading-snug">{move.title}</p>
                  <p className="text-white/50 text-xs mt-1 leading-relaxed">{move.body || move.description}</p>

                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={() => handleBank(move)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200"
                      style={
                        isBanked
                          ? { background: '#3DF07A', color: '#06251A' }
                          : { background: 'rgba(61,240,122,0.15)', color: '#3DF07A', border: '1px solid rgba(61,240,122,0.3)' }
                      }
                    >
                      <CheckCircle2 size={13} />
                      {isBanked ? 'Banked ✓' : 'Bank It'}
                    </button>
                    {!isBanked && (
                      <button
                        onClick={() => handleDismiss(move)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                        style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.35)' }}
                      >
                        <XCircle size={13} />
                        Skip
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}