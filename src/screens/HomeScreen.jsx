import { useEffect, useState } from 'react';

const WavyLine = () => (
  <svg viewBox="0 0 1200 40" preserveAspectRatio="none" width="100%" height="24" fill="none">
    <path
      d="M0,20 C60,5 90,35 150,20 C210,5 240,35 300,20 C360,5 390,35 450,20 C510,5 540,35 600,20 C660,5 690,35 750,20 C810,5 840,35 900,20 C960,5 990,35 1050,20 C1110,5 1140,35 1200,20"
      stroke="#5F7896" strokeWidth="1.5" strokeLinecap="round" opacity="0.55"
    />
  </svg>
);

const HumIllustration = () => (
  <svg viewBox="0 0 100 80" fill="none" stroke="#5F7896" strokeLinecap="round" strokeLinejoin="round" width="52" height="44">
    <rect x="38" y="10" width="24" height="30" rx="12" strokeWidth="1.5"/>
    <path d="M28 36c0 12 9 20 22 20s22-8 22-20" strokeWidth="1.5"/>
    <line x1="50" y1="56" x2="50" y2="65" strokeWidth="1.5"/>
    <line x1="36" y1="65" x2="64" y2="65" strokeWidth="1.5"/>
    <path d="M24 30 C20 32 20 40 24 42" strokeWidth="1.2" opacity="0.55"/>
    <path d="M16 26 C10 30 10 42 16 46" strokeWidth="1.2" opacity="0.35"/>
  </svg>
);

const PianoIllustration = () => (
  <svg viewBox="0 0 100 80" fill="none" stroke="#5F7896" strokeLinecap="round" strokeLinejoin="round" width="52" height="44">
    <rect x="5" y="20" width="90" height="44" rx="3" strokeWidth="1.5"/>
    <line x1="20" y1="20" x2="20" y2="64" strokeWidth="1.2"/>
    <line x1="35" y1="20" x2="35" y2="64" strokeWidth="1.2"/>
    <line x1="50" y1="20" x2="50" y2="64" strokeWidth="1.2"/>
    <line x1="65" y1="20" x2="65" y2="64" strokeWidth="1.2"/>
    <line x1="80" y1="20" x2="80" y2="64" strokeWidth="1.2"/>
    <rect x="13" y="20" width="9" height="27" rx="1" fill="#5F7896" opacity="0.38" strokeWidth="0"/>
    <rect x="28" y="20" width="9" height="27" rx="1" fill="#5F7896" opacity="0.38" strokeWidth="0"/>
    <rect x="55" y="20" width="9" height="27" rx="1" fill="#5F7896" opacity="0.38" strokeWidth="0"/>
    <rect x="70" y="20" width="9" height="27" rx="1" fill="#5F7896" opacity="0.38" strokeWidth="0"/>
  </svg>
);

const NoteIllustration = () => (
  <svg viewBox="0 0 100 80" fill="none" stroke="#5F7896" strokeLinecap="round" strokeLinejoin="round" width="52" height="44">
    <circle cx="28" cy="58" r="10" strokeWidth="1.5"/>
    <circle cx="62" cy="50" r="10" strokeWidth="1.5"/>
    <line x1="38" y1="58" x2="38" y2="16" strokeWidth="1.5"/>
    <line x1="72" y1="50" x2="72" y2="8" strokeWidth="1.5"/>
    <line x1="38" y1="16" x2="72" y2="8" strokeWidth="1.5"/>
  </svg>
);

const steps = [
  { Ill: HumIllustration,   text: 'Hum into device'    },
  { Ill: PianoIllustration, text: 'Pick an instrument' },
  { Ill: NoteIllustration,  text: 'Get your output'    },
];

export default function HomeScreen({ onStart }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), 60); return () => clearTimeout(t); }, []);

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#080808',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingBottom: '4rem',
      opacity: vis ? 1 : 0,
      transform: vis ? 'translateY(0)' : 'translateY(10px)',
      transition: 'opacity 0.9s ease, transform 0.9s ease',
    }}>

      {/* Title */}
      <div style={{ width: '100%', padding: '2.2rem 1rem 0', overflow: 'hidden' }}>
        <h1 style={{
          fontFamily: 'Syncopate, sans-serif',
          fontWeight: 700,
          fontSize: 'clamp(2.2rem, 14vw, 9rem)',
          letterSpacing: '0.18em',
          color: '#D4E0E8',
          textAlign: 'center',
          lineHeight: 1,
        }}>
          HUMKIT
        </h1>
      </div>

      {/* Wavy line */}
      <div style={{ width: '100%', marginTop: '0.9rem' }}>
        <WavyLine />
      </div>

      {/* Double-border showcase */}
      <div style={{
        margin: '2rem 1.25rem 0',
        width: 'calc(100% - 2.5rem)',
        maxWidth: '860px',
        border: '1px solid rgba(95,120,150,0.6)',
        padding: '3px',
      }}>
        <div style={{
          border: '1px solid rgba(95,120,150,0.18)',
          padding: 'clamp(1.5rem, 5vw, 2.5rem) clamp(0.75rem, 4vw, 1.5rem)',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          {steps.map(({ Ill, text }, i) => (
            <div key={i} style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.8rem',
              flex: 1,
            }}>
              <Ill />
              <p style={{
                fontFamily: 'Poppins, sans-serif',
                fontWeight: 300,
                fontSize: 'clamp(0.52rem, 2.2vw, 0.68rem)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#4A5A65',
                textAlign: 'center',
                lineHeight: 1.4,
              }}>
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onStart}
        style={{
          marginTop: '2.5rem',
          background: 'transparent',
          border: '1px solid rgba(95,120,150,0.6)',
          color: '#C0CCD4',
          fontFamily: 'Poppins, sans-serif',
          fontWeight: 400,
          fontSize: 'clamp(0.62rem, 2.5vw, 0.75rem)',
          letterSpacing: '0.35em',
          textTransform: 'uppercase',
          padding: '0.9rem clamp(2rem, 8vw, 3.5rem)',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          WebkitTapHighlightColor: 'transparent',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(95,120,150,0.08)'; e.currentTarget.style.borderColor = 'rgba(139,165,188,0.85)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(95,120,150,0.6)'; }}
      >
        Start Humming
      </button>

    </div>
  );
}