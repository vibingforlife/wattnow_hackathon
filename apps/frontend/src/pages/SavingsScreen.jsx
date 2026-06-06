import { useState, useEffect } from 'react';
import { Share2, Trophy, RefreshCw } from 'lucide-react';
import WattMascot from '@/components/watt/WattMascot';
import { getSavings, getLeaderboard, shareSavingsData } from '@/lib/wattnow-api';
import { getOrCreateEmail, getProfile } from '@/lib/watt-store';

export default function SavingsScreen() {
  const [savings, setSavings] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shared, setShared] = useState(false);
  const [shareError, setShareError] = useState(null);
  const email = getOrCreateEmail();
  const profile = getProfile() || {};

  async function load() {
    setLoading(true);
    setError(false);
    const [savingsRes, leaderRes] = await Promise.all([
      getSavings(email),
      getLeaderboard(profile.postcode),
    ]);
    if (!savingsRes.ok && !leaderRes.ok) {
      setError(true);
    } else {
      if (savingsRes.ok) setSavings(savingsRes.data);
      if (leaderRes.ok) setLeaderboard(leaderRes.data?.leaderboard || []);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [email]);

  async function handleShare() {
    setSharing(true);
    setShareError(null);
    try {
      const res = await shareSavingsData(email, {
        postcode: profile.postcode,
        total_annual_savings: savings?.total_annual_savings ?? 0,
        banked_moves: savings?.banked_moves ?? [],
      });
      if (res.ok) {
        setShared(true);
      } else {
        setShareError('Could not share the data pattern yet. Try again.');
      }
    } catch {
      setShareError('Could not share the data pattern yet. Try again.');
    }
    setSharing(false);
  }

  const totalBanked = savings?.total_annual_savings ?? 0;
  const bankedMoves = savings?.banked_moves ?? [];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <WattMascot mood="think" size={72} />
        <p className="text-white/60 text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Tallying your savings…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 px-6">
        <WattMascot mood="peak" size={72} />
        <p className="text-white/60 text-sm text-center">Couldn't load savings — is the API up?</p>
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
    <div className="flex flex-col gap-5 px-4 pb-28 pt-6">
      <div>
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Your Savings
        </h1>
        <p className="text-white/40 text-sm mt-1">What Watt has helped you bank</p>
      </div>

      {/* Shareable card */}
      <div
        className="rounded-3xl p-5 animate-fade-up animate-glow-green"
        style={{ background: '#FFFFFF', border: '1.5px solid rgba(61,240,122,0.4)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#0B1B2B', opacity: 0.45 }}>
              Banked savings
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-bold mono" style={{ color: '#0B1B2B' }}>
                ${totalBanked.toFixed(0)}
              </span>
              <span className="text-base" style={{ color: '#0B1B2B', opacity: 0.5 }}>/yr</span>
            </div>
            <p className="text-xs mt-1 font-semibold" style={{ color: '#06251A', opacity: 0.6 }}>
              🔋 WattNow saved me ${totalBanked.toFixed(0)} this year
            </p>
          </div>
          <WattMascot mood="win" size={68} />
        </div>

        {bankedMoves.length > 0 && (
          <div className="flex flex-col gap-1.5 mt-3 pt-3" style={{ borderTop: '1px solid rgba(11,27,43,0.1)' }}>
            {bankedMoves.map((move, i) => (
              <div key={i} className="flex items-center justify-between">
                <p className="text-xs font-medium" style={{ color: '#0B1B2B', opacity: 0.7 }}>{move.title || move.label}</p>
                <span className="mono text-xs font-bold" style={{ color: '#14C75E' }}>
                  +${move.annual_delta ?? move.saving ?? '—'}/yr
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share button */}
      <button
        onClick={handleShare}
        disabled={sharing || shared}
        className="w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 font-bold text-sm transition-all active:scale-95"
        style={{ background: '#3DF07A', color: '#06251A' }}
      >
        {sharing ? <RefreshCw size={16} className="animate-spin" /> : <Share2 size={16} />}
        {sharing ? 'Sharing pattern…' : shared ? 'Shared to community data pool' : 'Share my savings pattern'}
      </button>
      <p className="text-xs text-white/40 -mt-3 px-1 leading-relaxed">
        Adds anonymized savings moves and suburb-level patterns to the leaderboard dataset. Your email, bill file, and address are not shared.
      </p>
      {shareError && (
        <p className="text-xs -mt-3 px-1" style={{ color: '#FF6B5B' }}>{shareError}</p>
      )}

      {/* Leaderboard */}
      {leaderboard.length > 0 && (
        <div className="flex flex-col gap-3 animate-fade-up delay-200">
          <div className="flex items-center gap-2">
            <Trophy size={14} color="#FFE14D" />
            <h2 className="text-sm font-bold text-white/50 uppercase tracking-widest">
              Suburb Leaderboard
            </h2>
          </div>
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            {leaderboard.map((entry, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: i < leaderboard.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mono"
                    style={{
                      background: i === 0 ? '#FFE14D' : i === 1 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.07)',
                      color: i === 0 ? '#2B2000' : 'white',
                    }}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{entry.suburb || entry.postcode}</p>
                    <p className="text-xs text-white/35">{entry.users || entry.count} households</p>
                  </div>
                </div>
                <span className="mono text-sm font-bold" style={{ color: '#3DF07A' }}>
                  ${entry.avg_annual_saving ?? entry.savings}/yr
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {leaderboard.length === 0 && !error && (
        <div className="rounded-2xl p-5 text-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
          <p className="text-white/30 text-sm">No leaderboard data yet for your suburb.</p>
        </div>
      )}
    </div>
  );
}
