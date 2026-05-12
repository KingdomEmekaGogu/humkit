import { useRef, useState, useCallback } from 'react';
import { YIN } from 'pitchfinder';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const freqToNote = (freq) => {
  const midi = Math.round(69 + 12 * Math.log2(freq / 440));
  const octave = Math.floor(midi / 12) - 1;
  const noteName = NOTE_NAMES[((midi % 12) + 12) % 12];
  return { midi, noteName: `${noteName}${octave}` };
};

const VOLUME_THRESHOLD = 0.035;
const SMOOTH_WINDOW    = 3;    // median over last 5 frames
const DEBOUNCE_MS      = 40;   // note must hold for 80ms before recording

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

export function useAudioPipeline() {
  const [phase, setPhase]         = useState('idle');
  const [countdown, setCountdown] = useState(10);
  const [volume, setVolume]       = useState(0);
  const [sequence, setSequence]   = useState([]);
  const [error, setError]         = useState(null);
  const [audioContext, setAudioContext] = useState(null);
  const [duration, setDuration]   = useState(10);

  const audioContextRef  = useRef(null);
  const streamRef        = useRef(null);
  const processorRef     = useRef(null);
  const sequenceRef      = useRef([]);
  const startTimeRef     = useRef(null);
  const timerRef         = useRef(null);

  // Smoothing
  const midiWindowRef    = useRef([]);
  // Debounce
  const pendingNoteRef   = useRef(null); // { midi, since }
  const lastRecordedRef  = useRef(null);

  const stop = useCallback(() => {
    clearInterval(timerRef.current);
    processorRef.current?.disconnect();
    streamRef.current?.getTracks().forEach(t => t.stop());
    setSequence(sequenceRef.current);
    setPhase('done');
    setVolume(0);
  }, []);

  const start = useCallback(async (recordDuration) => {
    try {
      sequenceRef.current   = [];
      midiWindowRef.current = [];
      pendingNoteRef.current   = null;
      lastRecordedRef.current  = null;

      setSequence([]);
      setDuration(recordDuration);
      setCountdown(recordDuration);
      setPhase('recording');

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;

      const ac = new AudioContext();
      audioContextRef.current = ac;
      setAudioContext(ac);

      const source    = ac.createMediaStreamSource(stream);
      // Larger buffer = better low-freq resolution
      const processor = ac.createScriptProcessor(2048, 1, 1);
      processorRef.current = processor;

      const detectPitch = YIN({ sampleRate: ac.sampleRate, threshold: 0.1 });
      startTimeRef.current = performance.now();

      processor.onaudioprocess = (e) => {
        const buffer = e.inputBuffer.getChannelData(0);

        // RMS volume
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
        const rms = Math.sqrt(sum / buffer.length);
        setVolume(rms);

        if (rms < VOLUME_THRESHOLD) {
          midiWindowRef.current = [];
          pendingNoteRef.current = null;
          return;
        }

        const freq = detectPitch(buffer);

        if (freq && freq > 60 && freq < 1400) {
          const { midi, noteName } = freqToNote(freq);

          // Add to smoothing window
          midiWindowRef.current.push(midi);
          if (midiWindowRef.current.length > SMOOTH_WINDOW) {
            midiWindowRef.current.shift();
          }

          // Only act when window is full
          if (midiWindowRef.current.length < SMOOTH_WINDOW) return;

          const smoothedMidi = median(midiWindowRef.current);
          const now = performance.now();

          // Debounce: start pending if new note
          if (!pendingNoteRef.current || pendingNoteRef.current.midi !== smoothedMidi) {
            pendingNoteRef.current = { midi: smoothedMidi, noteName, since: now };
          }

          // Confirm note only after it's held for DEBOUNCE_MS
          if (
            pendingNoteRef.current &&
            pendingNoteRef.current.midi === smoothedMidi &&
            now - pendingNoteRef.current.since >= DEBOUNCE_MS &&
            smoothedMidi !== lastRecordedRef.current
          ) {
            lastRecordedRef.current = smoothedMidi;
            const time = (now - startTimeRef.current) / 1000;
            sequenceRef.current.push({ midi: smoothedMidi, noteName, time });
          }
        } else {
          midiWindowRef.current  = [];
          pendingNoteRef.current = null;
          lastRecordedRef.current = null;
        }
      };

      source.connect(processor);
      processor.connect(ac.destination);

      timerRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) { stop(); return 0; }
          return prev - 1;
        });
      }, 1000);

      setError(null);
    } catch (err) {
      setError('Mic access denied — please allow microphone permission.');
      setPhase('idle');
    }
  }, [stop]);

  const reset = useCallback(() => {
    audioContextRef.current?.close();
    sequenceRef.current = [];
    setSequence([]);
    setPhase('idle');
    setCountdown(10);
    setAudioContext(null);
  }, []);

  return { phase, countdown, duration, volume, sequence, error, audioContext, start, stop, reset };
}