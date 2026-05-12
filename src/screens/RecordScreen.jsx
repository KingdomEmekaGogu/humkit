import { useEffect, useState } from 'react';
import WaveformCanvas from '../components/WaveformCanvas';

const DURATIONS = [
  { value: 10, label: '10s' },
  { value: 20, label: '20s' },
  { value: 30, label: '30s' },
];

const cap = {
  fontFamily: 'Poppins, sans-serif',
  fontWeight: 300,
  fontSize: '0.68rem',
  letterSpacing: '0.22em',
  textTransform: 'uppercase',
  color: '#4A5A65',
};

export default function RecordScreen({ pipeline, onDone }) {
  const { phase, countdown, duration, volume, sequence, error, start, stop } = pipeline;
  const [sel, setSel] = useState(10);
  const [vis, setVis] = useState(false);

  useEffect(() => { const t = setTimeout(() => setVis(true), 60); return () => clearTimeout(t); }, []);
  useEffect(() => { if (phase === 'done') onDone(); }, [phase, onDone]);

  const progress = duration > 0 ? ((duration - countdown) / duration) * 100 : 0;

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#080808',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1.25rem',
      opacity: vis ? 1 : 0,
      transition: 'opacity 0.7s ease',
    }}>

      <h1 style={{
        fontFamily: 'Syncopate, sans-serif',
        fontWeight: 700,
        fontSize: 'clamp(1.8rem, 10vw, 6rem)',
        letterSpacing: '0.3em',
        color: '#D4E0E8',
        marginBottom: '2.5rem',
        textAlign: 'center',
      }}>
        HUMKIT
      </h1>

      {error && (
        <p style={{ color: '#e07070', fontSize: '0.72rem', marginBottom: '1.5rem', letterSpacing: '0.05em', textAlign: 'center' }}>
          {error}
        </p>
      )}

      {/* ── IDLE ── */}
      {phase === 'idle' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.8rem', width: '100%', maxWidth: '360px' }}>
          <p style={cap}>Select duration</p>

          <div style={{ display: 'flex', gap: '0.6rem', width: '100%' }}>
            {DURATIONS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setSel(value)}
                style={{
                  flex: 1,
                  padding: '0.9rem 0',
                  background: sel === value ? 'rgba(95,120,150,0.12)' : 'transparent',
                  border: `1px solid ${sel === value ? 'rgba(95,120,150,0.75)' : 'rgba(95,120,150,0.18)'}`,
                  color: sel === value ? '#C0CCD4' : '#3A4A55',
                  fontFamily: 'Poppins, sans-serif',
                  fontSize: 'clamp(0.68rem, 3vw, 0.78rem)',
                  letterSpacing: '0.15em',
                  cursor: 'pointer',
                  transition: 'all 0.22s ease',
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            onClick={() => start(sel)}
            style={{
              width: '100%',
              padding: '0.95rem',
              background: 'transparent',
              border: '1px solid rgba(95,120,150,0.65)',
              color: '#C0CCD4',
              fontFamily: 'Poppins, sans-serif',
              fontSize: 'clamp(0.65rem, 2.5vw, 0.75rem)',
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              WebkitTapHighlightColor: 'transparent',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(95,120,150,0.09)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
          >
            Begin Recording
          </button>
        </div>
      )}

      {/* ── RECORDING ── */}
      {phase === 'recording' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem', width: '100%', maxWidth: '520px' }}>
          <p style={cap}>
            {sequence.length > 0 ? `${sequence.length} notes captured` : 'hum something...'}
          </p>

          <div style={{
            width: '100%',
            borderTop: '1px solid rgba(95,120,150,0.08)',
            borderBottom: '1px solid rgba(95,120,150,0.08)',
            padding: '0.5rem 0',
          }}>
            <WaveformCanvas volume={volume} isRecording={true} />
          </div>

          {/* Progress bar */}
          <div style={{ width: '100%' }}>
            <div style={{ width: '100%', height: '1px', background: 'rgba(95,120,150,0.12)', position: 'relative' }}>
              <div style={{
                position: 'absolute', top: 0, left: 0, height: '1px',
                width: `${progress}%`,
                background: 'rgba(95,120,150,0.75)',
                transition: 'width 0.9s linear',
                boxShadow: '0 0 8px rgba(95,120,150,0.45)',
              }}/>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.45rem' }}>
              <span style={{ ...cap, fontSize: '0.58rem' }}>{duration - countdown}s</span>
              <span style={{ ...cap, fontSize: '0.58rem' }}>{duration}s</span>
            </div>
          </div>

          <button
            onClick={stop}
            style={{
              padding: '0.9rem clamp(2rem, 8vw, 3rem)',
              background: 'transparent',
              border: '1px solid rgba(160,80,80,0.4)',
              color: '#B89090',
              fontFamily: 'Poppins, sans-serif',
              fontSize: 'clamp(0.62rem, 2.5vw, 0.72rem)',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              WebkitTapHighlightColor: 'transparent',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(160,80,80,0.07)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
          >
            Stop Recording
          </button>
        </div>
      )}
    </div>
  );
}