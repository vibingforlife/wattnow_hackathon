import { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Sparkles, ChevronRight, AlertCircle, Building2, Gauge, Sun, Clock, Receipt } from 'lucide-react';
import WattMascot from '@/components/watt/WattMascot';
import { ingestDemoBill, uploadBill, getPlan } from '@/lib/wattnow-api';
import { getOrCreateEmail } from '@/lib/watt-store';
import { format } from 'date-fns';

function numberOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function formatMoneyFromCents(cents) {
  const value = numberOrNull(cents);
  return value === null ? '—' : `$${(value / 100).toFixed(2)}`;
}

export default function BillScreen({ bill, onBillLoaded, autoDemo = false }) {
  const [uploading, setUploading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const [rawText, setRawText] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const fileRef = useRef(null);
  const email = getOrCreateEmail();
  const [trimCents, setTrimCents] = useState(null);

  useEffect(() => {
    if (!bill) return;
    getPlan(email).then((res) => {
      if (res.ok) setTrimCents(res.data?.estimated_annual_saving_cents ?? null);
    });
  }, [bill, email]);

  const decoded = bill?.extracted_data?.decoded || bill?.extractedData?.decoded || null;
  const billTotalCents = numberOrNull(bill?.totalCents ?? bill?.total_cents);
  const billUsageKwh = numberOrNull(bill?.usageKwh ?? bill?.usage_kwh);
  const billDailyAverageKwh = numberOrNull(bill?.dailyAverageKwh ?? bill?.daily_average_kwh);
  const billStart = bill?.billPeriodStart ?? bill?.bill_period_start;
  const billEnd = bill?.billPeriodEnd ?? bill?.bill_period_end;
  const usageRate = numberOrNull(decoded?.usage_rate_c_kwh);
  const supplyRate = numberOrNull(decoded?.supply_charge_c_day);
  const annualCostCents = numberOrNull(decoded?.estimated_annual_cost_cents);

  // One-tap demo handed off from the landing screen.
  const autoDemoRan = useRef(false);
  useEffect(() => {
    if (autoDemo && !bill && !autoDemoRan.current) {
      autoDemoRan.current = true;
      handleDemo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDemo, bill]);

  async function handleDemo() {
    setUploading(true);
    setScanning(true);
    setError(null);
    await new Promise(r => setTimeout(r, 2200)); // scan animation
    const data = await ingestDemoBill(email);
    setScanning(false);
    setUploading(false);
    if (data?.bill) onBillLoaded(data.bill);
    else setError('Demo bill failed. Try again.');
  }

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setScanning(true);
    setError(null);
    await new Promise(r => setTimeout(r, 2200));
    const data = await uploadBill(email, file, null);
    setScanning(false);
    setUploading(false);
    if (data?.bill) onBillLoaded(data.bill);
    else setError('Could not parse bill. Try pasting the text instead.');
  }

  async function handlePasteSubmit() {
    if (!rawText.trim()) return;
    setUploading(true);
    setScanning(true);
    setError(null);
    await new Promise(r => setTimeout(r, 2200));
    const data = await uploadBill(email, null, rawText);
    setScanning(false);
    setUploading(false);
    if (data?.bill) onBillLoaded(data.bill);
    else setError('Could not parse that text. Check the format and try again.');
  }

  return (
    <div className="flex flex-col gap-5 px-4 pb-28 pt-6">
      <div>
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          {bill ? 'Your Bill' : 'Upload Your Bill'}
        </h1>
        <p className="text-white/40 text-sm mt-1">
          {bill ? 'Current bill on file' : "Let's get you set up — upload or try demo data"}
        </p>
      </div>

      {/* Scan animation overlay */}
      {scanning && (
        <div
          className="rounded-3xl overflow-hidden relative animate-fade-up"
          style={{ background: '#132236', border: '1px solid rgba(61,240,122,0.3)', minHeight: 200 }}
        >
          <div className="flex flex-col items-center justify-center py-10 gap-4">
            <WattMascot mood="think" size={64} />
            <p className="text-white font-semibold text-sm" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
              Crunching your watts…
            </p>
          </div>
          {/* Scan line */}
          <div
            className="absolute left-0 right-0 h-0.5 z-10"
            style={{
              background: 'linear-gradient(90deg, transparent, #3DF07A, transparent)',
              animation: 'scan-line 2s ease-in-out',
              top: '8px',
            }}
          />
        </div>
      )}

      {/* Current bill card */}
      {!scanning && bill && (
        <div
          className="rounded-3xl p-5 animate-fade-up animate-glow-green"
          style={{ background: '#FFFFFF', border: '1.5px solid rgba(61,240,122,0.3)' }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#0B1B2B', opacity: 0.45 }}>
                Current bill
              </p>
              <p className="text-xl font-bold" style={{ color: '#0B1B2B', fontFamily: "'Bricolage Grotesque', sans-serif" }}>
                {bill.provider}
              </p>
              <p className="mono text-3xl font-bold mt-1" style={{ color: '#0B1B2B' }}>
                {formatMoneyFromCents(billTotalCents)}
              </p>
              <p className="text-sm mt-1" style={{ color: '#0B1B2B', opacity: 0.55 }}>
                {billStart && billEnd
                  ? `${format(new Date(billStart), 'dd MMM')} – ${format(new Date(billEnd), 'dd MMM yyyy')}`
                  : 'Period on file'}
              </p>
            </div>
            <WattMascot mood="win" size={52} />
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="rounded-xl p-3" style={{ background: 'rgba(11,27,43,0.06)' }}>
              <p className="text-xs opacity-50" style={{ color: '#0B1B2B' }}>Usage</p>
              <p className="mono font-bold text-base" style={{ color: '#0B1B2B' }}>{billUsageKwh !== null ? `${billUsageKwh} kWh` : '—'}</p>
            </div>
            <div className="rounded-xl p-3" style={{ background: 'rgba(11,27,43,0.06)' }}>
              <p className="text-xs opacity-50" style={{ color: '#0B1B2B' }}>Daily avg</p>
              <p className="mono font-bold text-base" style={{ color: '#0B1B2B' }}>{billDailyAverageKwh !== null ? `${billDailyAverageKwh.toFixed(1)} kWh` : '—'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Plan, decoded */}
      {!scanning && bill && decoded && (
        <div className="animate-fade-up delay-100 flex flex-col gap-3">
          <div>
            <p className="text-sm font-bold text-white/50 uppercase tracking-widest">Your plan, decoded</p>
            <p className="text-white/35 text-xs mt-1">The parts of the bill that decide when and how you pay.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Building2 size={15} color="#3DF07A" />
                <p className="text-xs text-white/45 uppercase tracking-wider">Retailer</p>
              </div>
              <p className="text-white font-bold leading-tight">{bill.provider || '—'}</p>
              <p className="text-white/35 text-xs mt-1">{decoded.network || 'Network unknown'}</p>
            </div>
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Receipt size={15} color="#46E0FF" />
                <p className="text-xs text-white/45 uppercase tracking-wider">Tariff</p>
              </div>
              <p className="text-white font-bold leading-tight">{decoded.tariff_type || '—'}</p>
              <p className="text-white/35 text-xs mt-1">{decoded.solar ? 'Solar feed-in detected' : 'No solar export detected'}</p>
            </div>
          </div>

          <div className="rounded-3xl p-4" style={{ background: '#FFFFFF' }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#0B1B2B', opacity: 0.45 }}>
              Rate breakdown
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl p-3" style={{ background: 'rgba(11,27,43,0.06)' }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Gauge size={13} color="#14C75E" />
                  <p className="text-[10px] uppercase tracking-wider" style={{ color: '#0B1B2B', opacity: 0.45 }}>Usage</p>
                </div>
                <p className="mono text-sm font-bold" style={{ color: '#0B1B2B' }}>{usageRate !== null ? `${usageRate}c/kWh` : '—'}</p>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'rgba(11,27,43,0.06)' }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Clock size={13} color="#14C75E" />
                  <p className="text-[10px] uppercase tracking-wider" style={{ color: '#0B1B2B', opacity: 0.45 }}>Supply</p>
                </div>
                <p className="mono text-sm font-bold" style={{ color: '#0B1B2B' }}>{supplyRate !== null ? `${supplyRate}c/day` : '—'}</p>
              </div>
              <div className="rounded-xl p-3" style={{ background: 'rgba(11,27,43,0.06)' }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Sun size={13} color={decoded.solar ? '#14C75E' : '#FF6B5B'} />
                  <p className="text-[10px] uppercase tracking-wider" style={{ color: '#0B1B2B', opacity: 0.45 }}>Solar</p>
                </div>
                <p className="mono text-sm font-bold" style={{ color: decoded.solar ? '#0B1B2B' : '#FF6B5B' }}>{decoded.solar ? 'Yes' : 'No'}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl p-3" style={{ background: 'rgba(20,199,94,0.09)', border: '1px solid rgba(20,199,94,0.18)' }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: '#0B1B2B', opacity: 0.55 }}>What this means</p>
              <p className="text-sm leading-relaxed" style={{ color: '#0B1B2B', opacity: 0.78 }}>
                {decoded.tariff_type?.toLowerCase().includes('flat')
                  ? 'You pay the same usage rate at any time, so the biggest wins come from cheaper plans, solar-sharing options, and reducing standby load.'
                  : 'Your rate changes by time period, so shifting flexible usage away from peak windows can directly cut the bill.'}
              </p>
            </div>
          </div>

          {/* Annual cost callout */}
          {(annualCostCents !== null || trimCents != null) && (
            <div className="rounded-3xl p-5 flex items-center justify-between" style={{ background: '#0B1B2B', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <p className="text-xs uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.55)' }}>Est. annual cost</p>
                <p className="mono text-3xl font-bold text-white mt-0.5">
                  {annualCostCents !== null ? `$${Math.round(annualCostCents / 100).toLocaleString()}` : '—'}
                </p>
                <p className="text-xs text-white/35 mt-1">Based on this bill period and decoded rates</p>
              </div>
              {trimCents != null && trimCents > 0 && (
                <div className="text-right">
                  <p className="text-xs" style={{ color: '#3DF07A' }}>WE CAN TRIM</p>
                  <p className="mono text-2xl font-bold" style={{ color: '#3DF07A' }}>${Math.round(trimCents / 100).toLocaleString()}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Upload options */}
      {!scanning && (
        <div className="flex flex-col gap-3 animate-fade-up delay-100">
          <h2 className="text-sm font-bold text-white/50 uppercase tracking-widest">
            {bill ? 'Re-upload' : 'Get started'}
          </h2>

          {/* Demo button */}
          <button
            onClick={handleDemo}
            disabled={uploading}
            className="w-full rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 active:scale-95"
            style={{ background: 'rgba(61,240,122,0.12)', border: '1px solid rgba(61,240,122,0.25)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#3DF07A' }}>
              <Sparkles size={18} color="#06251A" />
            </div>
            <div className="text-left flex-1">
              <p className="text-white font-semibold text-sm">Try with demo data</p>
              <p className="text-white/40 text-xs">Load a realistic example bill instantly</p>
            </div>
            <ChevronRight size={16} color="rgba(255,255,255,0.3)" />
          </button>

          {/* File upload */}
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-full rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(70,224,255,0.15)' }}>
              <Upload size={18} color="#46E0FF" />
            </div>
            <div className="text-left flex-1">
              <p className="text-white font-semibold text-sm">Upload bill (PDF or text)</p>
              <p className="text-white/40 text-xs">Select a PDF or text file of your bill</p>
            </div>
            <ChevronRight size={16} color="rgba(255,255,255,0.3)" />
          </button>
          <input ref={fileRef} type="file" accept=".txt,.pdf,text/*,application/pdf" className="hidden" onChange={handleFile} />

          {/* Paste text */}
          <button
            onClick={() => setShowPaste(!showPaste)}
            disabled={uploading}
            className="w-full rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(167,139,250,0.15)' }}>
              <FileText size={18} color="#A78BFA" />
            </div>
            <div className="text-left flex-1">
              <p className="text-white font-semibold text-sm">Paste bill text</p>
              <p className="text-white/40 text-xs">Copy-paste raw text from your bill</p>
            </div>
            <ChevronRight size={16} color="rgba(255,255,255,0.3)" />
          </button>

          {showPaste && (
            <div className="animate-fade-up">
              <textarea
                value={rawText}
                onChange={e => setRawText(e.target.value)}
                placeholder="Paste your bill text here…"
                rows={6}
                className="w-full rounded-2xl p-4 text-sm text-white/80 resize-none mono"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', outline: 'none' }}
              />
              <button
                onClick={handlePasteSubmit}
                disabled={!rawText.trim() || uploading}
                className="mt-2 w-full rounded-xl py-3 font-bold text-sm transition-all active:scale-95"
                style={{ background: '#3DF07A', color: '#06251A' }}
              >
                Analyse Bill
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-2xl p-4 flex items-center gap-3 animate-fade-up"
          style={{ background: 'rgba(255,107,91,0.1)', border: '1px solid rgba(255,107,91,0.3)' }}>
          <AlertCircle size={16} color="#FF6B5B" />
          <p className="text-sm" style={{ color: '#FF6B5B' }}>{error}</p>
        </div>
      )}
    </div>
  );
}
