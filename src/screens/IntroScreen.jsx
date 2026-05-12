import { useEffect, useState } from 'react';

export default function IntroScreen({ onDone }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = [
      setTimeout(() => setStep(1), 400),
      setTimeout(() => setStep(2), 1200),
      setTimeout(() => setStep(3), 3000),
      setTimeout(onDone, 3700),
    ];
    return () => t.forEach(clearTimeout);
  }, [onDone]);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#080808',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: '10px', zIndex: 1000,
      opacity: step === 3 ? 0 : 1,
      transition: step === 3 ? 'opacity 0.7s ease' : 'none',
    }}>
      <p style={{
        fontFamily: 'Poppins, sans-serif', fontWeight: 300,
        fontSize: '0.68rem', letterSpacing: '0.38em', textTransform: 'uppercase', color: '#5A6A75',
        opacity: step >= 1 ? 1 : 0,
        transform: step >= 1 ? 'translateY(0)' : 'translateY(5px)',
        transition: 'opacity 0.8s ease, transform 0.8s ease',
      }}>
        powered by
      </p>
      <h1 style={{
        fontFamily: 'Syncopate, sans-serif', fontWeight: 700,
        fontSize: 'clamp(1.6rem, 5vw, 3.2rem)', letterSpacing: '0.2em', color: '#7A9AB5',
        opacity: step >= 2 ? 1 : 0,
        transform: step >= 2 ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.9s ease 0.1s, transform 0.9s ease 0.1s',
      }}>
        BRANCHWATER
      </h1>
    </div>
  );
}