import { useRef, useState, useCallback, useEffect } from 'react';
import Soundfont from 'soundfont-player';

export function useInstrument(audioContext, instrumentId) {
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady]     = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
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

  const exportAudio = useCallback((sequence) => {
    if (!instrumentRef.current || !isReady || !gainNodeRef.current || !sequence.length) return;
    try {
      const mediaStreamDest = audioContext.createMediaStreamDestination();
      gainNodeRef.current.connect(mediaStreamDest);

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : 'audio/webm';
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

      const recorder = new MediaRecorder(mediaStreamDest.stream, { mimeType });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        try { gainNodeRef.current?.disconnect(mediaStreamDest); } catch (_) {}
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `humkit-output.${ext}`;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
      };

      recorder.start();
      stopPlayback();
      setIsPlaying(true);
      const lastTime = _scheduleSequence(sequence, gainNodeRef.current);
      const t = setTimeout(() => { recorder.stop(); setIsPlaying(false); }, (lastTime + 2) * 1000);
      timeoutsRef.current.push(t);
    } catch (err) { console.error('Export failed:', err); }
  }, [isReady, audioContext, stopPlayback, _scheduleSequence]);

  return { isLoading, isReady, isPlaying, playSequence, stopPlayback, exportAudio };
}