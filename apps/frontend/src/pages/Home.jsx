import { useState, useEffect } from 'react';
import BottomNav from '@/components/watt/BottomNav';
import NowScreen from './NowScreen';
import PlanScreen from './PlanScreen';
import BillScreen from './BillScreen';
import SavingsScreen from './SavingsScreen';
import SettingsScreen from './SettingsScreen';
import LandingScreen from './LandingScreen';
import WattMascot from '@/components/watt/WattMascot';
import { getLatestBill } from '@/lib/wattnow-api';
import { getOrCreateEmail } from '@/lib/watt-store';

export default function Home() {
  const [activeTab, setActiveTab] = useState('bill');
  const [bill, setBill] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [showLanding, setShowLanding] = useState(false);
  const [autoDemo, setAutoDemo] = useState(false);

  useEffect(() => {
    // Ensure email exists
    getOrCreateEmail();
    // Check for existing bill
    getLatestBill()
      .then(data => {
        if (data?.bill) {
          setBill(data.bill);
          setActiveTab('now');
        } else {
          setActiveTab('bill');
          setShowLanding(true);
        }
      })
      .catch(() => {
        setActiveTab('bill');
        setShowLanding(true);
      })
      .finally(() => {
        setInitializing(false);
      });
  }, []);

  function handleBillLoaded(newBill) {
    setBill(newBill);
    setAutoDemo(false);
    setActiveTab('now');
  }

  if (!initializing && showLanding && !bill) {
    return (
      <LandingScreen
        onUpload={() => { setAutoDemo(false); setShowLanding(false); setActiveTab('bill'); }}
        onDemo={() => { setAutoDemo(true); setShowLanding(false); setActiveTab('bill'); }}
      />
    );
  }

  if (initializing) {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center gap-5"
        style={{ background: '#0B1B2B' }}
      >
        <div style={{ filter: 'drop-shadow(0 0 40px rgba(61,240,122,0.5))' }}>
          <WattMascot mood="think" size={96} />
        </div>
        <div className="text-center">
          <p
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            WattNow
          </p>
          <p className="text-white/40 text-sm mt-1 mono">Loading your watts…</p>
        </div>
        <div className="w-32 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #3DF07A, #46E0FF)',
              width: '60%',
              animation: 'fade-up 0.8s ease-out',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen max-w-lg mx-auto relative no-scrollbar"
      style={{ background: '#0B1B2B' }}
    >
      {/* Status bar spacer */}
      <div style={{ height: 'env(safe-area-inset-top, 20px)' }} />

      {/* App header */}
      <div
        className="sticky top-0 z-40 flex items-center justify-between px-4 py-3"
        style={{
          background: 'rgba(11,27,43,0.9)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div className="flex items-center gap-2">
          <div style={{ filter: 'drop-shadow(0 0 10px rgba(61,240,122,0.4))' }}>
            <svg width="22" height="28" viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
              <polygon
                points="60,5 25,58 48,58 40,115 75,52 52,52"
                fill="#3DF07A"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span
            className="text-lg font-bold text-white"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: '-0.02em' }}
          >
            WattNow
          </span>
        </div>

        {bill && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(61,240,122,0.1)', border: '1px solid rgba(61,240,122,0.2)' }}
          >
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#3DF07A', boxShadow: '0 0 6px #3DF07A' }} />
            <span className="text-xs font-semibold mono" style={{ color: '#3DF07A' }}>
              {bill.provider}
            </span>
          </div>
        )}
      </div>

      {/* Screen content */}
      <div className="overflow-y-auto no-scrollbar" style={{ minHeight: 'calc(100vh - 120px)' }}>
        {activeTab === 'now' && (
          <NowScreen onNoBill={() => setActiveTab('bill')} />
        )}
        {activeTab === 'plan' && (
          <PlanScreen onNoBill={() => setActiveTab('bill')} />
        )}
        {activeTab === 'bill' && (
          <BillScreen bill={bill} onBillLoaded={handleBillLoaded} autoDemo={autoDemo} />
        )}
        {activeTab === 'savings' && (
          <SavingsScreen />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen onGoToBill={() => setActiveTab('bill')} />
        )}
      </div>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
