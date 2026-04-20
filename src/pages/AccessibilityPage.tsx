import { useState } from 'react';
import { SAMPLE_QUERIES } from '../data/mockData';
import TokenDisplay from '../components/TokenDisplay';
import { Token } from '../types';

export default function AccessibilityPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState<number | null>(null);
  const [response, setResponse] = useState('');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const processQuery = (idx: number) => {
    setSelectedQuery(idx);
    setIsProcessing(true);
    setResponse('');
    setTokens([]);
    setTimeout(() => {
      setTokens(SAMPLE_QUERIES[idx].tokens as Token[]);
      setTimeout(() => {
        setResponse(SAMPLE_QUERIES[idx].response);
        setIsProcessing(false);
      }, 800);
    }, 600);
  };

  const handleSpeak = () => {
    if ('speechSynthesis' in window && response) {
      window.speechSynthesis.cancel();
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(response);
      utterance.rate = playbackSpeed;
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleStop = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const textSizeClass = largeText ? 'text-xl' : 'text-base';
  const bgClass = highContrast ? 'bg-black' : 'bg-slate-950';
  const cardClass = highContrast ? 'bg-gray-900 border-white/40' : 'glass border-white/10';
  const textClass = highContrast ? 'text-white' : 'text-white';
  const subTextClass = highContrast ? 'text-gray-200' : 'text-gray-400';

  return (
    <div className={`min-h-screen ${bgClass} text-white pt-16 transition-all`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className={`font-black ${textClass} mb-2 ${largeText ? 'text-4xl' : 'text-3xl'}`}>
            ♿ Accessibility Mode
          </h1>
          <p className={`${subTextClass} ${textSizeClass}`}>
            Simple, voice-first interface for everyone
          </p>
        </div>

        {/* Accessibility Controls */}
        <div className={`p-5 rounded-2xl border mb-6 ${cardClass}`}>
          <h2 className={`font-bold mb-4 ${textClass} ${largeText ? 'text-xl' : 'text-base'}`}>⚙️ Display Settings</h2>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setLargeText(!largeText)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all ${
                largeText
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              } ${textSizeClass}`}
            >
              🔤 {largeText ? 'Large Text: ON' : 'Large Text: OFF'}
            </button>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all ${
                highContrast
                  ? 'bg-yellow-500 text-black shadow-lg'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              } ${textSizeClass}`}
            >
              🌓 {highContrast ? 'High Contrast: ON' : 'High Contrast: OFF'}
            </button>
          </div>
          <div className="mt-4">
            <label className={`block mb-2 font-medium ${textClass} ${largeText ? 'text-lg' : 'text-sm'}`}>
              🔊 Speech Speed: {playbackSpeed}x
            </label>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.25"
              value={playbackSpeed}
              onChange={e => setPlaybackSpeed(parseFloat(e.target.value))}
              className="w-full h-3 accent-indigo-500"
            />
            <div className={`flex justify-between text-xs mt-1 ${subTextClass}`}>
              <span>0.5x (Slow)</span>
              <span>1x (Normal)</span>
              <span>1.5x (Fast)</span>
            </div>
          </div>
        </div>

        {/* Voice Input */}
        <div className={`p-6 rounded-2xl border mb-6 text-center ${cardClass}`}>
          <h2 className={`font-bold mb-5 ${textClass} ${largeText ? 'text-2xl' : 'text-lg'}`}>🎤 Speak Your Request</h2>
          <div className="relative inline-block mb-4">
            {isRecording && (
              <div className="absolute inset-0 rounded-full border-4 border-red-500/50 pulse-ring scale-125" />
            )}
            <button
              onClick={() => setIsRecording(!isRecording)}
              className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl transition-all shadow-2xl ${
                isRecording
                  ? 'bg-red-600 hover:bg-red-500 shadow-red-500/40 scale-110'
                  : 'bg-gradient-to-br from-indigo-600 to-purple-600 hover:scale-105 shadow-indigo-500/30'
              }`}
              aria-label={isRecording ? 'Stop recording' : 'Start recording'}
            >
              {isRecording ? '⏹️' : '🎤'}
            </button>
          </div>
          <div className={`${subTextClass} ${largeText ? 'text-lg' : 'text-sm'}`}>
            {isRecording ? '🔴 Listening... Tap to stop' : 'Tap the microphone to speak'}
          </div>
        </div>

        {/* Sample Queries — Large Buttons */}
        <div className={`p-5 rounded-2xl border mb-6 ${cardClass}`}>
          <h2 className={`font-bold mb-4 ${textClass} ${largeText ? 'text-xl' : 'text-base'}`}>💡 Try These Examples</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_QUERIES.map((q, i) => (
              <button
                key={i}
                onClick={() => processQuery(i)}
                className={`p-4 rounded-xl text-left transition-all border ${
                  selectedQuery === i
                    ? 'bg-indigo-600/30 border-indigo-400/60 text-white'
                    : 'bg-white/5 border-white/10 text-gray-200 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <div className={`flex items-center gap-2 mb-2 font-bold ${largeText ? 'text-xl' : 'text-base'}`}>
                  <span className="text-2xl">{q.intents[0]?.icon}</span>
                  <span>{q.intents[0]?.displayLabel}</span>
                </div>
                <div className={`italic ${subTextClass} ${largeText ? 'text-base' : 'text-sm'}`}>
                  "{q.text}"
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className={`p-6 rounded-2xl border mb-6 text-center ${cardClass}`}>
            <div className="text-4xl mb-3 animate-spin">⚙️</div>
            <div className={`${textClass} font-bold ${largeText ? 'text-xl' : 'text-base'}`}>Processing your request...</div>
          </div>
        )}

        {/* Language Tags */}
        {tokens.length > 0 && !isProcessing && (
          <div className={`p-5 rounded-2xl border mb-6 ${cardClass}`}>
            <h2 className={`font-bold mb-3 ${textClass} ${largeText ? 'text-xl' : 'text-base'}`}>🏷️ Words Understood</h2>
            <TokenDisplay tokens={tokens} size={largeText ? 'lg' : 'md'} />
          </div>
        )}

        {/* Response */}
        {response && !isProcessing && (
          <div className={`p-6 rounded-2xl border mb-6 ${highContrast ? 'bg-indigo-950 border-indigo-400' : 'bg-indigo-900/30 border-indigo-500/30'}`}>
            <h2 className={`font-bold mb-3 ${textClass} ${largeText ? 'text-2xl' : 'text-lg'}`}>💬 Response</h2>
            <p className={`${textClass} leading-relaxed mb-5 ${largeText ? 'text-xl' : 'text-base'}`}>{response}</p>

            {/* TTS Controls */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleSpeak}
                disabled={isSpeaking}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                  isSpeaking
                    ? 'bg-purple-600 text-white animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                } ${textSizeClass}`}
              >
                {isSpeaking ? '🔊 Playing...' : '🔊 Listen to Answer'}
              </button>
              {isSpeaking && (
                <button
                  onClick={handleStop}
                  className={`px-6 py-3 bg-red-600/80 hover:bg-red-600 text-white rounded-xl font-bold transition-all ${textSizeClass}`}
                >
                  ⏹ Stop
                </button>
              )}
            </div>
          </div>
        )}

        {/* Footer help text */}
        <div className={`text-center ${subTextClass} ${largeText ? 'text-base' : 'text-sm'}`}>
          <p>All content is also available as audio playback.</p>
          <p className="mt-1">Use Tab key to navigate between elements.</p>
        </div>
      </div>
    </div>
  );
}
