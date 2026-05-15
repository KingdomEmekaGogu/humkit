import { useEffect, useState, useRef } from 'react';
import WaveformCanvas from '../components/WaveformCanvas';
import { INSTRUMENTS } from '../instruments';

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

export default function RecordScreen({ pipeline, selectedInstrumentId, setSelectedInstrumentId, onDone }) {
  const { phase, countdown, duration, volume, sequence, error, start, stop } = pipeline;
  const [sel, setSel] = useState(10);
  const [vis, setVis] = useState(false);
  const [preCount, setPreCount] = useState(null);
  const preCountRef = useRef(null);

  useEffect(() => { const t = setTimeout(() => setVis(true), 60); return () => clearTimeout(t); }, []);
  useEffect(() => { if (phase === 'done') onDone(); }, [phase, onDone]);

  const progress = duration > 0 ? ((duration - countdown) / duration) * 100 : 0;

  const handleBeginRecording = () => setPreCount(3);

  useEffect(() => {
    if (preCount === null) return;
    if (preCount === 0) {
      setPreCount(null);
      start(sel);
      return;
    }
    const t = setTimeout(() => setPreCount(prev => prev - 1), 1000);
    preCountRef.current = t;
    return () => clearTimeout(t);
  }, [preCount, sel, start]);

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

      {/* ── COUNTDOWN ── */}
      {preCount !== null && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.2rem' }}>
          <p style={{ ...cap, fontSize: '0.6rem' }}>get ready to hum</p>
          <p style={{
            fontFamily: 'Syncopate, sans-serif',
            fontWeight: 700,
            fontSize: 'clamp(5rem, 25vw, 10rem)',
            color: '#7A9AB5',
            lineHeight: 1,
            textShadow: '0 0 40px rgba(95,120,150,0.4)',
            transition: 'all 0.2s ease',
          }}>
            {preCount}
          </p>
        </div>
      )}

      {/* ── IDLE ── */}
      {phase === 'idle' && preCount === null && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.8rem', width: '100%', maxWidth: '400px' }}>

          {/* Instrument picker */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={cap}>Pick an instrument</p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))',
              gap: '0.45rem',
              width: '100%',
            }}>
              {INSTRUMENTS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setSelectedInstrumentId(id)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.65rem 0.3rem 0.5rem',
                    background: selectedInstrumentId === id ? 'rgba(95,120,150,0.1)' : 'transparent',
                    border: `1px solid ${selectedInstrumentId === id ? 'rgba(95,120,150,0.65)' : 'rgba(95,120,150,0.1)'}`,
                    color: selectedInstrumentId === id ? '#7A9AB5' : '#2E3E4A',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    WebkitTapHighlightColor: 'transparent',
                  }}
                >
                  <Icon />
                  <span style={{
                    fontFamily: 'Poppins', fontSize: '0.48rem',
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                    textAlign: 'center', lineHeight: 1.3,
                  }}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Duration picker */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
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
          </div>

          {/* Begin recording button */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
            <button
              onClick={handleBeginRecording}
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

            {/* Headphones tip */}
            <p style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 300,
              fontSize: '0.58rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#2A3A42',
              textAlign: 'center',
            }}>
              use headphones for best results
            </p>
          </div>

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