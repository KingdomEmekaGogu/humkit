import { useState, useCallback } from 'react';
import { useAudioPipeline } from './hooks/useAudioPipeline';
import IntroScreen  from './screens/IntroScreen';
import HomeScreen   from './screens/HomeScreen';
import RecordScreen from './screens/RecordScreen';
import ResultScreen from './screens/ResultScreen';

export default function App() {
  const [page, setPage] = useState('intro');
  const pipeline = useAudioPipeline();

  const handleReset = useCallback(() => {
    pipeline.reset();
    setPage('home');
  }, [pipeline]);

  return (
    <>
      {page === 'intro'  && <IntroScreen  onDone={() => setPage('home')} />}
      {page === 'home'   && <HomeScreen   onStart={() => setPage('record')} />}
      {page === 'record' && <RecordScreen pipeline={pipeline} onDone={() => setPage('result')} />}
      {page === 'result' && <ResultScreen pipeline={pipeline} onReset={handleReset} />}
    </>
  );
}