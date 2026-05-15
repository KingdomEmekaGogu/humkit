import { useState, useCallback } from 'react';
import { useAudioPipeline } from './hooks/useAudioPipeline';
import { useInstrument } from './hooks/useInstrument';
import { INSTRUMENTS } from './instruments';
import IntroScreen  from './screens/IntroScreen';
import HomeScreen   from './screens/HomeScreen';
import RecordScreen from './screens/RecordScreen';
import ResultScreen from './screens/ResultScreen';

export default function App() {
  const [page, setPage] = useState('intro');
  const [selectedInstrumentId, setSelectedInstrumentId] = useState(INSTRUMENTS[0].id);
  const pipeline = useAudioPipeline();
  const instrument = useInstrument(pipeline.audioContext, selectedInstrumentId);

  const handleReset = useCallback(() => {
    pipeline.reset();
    setPage('home');
  }, [pipeline]);

  return (
    <>
      {page === 'intro' && (
        <IntroScreen onDone={() => setPage('home')} />
      )}
      {page === 'home' && (
        <HomeScreen onStart={() => setPage('record')} />
      )}
      {page === 'record' && (
        <RecordScreen
          pipeline={pipeline}
          selectedInstrumentId={selectedInstrumentId}
          setSelectedInstrumentId={setSelectedInstrumentId}
          onDone={() => setPage('result')}
        />
      )}
      {page === 'result' && (
        <ResultScreen
          pipeline={pipeline}
          instrument={instrument}
          selectedInstrumentId={selectedInstrumentId}
          setSelectedInstrumentId={setSelectedInstrumentId}
          onReset={handleReset}
        />
      )}
    </>
  );
}