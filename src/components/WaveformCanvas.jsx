import { useRef, useEffect } from 'react';

export default function WaveformCanvas({ volume, isRecording }) {
  const canvasRef  = useRef(null);
  const animRef    = useRef(null);
  const volRef     = useRef(0);
  const histRef    = useRef([]);
  const frameRef   = useRef(0);

  useEffect(() => { volRef.current = volume; }, [volume]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const draw = () => {
      frameRef.current++;
      animRef.current = requestAnimationFrame(draw);

      const v = isRecording ? volRef.current : 0;
      histRef.current.push(v);
      if (histRef.current.length > W / 2) histRef.current.shift();

      ctx.clearRect(0, 0, W, H);

      const hist = histRef.current;
      if (hist.length < 2) return;

      ctx.beginPath();
      ctx.strokeStyle = '#5F7896';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(95,120,150,0.5)';

      for (let i = 0; i < hist.length; i++) {
        const x = (i / hist.length) * W;
        const amp = hist[i] * H * 0.44;
        const y = H / 2 + amp * Math.sin(i * 0.18 + frameRef.current * 0.035);
        i === 0 ? ctx.moveTo(x, H / 2) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [isRecording]);

  return (
    <canvas
      ref={canvasRef}
      width={700}
      height={80}
      style={{ width: '100%', height: '70px', display: 'block' }}
    />
  );
}