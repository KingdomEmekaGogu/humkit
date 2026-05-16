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

export default function ResultScreen({ pipeline, instrument, selectedInstrumentId, onReset }) {
  const { sequence } = pipeline;
  const { isReady, isPlaying, playSequence, stopPlayback, exportAudio } = instrument;
  const [showLoader, setShowLoader] = useState(true);
  const [vis, setVis] = useState(false);
  const timerRef = useRef(null);

  const selectedInstrument = INSTRUMENTS.find(i => i.id === selectedInstrumentId);

  useEffect(() => { const t = setTimeout(() => setVis(true), 50); return () => clearTimeout(t); }, []);

  useEffect(() => {
    setShowLoader(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShowLoader(false), 2000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  useEffect(() => {
    if (isReady && showLoader) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setShowLoader(false), 400);
    }
  }, [isReady]);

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
        {pipeline.detectedKey && (
  <p style={{ ...cap, marginTop: '0.3rem', color: '#5F7896' }}>
    key of {pipeline.detectedKey}
  </p>
)}

        {/* Selected instrument display */}
        {selectedInstrument && (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            gap: '0.75rem',
            margin: '2.5rem 0',
            padding: '2rem 3rem',
            border: '1px solid rgba(95,120,150,0.2)',
            color: '#7A9AB5',
          }}>
            <selectedInstrument.Icon />
            <p style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 300,
              fontSize: '0.65rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#5F7896',
            }}>
              {selectedInstrument.label}
            </p>
          </div>
        )}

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