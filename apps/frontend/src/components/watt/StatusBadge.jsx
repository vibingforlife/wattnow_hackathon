// Pop-style sticker badge with Aurora glow
export default function StatusBadge({ status = 'cheap', size = 'md' }) {
  const config = {
    cheap: {
      label: '⚡ CHEAP NOW',
      bg: '#3DF07A',
      text: '#06251A',
      glow: 'animate-glow-green',
    },
    medium: {
      label: '〰 STEADY',
      bg: '#FFE14D',
      text: '#2B2000',
      glow: 'animate-glow-yellow',
    },
    high: {
      label: '🔥 PEAK ALERT',
      bg: '#FF6B5B',
      text: '#2B0A06',
      glow: 'animate-glow-coral',
    },
    caution: {
      label: '⚠ RISING',
      bg: '#FFE14D',
      text: '#2B2000',
      glow: 'animate-glow-yellow',
    },
    low: {
      label: '✓ LOW',
      bg: '#3DF07A',
      text: '#06251A',
      glow: 'animate-glow-green',
    },
  };

  const c = config[status] || config.medium;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 rounded-full',
    md: 'text-sm px-3 py-1 rounded-full',
    lg: 'text-base px-4 py-1.5 rounded-full',
  };

  return (
    <span
      className={`inline-block font-bold tracking-wide ${sizeClasses[size]} ${c.glow}`}
      style={{ backgroundColor: c.bg, color: c.text, fontFamily: "'Bricolage Grotesque', sans-serif" }}
    >
      {c.label}
    </span>
  );
}