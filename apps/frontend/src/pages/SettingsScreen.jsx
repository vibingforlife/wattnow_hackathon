import { useState } from 'react';
import { ExternalLink, RefreshCw, User, Link, Moon } from 'lucide-react';
import WattMascot from '@/components/watt/WattMascot';
import { getProfile, saveProfile } from '@/lib/watt-store';
import { healthCheck } from '@/lib/wattnow-api';

export default function SettingsScreen({ onGoToBill }) {
  const profile = getProfile() || {};
  const [email, setEmail] = useState(profile.customer_email || '');
  const [apiUrl, setApiUrl] = useState(profile.api_base_url || 'https://watt-the-hack-demo-production.up.railway.app');
  const [liteMode, setLiteMode] = useState(profile.lite_mode || false);
  const [saved, setSaved] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const [checking, setChecking] = useState(false);

  function handleSave() {
    saveProfile({ customer_email: email, api_base_url: apiUrl, lite_mode: liteMode });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleCheckApi() {
    setChecking(true);
    setApiStatus(null);
    const data = await healthCheck();
    setApiStatus(data?.ok ? 'connected' : 'error');
    setChecking(false);
  }

  return (
    <div className="flex flex-col gap-5 px-4 pb-28 pt-6">
      <div>
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Settings
        </h1>
        <p className="text-white/40 text-sm mt-1">Configure WattNow</p>
      </div>

      {/* Watt */}
      <div className="flex justify-center py-2">
        <WattMascot mood="cheap" size={72} />
      </div>

      {/* Profile section */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">Profile</p>
        </div>

        <div className="p-4 flex flex-col gap-4">
          <div>
            <label className="flex items-center gap-2 text-xs text-white/50 mb-1.5">
              <User size={12} /> Customer email
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl px-3 py-2.5 text-sm text-white mono"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                outline: 'none',
              }}
            />
            <p className="text-xs text-white/25 mt-1">Used as your ID with the coaching API</p>
          </div>
        </div>
      </div>

      {/* API section */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">API</p>
        </div>

        <div className="p-4 flex flex-col gap-4">
          <div>
            <label className="flex items-center gap-2 text-xs text-white/50 mb-1.5">
              <Link size={12} /> Backend URL
            </label>
            <input
              type="url"
              value={apiUrl}
              onChange={e => setApiUrl(e.target.value)}
              className="w-full rounded-xl px-3 py-2.5 text-sm text-white mono"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                outline: 'none',
              }}
            />
          </div>

          <button
            onClick={handleCheckApi}
            disabled={checking}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{ background: 'rgba(70,224,255,0.12)', color: '#46E0FF', border: '1px solid rgba(70,224,255,0.2)' }}
          >
            {checking ? <RefreshCw size={13} className="animate-spin" /> : <ExternalLink size={13} />}
            Test connection
          </button>

          {apiStatus && (
            <div
              className="rounded-xl px-3 py-2 text-xs font-semibold animate-fade-up"
              style={
                apiStatus === 'connected'
                  ? { background: 'rgba(61,240,122,0.1)', color: '#3DF07A', border: '1px solid rgba(61,240,122,0.2)' }
                  : { background: 'rgba(255,107,91,0.1)', color: '#FF6B5B', border: '1px solid rgba(255,107,91,0.2)' }
              }
            >
              {apiStatus === 'connected' ? '⚡ API connected' : '✗ Connection failed'}
            </div>
          )}
        </div>
      </div>

      {/* Appearance */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">Appearance</p>
        </div>
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Moon size={16} color="rgba(255,255,255,0.5)" />
            <div>
              <p className="text-sm font-semibold text-white">Lite mode</p>
              <p className="text-xs text-white/35">Simplified, high-contrast UI</p>
            </div>
          </div>
          <button
            onClick={() => setLiteMode(!liteMode)}
            className="w-12 h-6 rounded-full transition-all duration-300 relative"
            style={{ background: liteMode ? '#3DF07A' : 'rgba(255,255,255,0.1)' }}
          >
            <span
              className="absolute top-0.5 w-5 h-5 rounded-full transition-all duration-300"
              style={{
                background: liteMode ? '#06251A' : 'white',
                left: liteMode ? '26px' : '2px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
              }}
            />
          </button>
        </div>
      </div>

      {/* Bill actions */}
      <button
        onClick={onGoToBill}
        className="w-full rounded-2xl p-4 flex items-center justify-between transition-all active:scale-95"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <span className="text-sm font-semibold text-white">Re-upload bill</span>
        <ExternalLink size={16} color="rgba(255,255,255,0.3)" />
      </button>

      {/* Save */}
      <button
        onClick={handleSave}
        className="w-full rounded-2xl py-3.5 font-bold text-sm transition-all active:scale-95"
        style={{ background: saved ? '#14C75E' : '#3DF07A', color: '#06251A' }}
      >
        {saved ? '✓ Saved!' : 'Save Settings'}
      </button>

      <p className="text-center text-xs text-white/20 pb-2">
        WattNow · "Waze for electricity prices"
      </p>
    </div>
  );
}