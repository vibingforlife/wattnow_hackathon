// Watt — the bolt mascot. mood: 'cheap' | 'peak' | 'win' | 'night' | 'think'
export default function WattMascot({ mood = 'cheap', size = 80 }) {
  const colors = {
    cheap: { body: '#3DF07A', face: '#06251A', glow: 'rgba(61,240,122,0.5)' },
    peak: { body: '#FF6B5B', face: '#2B0A06', glow: 'rgba(255,107,91,0.5)' },
    win: { body: '#FFE14D', face: '#2B2000', glow: 'rgba(255,225,77,0.5)' },
    night: { body: '#46E0FF', face: '#002B2B', glow: 'rgba(70,224,255,0.4)' },
    think: { body: '#A78BFA', face: '#1A0B2B', glow: 'rgba(167,139,250,0.4)' },
  };
  const c = colors[mood] || colors.cheap;

  const animClass = mood === 'cheap' ? 'animate-buzz' : mood === 'think' ? '' : 'animate-bob';

  const eyes = {
    cheap: (
      <>
        <circle cx="34" cy="44" r="4" fill={c.face} />
        <circle cx="66" cy="44" r="4" fill={c.face} />
        {/* sparkle eyes */}
        <circle cx="36" cy="42" r="1.5" fill="white" opacity="0.8" />
        <circle cx="68" cy="42" r="1.5" fill="white" opacity="0.8" />
      </>
    ),
    peak: (
      <>
        {/* worried slant */}
        <ellipse cx="34" cy="44" rx="4" ry="3" fill={c.face} transform="rotate(-10 34 44)" />
        <ellipse cx="66" cy="44" rx="4" ry="3" fill={c.face} transform="rotate(10 66 44)" />
        {/* sweat drop */}
        <ellipse cx="76" cy="52" rx="2" ry="3" fill="#46E0FF" opacity="0.7" />
      </>
    ),
    win: (
      <>
        {/* happy arcs */}
        <path d="M30 44 Q34 40 38 44" stroke={c.face} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M62 44 Q66 40 70 44" stroke={c.face} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* star burst */}
        <text x="78" y="30" fontSize="12" fill="#FFE14D">★</text>
      </>
    ),
    night: (
      <>
        {/* closed sleepy */}
        <path d="M30 44 Q34 48 38 44" stroke={c.face} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M62 44 Q66 48 70 44" stroke={c.face} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* zzz */}
        <text x="72" y="28" fontSize="10" fill="white" opacity="0.6">z</text>
        <text x="76" y="22" fontSize="8" fill="white" opacity="0.4">z</text>
      </>
    ),
    think: (
      <>
        <circle cx="34" cy="44" r="3" fill={c.face} />
        <circle cx="66" cy="44" r="3" fill={c.face} />
        {/* thought dots */}
        <circle cx="78" cy="30" r="2" fill="white" opacity="0.5" />
        <circle cx="82" cy="24" r="3" fill="white" opacity="0.4" />
        <circle cx="86" cy="17" r="4" fill="white" opacity="0.3" />
      </>
    ),
  };

  return (
    <div
      className={animClass}
      style={{
        width: size,
        height: size,
        filter: `drop-shadow(0 0 ${size * 0.2}px ${c.glow})`,
        display: 'inline-block',
      }}
    >
      <svg viewBox="0 0 100 120" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
        {/* bolt body */}
        <polygon
          points="60,5 25,58 48,58 40,115 75,52 52,52"
          fill={c.body}
          stroke={c.body}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* face overlay on bolt centre */}
        <ellipse cx="50" cy="55" rx="18" ry="16" fill={c.body} />
        {/* eyes */}
        {eyes[mood]}
        {/* mouth */}
        {mood === 'cheap' && (
          <path d="M40 60 Q50 68 60 60" stroke={c.face} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        )}
        {mood === 'peak' && (
          <path d="M41 63 Q50 58 59 63" stroke={c.face} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        )}
        {mood === 'win' && (
          <path d="M38 60 Q50 70 62 60" stroke={c.face} strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        {mood === 'night' && (
          <path d="M43 62 Q50 60 57 62" stroke={c.face} strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
        {mood === 'think' && (
          <path d="M43 62 Q50 65 57 62" stroke={c.face} strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}