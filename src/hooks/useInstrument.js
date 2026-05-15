import { useRef, useState, useCallback, useEffect } from 'react';
import Soundfont from 'soundfont-player';

// Convert float32 PCM to a WAV blob — no MediaRecorder needed
function encodeWAV(channelData, sampleRate) {
  const length = channelData.length;
  const buffer = new ArrayBuffer(44 + length * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  const clamp = (v) => Math.max(-1, Math.min(1, v));

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, length * 2, true);

  for (let i = 0; i < length; i++) {
    view.setInt16(44 + i * 2, clamp(channelData[i]) * 0x7fff, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function useInstrument(audioContext, instrumentId) {
  const [isLoading, setIsLoading]   = useState(false);
  const [isReady, setIsReady]       = useState(false);
  const [isPlaying, setIsPlaying]   = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const instrumentRef = useRef(null);
  const timeoutsRef   = useRef([]);
  const gainNodeRef   = useRef(null);

  useEffect(() => {
    if (!audioContext || audioContext.state === 'closed' || !instrumentId) return;

    setIsReady(false);
    setIsLoading(true);

    const gainNode = audioContext.createGain();
    gainNode.connect(audioContext.destination);
    gainNodeRef.current = gainNode;

    Soundfont.instrument(audioContext, instrumentId, {
      soundfont: 'MusyngKite',
      format: 'mp3',
    }).then((inst) => {
      instrumentRef.current = inst;
      setIsLoading(false);
      setIsReady(true);
    }).catch(() => setIsLoading(false));

    return () => { try { gainNode.disconnect(); } catch (_) {} };
  }, [audioContext, instrumentId]);

  const stopPlayback = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setIsPlaying(false);
  }, []);

  const _scheduleSequence = useCallback((sequence, destination) => {
    const lastTime = sequence[sequence.length - 1].time;
    sequence.forEach(({ midi, time }, i) => {
      const nextTime = sequence[i + 1]?.time ?? time + 0.6;
      const duration = Math.min(nextTime - time, 1.2);
      const t = setTimeout(() => {
        instrumentRef.current?.play(midi, 0, { gain: 2, duration, destination });
      }, time * 1000);
      timeoutsRef.current.push(t);
    });
    return lastTime;
  }, []);

  const playSequence = useCallback((sequence) => {
    if (!instrumentRef.current || !isReady || !sequence.length) return;
    stopPlayback();
    setIsPlaying(true);
    const lastTime = _scheduleSequence(sequence, gainNodeRef.current);
    const t = setTimeout(() => setIsPlaying(false), (lastTime + 1.5) * 1000);
    timeoutsRef.current.push(t);
  }, [isReady, stopPlayback, _scheduleSequence]);

  const exportAudio = useCallback(async (sequence) => {
    if (!instrumentRef.current || !isReady || !sequence.length) return;

    try {
      setIsExporting(true);

      const lastTime = sequence[sequence.length - 1].time;
      const totalDuration = lastTime + 2.0;
      const sampleRate = 44100;

      // OfflineAudioContext renders silently — works on iOS Safari, no MediaRecorder needed
      const offlineCtx = new OfflineAudioContext(1, Math.ceil(sampleRate * totalDuration), sampleRate);

      // Load instrument into offline context
      const offlineInst = await Soundfont.instrument(offlineCtx, instrumentId, {
        soundfont: 'MusyngKite',
        format: 'mp3',
      });

      // Schedule all notes
      sequence.forEach(({ midi, time }, i) => {
        const nextTime = sequence[i + 1]?.time ?? time + 0.6;
        const duration = Math.min(nextTime - time, 1.2);
        offlineInst.play(midi, offlineCtx.currentTime + time, { gain: 2, duration });
      });

      // Render and encode to WAV
      const renderedBuffer = await offlineCtx.startRendering();
      const channelData = renderedBuffer.getChannelData(0);
      const wavBlob = encodeWAV(channelData, sampleRate);

      // Trigger download
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'humkit-output.wav';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  }, [isReady, instrumentId]);

  return { isLoading, isReady, isPlaying, isExporting, playSequence, stopPlayback, exportAudio };
}