import { Zap, BarChart3, FileText, Settings, PiggyBank } from 'lucide-react';

const tabs = [
  { id: 'now', label: 'Now', icon: Zap },
  { id: 'plan', label: 'Plan', icon: BarChart3 },
  { id: 'bill', label: 'Bill', icon: FileText },
  { id: 'savings', label: 'Savings', icon: PiggyBank },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-2 pb-safe"
      style={{
        background: 'rgba(11,27,43,0.95)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
        paddingTop: '10px',
      }}
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className="flex flex-col items-center gap-0.5 min-w-[56px] transition-all duration-200"
            style={{ opacity: active ? 1 : 0.45 }}
          >
            <div
              className="relative flex items-center justify-center w-10 h-10 rounded-2xl transition-all duration-200"
              style={active ? { background: 'rgba(61,240,122,0.15)' } : {}}
            >
              <Icon
                size={22}
                style={{ color: active ? '#3DF07A' : 'white' }}
                strokeWidth={active ? 2.5 : 1.8}
              />
              {active && (
                <span
                  className="absolute -bottom-1 w-1 h-1 rounded-full"
                  style={{ background: '#3DF07A' }}
                />
              )}
            </div>
            <span
              className="text-[10px] font-semibold tracking-wide"
              style={{ color: active ? '#3DF07A' : 'rgba(255,255,255,0.45)', fontFamily: "'Bricolage Grotesque', sans-serif" }}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
