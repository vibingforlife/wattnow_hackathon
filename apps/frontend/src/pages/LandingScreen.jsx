import { Upload, Play, Sparkles } from 'lucide-react';
import WattMascot from '@/components/watt/WattMascot';

export default function LandingScreen({ onUpload, onDemo }) {
  return (
    <div
      className="min-h-screen max-w-lg mx-auto flex flex-col px-6 pt-14 pb-10"
      style={{ background: '#0B1B2B' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-8">
        <svg width="22" height="28" viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'drop-shadow(0 0 10px rgba(61,240,122,0.4))' }}>
          <polygon points="60,5 25,58 48,58 40,115 75,52 52,52" fill="#3DF07A" strokeLinejoin="round" />
        </svg>
        <span className="text-lg font-bold text-white" style={{ fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: '-0.02em' }}>
          WattNow
        </span>
        <span className="ml-auto mono text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5"
          style={{ color: '#3DF07A', border: '1px solid rgba(61,240,122,0.3)' }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#3DF07A', boxShadow: '0 0 6px #3DF07A' }} />
          LIVE
        </span>
      </div>

      {/* Pitch */}
      <p className="mono text-xs font-bold uppercase tracking-[0.16em] mb-3" style={{ color: '#3DF07A' }}>
        Your AI energy coach
      </p>
      <h1 className="text-white font-bold" style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: 40, lineHeight: 1.02, letterSpacing: '-0.02em' }}>
        Stop guessing<br />when to use<br /><span style={{ color: '#3DF07A' }}>power.</span>
      </h1>
      <p className="text-sm mt-4 mb-6" style={{ color: '#AFC0D0', lineHeight: 1.5 }}>
        Upload your electricity bill. WattNow learns your plan, watches live energy signals, and tells you exactly when to act.
      </p>

      {/* Savings hero card */}
      <div className="rounded-3xl p-5" style={{ background: '#FFFFFF' }}>
        <div className="flex items-center gap-2 mb-1.5">
          <Sparkles size={15} color="#14C75E" />
          <span className="mono text-xs font-bold uppercase tracking-wider" style={{ color: '#0B1B2B', opacity: 0.55 }}>You could save</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="mono font-bold" style={{ color: '#0B1B2B', fontSize: 56 }}>$487</span>
          <span className="text-lg font-semibold" style={{ color: '#0B1B2B', opacity: 0.5 }}>/yr</span>
        </div>
        <div className="mt-3 h-2 rounded-full overflow-hidden" style={{ background: '#EAF0F4' }}>
          <div className="h-full rounded-full" style={{ width: '64%', background: 'linear-gradient(90deg,#14C75E,#3DF07A)' }} />
        </div>
        <div className="flex justify-between mt-2 mono text-xs" style={{ color: '#0B1B2B', opacity: 0.55 }}>
          <span>Typical Sydney renter</span>
          <span style={{ color: '#14C75E', fontWeight: 700 }}>$0 to start</span>
        </div>
      </div>

      {/* Watt */}
      <div className="flex justify-center my-6" style={{ filter: 'drop-shadow(0 0 30px rgba(61,240,122,0.35))' }}>
        <WattMascot mood="cheap" size={84} />
      </div>

      {/* CTAs */}
      <div className="flex flex-col gap-3 mt-auto">
        <button
          onClick={onUpload}
          className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-bold transition-all active:scale-95"
          style={{ background: '#3DF07A', color: '#06251A', boxShadow: '0 8px 22px rgba(61,240,122,0.33)', fontFamily: "'Bricolage Grotesque', sans-serif" }}
        >
          <Upload size={18} /> Upload my bill
        </button>
        <button
          onClick={onDemo}
          className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 font-bold transition-all active:scale-95 text-white"
          style={{ background: 'transparent', border: '1.5px solid rgba(255,255,255,0.22)', fontFamily: "'Bricolage Grotesque', sans-serif" }}
        >
          <Play size={18} /> Try the demo
        </button>
        <p className="text-center mono text-xs mt-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Takes 20 seconds · No account needed
        </p>
      </div>
    </div>
  );
}
