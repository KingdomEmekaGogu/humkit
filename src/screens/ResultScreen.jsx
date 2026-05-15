import { useState, useEffect, useRef, useCallback } from 'react';
import { INSTRUMENTS } from '../instruments';

const cap = {
  fontFamily: 'Poppins, sans-serif',
  fontWeight: 300,
  fontSize: '0.68rem',
  letterSpacing: '0.22em',
  textTransform: 'uppercase',
  color: '#4A5A65',
};

export default function ResultScreen({ pipeline, instrument, selectedInstrumentId, setSelectedInstrumentId, onReset }) {
  const { sequence } = pipeline;
  const { isReady, isPlaying, playSequence, stopPlayback, exportAudio } = instrument;
  const [showLoader, setShowLoader] = useState(true);
  const [vis, setVis] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => { const t = setTimeout(() => setVis(true), 50); return () => clearTimeout(t); }, []);

  const triggerLoader = useCallback(() => {
    setShowLoader(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShowLoader(false), 2000);
  }, []);

  useEffect(() => {
    triggerLoader();
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  // Hide loader early if instrument is already ready
  useEffect(() => {
    if (isReady && showLoader) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setShowLoader(false), 400);
    }
  }, [isReady]);

  const handleSelect = useCallback((id) => {
    if (id === selectedInstrumentId) return;
    stopPlayback();
    setSelectedInstrumentId(id);
    triggerLoader();
  }, [selectedInstrumentId, stopPlayback, setSelectedInstrumentId, triggerLoader]);

  const handleExport = useCallback(() => {
    exportAudio(sequence);
  }, [exportAudio, sequence]);

  const canPlay = isReady && !showLoader;

  return (
    <div style={{
      minHeight: '100dvh',
      background: '#080808',
      position: 'relative',
      opacity: vis ? 1 : 0,
      transition: 'opacity 0.7s ease',
    }}>

      {/* Loader overlay */}
      {showLoader && (
        <div style={{
          position: 'fixed', inset: 0,
          background: '#080808',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 100,
        }}>
          <div className="card">
            <div className="loader">
              <p>loading</p>
              <div className="words">
                <span className="word">strings</span>
                <span className="word">nodes</span>
                <span className="word">kits</span>
                <span className="word">voices</span>
                <span className="word">strings</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: 'clamp(2rem, 5vw, 3rem) clamp(1rem, 4vw, 2rem) 5rem',
        opacity: showLoader ? 0 : 1,
        transition: 'opacity 0.6s ease',
      }}>

        <h1 style={{
          fontFamily: 'Syncopate, sans-serif', fontWeight: 700,
          fontSize: 'clamp(1.8rem, 10vw, 6rem)',
          letterSpacing: '0.3em', color: '#D4E0E8',
          marginBottom: '0.6rem', textAlign: 'center',
        }}>
          HUMKIT
        </h1>

        <p style={cap}>{sequence.length} notes recorded</p>

        {/* Instrument grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))',
          gap: '0.5rem',
          width: '100%',
          maxWidth: '720px',
          margin: '2rem 0',
        }}>
          {INSTRUMENTS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => handleSelect(id)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: '0.4rem',
                padding: 'clamp(0.6rem, 2vw, 0.85rem) 0.4rem clamp(0.5rem, 1.5vw, 0.65rem)',
                background: selectedInstrumentId === id ? 'rgba(95,120,150,0.1)' : 'transparent',
                border: `1px solid ${selectedInstrumentId === id ? 'rgba(95,120,150,0.65)' : 'rgba(95,120,150,0.1)'}`,
                color: selectedInstrumentId === id ? '#7A9AB5' : '#2E3E4A',
                cursor: 'pointer',
                transition: 'all 0.22s ease',
                WebkitTapHighlightColor: 'transparent',
              }}
              onMouseEnter={e => { if (id !== selectedInstrumentId) { e.currentTarget.style.borderColor = 'rgba(95,120,150,0.3)'; e.currentTarget.style.color = '#4A5A65'; }}}
              onMouseLeave={e => { if (id !== selectedInstrumentId) { e.currentTarget.style.borderColor = 'rgba(95,120,150,0.1)'; e.currentTarget.style.color = '#2E3E4A'; }}}
            >
              <Icon />
              <span style={{
                fontFamily: 'Poppins', fontSize: 'clamp(0.46rem, 1.8vw, 0.55rem)',
                letterSpacing: '0.06em', textTransform: 'uppercase',
                textAlign: 'center', lineHeight: 1.3,
              }}>
                {label}
              </span>
            </button>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', width: '100%', maxWidth: '360px' }}>

          <button
            onClick={() => isPlaying ? stopPlayback() : playSequence(sequence)}
            disabled={!canPlay}
            style={{
              padding: '0.95rem',
              background: 'transparent',
              border: `1px solid ${isPlaying ? 'rgba(180,160,80,0.5)' : 'rgba(95,120,150,0.65)'}`,
              color: isPlaying ? '#C8B870' : '#C0CCD4',
              fontFamily: 'Poppins, sans-serif',
              fontSize: 'clamp(0.62rem, 2.5vw, 0.73rem)',
              letterSpacing: '0.3em', textTransform: 'uppercase',
              cursor: canPlay ? 'pointer' : 'default',
              opacity: canPlay ? 1 : 0.3,
              transition: 'all 0.25s ease',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {isPlaying ? 'Stop Playback' : 'Play My Hum'}
          </button>

          <button
            onClick={handleExport}
            disabled={!canPlay}
            style={{
              padding: '0.95rem',
              background: 'transparent',
              border: '1px solid rgba(95,120,150,0.35)',
              color: '#7A9AB5',
              fontFamily: 'Poppins, sans-serif',
              fontSize: 'clamp(0.62rem, 2.5vw, 0.73rem)',
              letterSpacing: '0.3em', textTransform: 'uppercase',
              cursor: canPlay ? 'pointer' : 'default',
              opacity: canPlay ? 1 : 0.2,
              transition: 'all 0.25s ease',
              WebkitTapHighlightColor: 'transparent',
            }}
            onMouseEnter={e => { if (canPlay) e.currentTarget.style.borderColor = 'rgba(95,120,150,0.65)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(95,120,150,0.35)'; }}
          >
            Export Recording
          </button>

          <button
            onClick={onReset}
            style={{
              background: 'none', border: 'none',
              color: '#253035',
              fontFamily: 'Poppins, sans-serif',
              fontSize: 'clamp(0.58rem, 2vw, 0.65rem)',
              letterSpacing: '0.22em', textTransform: 'uppercase',
              cursor: 'pointer', padding: '0.5rem',
              marginTop: '0.4rem',
              transition: 'color 0.2s',
              WebkitTapHighlightColor: 'transparent',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#5A6A75'}
            onMouseLeave={e => e.currentTarget.style.color = '#253035'}
          >
            Hum Again
          </button>
        </div>
      </div>
    </div>
  );
}