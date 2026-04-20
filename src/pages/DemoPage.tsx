import { useState, useRef, useEffect } from 'react';
import { Token, Intent, Entity, ActionCard } from '../types';
import { SAMPLE_QUERIES, TRANSLITERATIONS } from '../data/mockData';
import TokenDisplay from '../components/TokenDisplay';
import WaveformVisualizer from '../components/WaveformVisualizer';
import {
  getVoiceAgentResponse,
  hasDeepgramApiKey,
  synthesizeSpeechWithDeepgram,
  transcribeAudioWithDeepgram,
} from '../services/deepgram';

type ScriptMode = 'roman' | 'native' | 'normalized';
type InputMode = 'voice' | 'text';

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface AnalysisPayload {
  text: string;
  tokens: Token[];
  intents: Intent[];
  entities: Entity[];
  response: string;
  action?: ActionCard;
}

export default function DemoPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [selectedQuery, setSelectedQuery] = useState<number | null>(null);
  const [transcript, setTranscript] = useState('');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [intents, setIntents] = useState<Intent[]>([]);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [response, setResponse] = useState('');
  const [action, setAction] = useState<ActionCard | undefined>();
  const [confidence, setConfidence] = useState(0);
  const [scriptMode, setScriptMode] = useState<ScriptMode>('roman');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [actionStatus, setActionStatus] = useState<'pending' | 'confirmed' | 'cancelled'>('pending');
  const [typingText, setTypingText] = useState('');
  const [inputMode, setInputMode] = useState<InputMode>('voice');
  const [textInput, setTextInput] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const useDeepgram = hasDeepgramApiKey();
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const typingRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const finalVoiceTranscriptRef = useRef('');
  const phaseTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearInterval(typingRef.current);
      phaseTimersRef.current.forEach(t => clearTimeout(t));
      recognitionRef.current?.stop();
      mediaRecorderRef.current?.stop();
      mediaStreamRef.current?.getTracks().forEach(track => track.stop());
      ttsAudioRef.current?.pause();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const clearPhaseTimers = () => {
    phaseTimersRef.current.forEach(t => clearTimeout(t));
    phaseTimersRef.current = [];
  };

  const resetAnalysis = () => {
    clearInterval(typingRef.current);
    clearPhaseTimers();
    setTranscript('');
    setTokens([]);
    setIntents([]);
    setEntities([]);
    setResponse('');
    setAction(undefined);
    setTypingText('');
    setConfidence(0);
    setActionStatus('pending');
  };

  const runStagedAnalysis = (payload: AnalysisPayload) => {
    setIsProcessing(true);
    resetAnalysis();

    let charIdx = 0;
    typingRef.current = setInterval(() => {
      charIdx += 2;
      setTypingText(payload.text.slice(0, charIdx));
      if (charIdx >= payload.text.length) {
        clearInterval(typingRef.current);
        setTranscript(payload.text);
        setTypingText('');

        const t1 = setTimeout(() => {
          setTokens(payload.tokens);
          setConfidence(payload.intents[0]?.confidence ?? 0.9);
        }, 400);
        const t2 = setTimeout(() => setIntents(payload.intents), 700);
        const t3 = setTimeout(() => setEntities(payload.entities), 1000);
        const t4 = setTimeout(() => {
          setResponse(payload.response);
          setAction(payload.action);
          setIsProcessing(false);
        }, 1400);

        phaseTimersRef.current.push(t1, t2, t3, t4);
      }
    }, 30);
  };

  const normalizeToken = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

  const detectTokenLanguage = (word: string): Token['language'] => {
    const cleaned = normalizeToken(word);
    if (!cleaned) return 'english';
    const hindiRomanWords = new Set([
      'kal', 'aaj', 'baje', 'mujhe', 'liye', 'kar', 'dena', 'mera', 'hai', 'nahi', 'hua', 'ho', 'gaya', 'aur', 'ko', 'bhi', 'bata', 'do', 'raha', 'mein', 'se', 'bhejegi', 'karo', 'lo'
    ]);
    if (/^\d+$/.test(cleaned)) return 'english';
    if (hindiRomanWords.has(cleaned)) return 'hindi';
    if (/ing$|tion$|ment$/.test(cleaned)) return 'english';
    return /^[a-z]+$/.test(cleaned) ? 'english' : 'hindi';
  };

  const buildTokensFromText = (text: string): Token[] => {
    const words = text.match(/\S+/g) ?? [];
    return words.map((word, index) => ({
      id: String(index + 1),
      text: word,
      language: detectTokenLanguage(word),
      confidence: Number((0.88 + Math.random() * 0.11).toFixed(2)),
    }));
  };

  const buildIntentsFromText = (text: string): Intent[] => {
    const t = text.toLowerCase();
    if (/(remind|reminder|yaad)/.test(t)) {
      return [{ label: 'reminder_creation', displayLabel: 'Reminder Creation', confidence: 0.93, icon: '⏰' }];
    }
    if (/(payment|order|issue|problem|recharge|data)/.test(t)) {
      return [{ label: 'service_issue', displayLabel: 'Service Issue', confidence: 0.9, icon: '📱' }];
    }
    if (/(meeting|task|slides|inform|todo)/.test(t)) {
      return [{ label: 'task_creation', displayLabel: 'Task Creation', confidence: 0.91, icon: '✅' }];
    }
    if (/(bill|due|electricity|gas|water)/.test(t)) {
      return [{ label: 'bill_query', displayLabel: 'Bill Query', confidence: 0.89, icon: '💡' }];
    }
    return [{ label: 'general_query', displayLabel: 'General Query', confidence: 0.82, icon: '💬' }];
  };

  const buildEntitiesFromText = (text: string): Entity[] => {
    const entities: Entity[] = [];
    const timeMatch = text.match(/\b\d{1,2}(?::\d{2})?\s?(?:am|pm|baje)?\b/i);
    const dateMatch = text.match(/\b(kal|aaj|tomorrow|today|next week)\b/i);
    const placeMatch = text.match(/\b(airport|office|station|home|school)\b/i);

    if (dateMatch) {
      entities.push({
        id: `e${entities.length + 1}`,
        type: 'DATE',
        value: dateMatch[0],
        normalizedValue: /tomorrow|kal/i.test(dateMatch[0]) ? 'Tomorrow' : dateMatch[0],
        confidence: 0.9,
      });
    }
    if (timeMatch) {
      entities.push({
        id: `e${entities.length + 1}`,
        type: 'TIME',
        value: timeMatch[0],
        normalizedValue: timeMatch[0].toUpperCase(),
        confidence: 0.92,
      });
    }
    if (placeMatch) {
      entities.push({
        id: `e${entities.length + 1}`,
        type: 'PLACE',
        value: placeMatch[0],
        normalizedValue: placeMatch[0][0].toUpperCase() + placeMatch[0].slice(1),
        confidence: 0.89,
      });
    }

    const personMatches = text.match(/\b[A-Z][a-z]+\b/g) ?? [];
    personMatches.slice(0, 2).forEach(name => {
      entities.push({
        id: `e${entities.length + 1}`,
        type: 'PERSON',
        value: name,
        normalizedValue: name,
        confidence: 0.86,
      });
    });

    return entities;
  };

  const buildResponseAndAction = (text: string, primaryIntent: Intent): { response: string; action?: ActionCard } => {
    if (primaryIntent.label === 'reminder_creation') {
      return {
        response: `Sure! I understood: "${text}". Reminder setup initiated. Please confirm from the action card.`,
        action: {
          id: `a-${Date.now()}`,
          type: 'reminder',
          title: '⏰ Reminder Draft Created',
          fields: [
            { label: 'Input', value: text.slice(0, 48) + (text.length > 48 ? '...' : '') },
            { label: 'Status', value: 'Awaiting confirmation' },
          ],
          status: 'pending',
        },
      };
    }
    if (primaryIntent.label === 'task_creation') {
      return {
        response: `Done. I parsed your request and prepared task details from: "${text}".`,
        action: {
          id: `a-${Date.now()}`,
          type: 'task',
          title: '✅ Task Draft Created',
          fields: [
            { label: 'Task', value: text.slice(0, 52) + (text.length > 52 ? '...' : '') },
            { label: 'Priority', value: 'Normal' },
          ],
          status: 'pending',
        },
      };
    }
    if (primaryIntent.label === 'service_issue') {
      return {
        response: `I detected a support issue from your message: "${text}". A support flow has been prepared.`,
        action: {
          id: `a-${Date.now()}`,
          type: 'ticket',
          title: '🎫 Support Ticket Draft',
          fields: [
            { label: 'Issue', value: text.slice(0, 52) + (text.length > 52 ? '...' : '') },
            { label: 'Priority', value: 'High' },
          ],
          status: 'pending',
        },
      };
    }
    return {
      response: `I analyzed your input: "${text}". Intent and entities are shown above for review.`,
    };
  };

  const getPayloadFromText = (text: string): AnalysisPayload => {
    const matchingSample = SAMPLE_QUERIES.find(q => q.text.toLowerCase() === text.trim().toLowerCase());
    if (matchingSample) {
      return matchingSample;
    }

    const tokensFromText = buildTokensFromText(text);
    const intentsFromText = buildIntentsFromText(text);
    const entitiesFromText = buildEntitiesFromText(text);
    const responseAndAction = buildResponseAndAction(text, intentsFromText[0]);

    return {
      text,
      tokens: tokensFromText,
      intents: intentsFromText,
      entities: entitiesFromText,
      response: responseAndAction.response,
      action: responseAndAction.action,
    };
  };

  const simulateProcessing = (queryIdx: number) => {
    runStagedAnalysis(SAMPLE_QUERIES[queryIdx]);
  };

  const analyzeText = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || isProcessing) return;
    setSelectedQuery(null);
    runStagedAnalysis(getPayloadFromText(cleaned));
    void enhanceResponseWithVoiceAgent(cleaned);
  };

  const enhanceResponseWithVoiceAgent = async (text: string) => {
    if (!useDeepgram) return;

    try {
      const reply = await getVoiceAgentResponse(text);
      setResponse(reply);
    } catch {
      // Keep existing local response if Deepgram voice agent is unavailable.
    }
  };

  const releaseMediaStream = () => {
    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    mediaStreamRef.current = null;
  };

  const getSpeechRecognitionCtor = (): SpeechRecognitionCtor | null => {
    const w = window as Window & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
  };

  const startVoiceInput = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    clearPhaseTimers();
    clearInterval(typingRef.current);
    finalVoiceTranscriptRef.current = '';
    setVoiceError('');

    const recognition = new Ctor();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setIsRecording(true);
      setRecordingTime(0);
      setTypingText('');
    };

    recognition.onresult = event => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const segment = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          finalVoiceTranscriptRef.current += `${segment} `;
        } else {
          interim += segment;
        }
      }

      const finalText = finalVoiceTranscriptRef.current.trim();
      if (finalText) {
        setTranscript(finalText);
      }
      if (interim.trim()) {
        setTypingText(interim.trim());
      }
    };

    recognition.onerror = event => {
      setIsListening(false);
      setIsRecording(false);
      setRecordingTime(0);
      if (event.error !== 'aborted') {
        setVoiceError(`Voice capture error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setIsRecording(false);
      setRecordingTime(0);
      setTypingText('');
      const finalText = finalVoiceTranscriptRef.current.trim();
      if (finalText) {
        analyzeText(finalText);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const startDeepgramRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError('Microphone recording with Deepgram is not supported in this browser.');
      return;
    }

    try {
      clearPhaseTimers();
      clearInterval(typingRef.current);
      setVoiceError('');
      setIsListening(true);
      setIsRecording(true);
      setRecordingTime(0);
      setTypingText('');
      setTranscript('');
      finalVoiceTranscriptRef.current = '';
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = event => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setIsListening(false);
        setIsRecording(false);
        setRecordingTime(0);
        releaseMediaStream();

        if (audioChunksRef.current.length === 0) {
          setVoiceError('No audio captured. Please try again.');
          return;
        }

        try {
          setTypingText('Transcribing with Deepgram...');
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const result = await transcribeAudioWithDeepgram(audioBlob);
          setTypingText('');
          analyzeText(result.transcript);
        } catch (error) {
          setTypingText('');
          setVoiceError(error instanceof Error ? error.message : 'Deepgram transcription failed.');
        }
      };

      recorder.start();
    } catch (error) {
      releaseMediaStream();
      setIsListening(false);
      setIsRecording(false);
      setRecordingTime(0);
      setVoiceError(error instanceof Error ? error.message : 'Unable to access microphone.');
    }
  };

  const handleRecord = () => {
    if (useDeepgram) {
      if (isListening) {
        mediaRecorderRef.current?.stop();
        return;
      }

      recognitionRef.current?.stop();
      setInputMode('voice');
      setSelectedQuery(null);
      void startDeepgramRecording();
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    setInputMode('voice');
    setSelectedQuery(null);
    startVoiceInput();
  };

  const handleSampleQuery = (idx: number) => {
    setSelectedQuery(idx);
    setIsRecording(false);
    setInputMode('voice');
    setTextInput(SAMPLE_QUERIES[idx].text);
    simulateProcessing(idx);
  };

  const handleTextAnalyze = () => {
    setInputMode('text');
    analyzeText(textInput);
  };

  const handleSpeak = () => {
    if (!response) return;

    const speakWithBrowser = () => {
      if (!('speechSynthesis' in window)) {
        setVoiceError('Text-to-speech is not supported in this browser.');
        return;
      }

      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(response);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    };

    if (useDeepgram) {
      setIsSpeaking(true);

      void synthesizeSpeechWithDeepgram(response)
        .then(blob => {
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          ttsAudioRef.current = audio;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            setIsSpeaking(false);
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            setIsSpeaking(false);
            speakWithBrowser();
          };
          void audio.play();
        })
        .catch(() => {
          setIsSpeaking(false);
          speakWithBrowser();
        });
      return;
    }

    speakWithBrowser();
  };

  const handleConfirmAction = () => {
    setActionStatus('confirmed');
    setAction(prev => prev ? { ...prev, status: 'confirmed' } : undefined);
  };

  const getDisplayTranscript = () => {
    if (!transcript) return typingText;
    const trans = TRANSLITERATIONS[transcript];
    if (!trans) return transcript;
    if (scriptMode === 'native') return trans.native;
    if (scriptMode === 'normalized') return trans.normalized;
    return trans.roman;
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">🎤 Live Voice Demo</h1>
          <p className="text-gray-400">Speak naturally in Hinglish, Tanglish, or Banglish. Watch the AI understand every word.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel: Recording + Sample Queries */}
          <div className="space-y-5">
            {/* Recording Card */}
            <div className="p-6 rounded-2xl glass border border-white/10">
              <h2 className="text-white font-bold mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full"></span> Voice Input
              </h2>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setInputMode('voice')}
                  className={`flex-1 text-sm py-2 rounded-lg transition-all ${
                    inputMode === 'voice' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/15'
                  }`}
                >
                  🎤 Voice
                </button>
                <button
                  onClick={() => setInputMode('text')}
                  className={`flex-1 text-sm py-2 rounded-lg transition-all ${
                    inputMode === 'text' ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-300 hover:bg-white/15'
                  }`}
                >
                  ⌨️ Text
                </button>
              </div>

              {/* Record Button */}
              {inputMode === 'voice' ? (
                <div className="flex flex-col items-center gap-4 mb-4">
                  <div className="relative">
                    {isRecording && (
                      <div className="absolute inset-0 rounded-full border-4 border-red-500/50 pulse-ring scale-125" />
                    )}
                    <button
                      onClick={handleRecord}
                      className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl transition-all shadow-xl ${
                        isRecording
                          ? 'bg-red-600 hover:bg-red-500 shadow-red-500/40 scale-110'
                          : 'bg-linear-to-br from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-500/30 hover:scale-105'
                      }`}
                    >
                      {isRecording ? '⏹️' : '🎤'}
                    </button>
                  </div>
                  <div className="text-center">
                    {isRecording ? (
                      <div className="text-red-400 font-mono font-bold">{formatTime(recordingTime)} · Listening...</div>
                    ) : (
                      <div className="text-gray-400 text-sm">Click mic to speak and auto-analyze</div>
                    )}
                  </div>
                </div>

              ) : (
                <div className="space-y-3 mb-4">
                  <textarea
                    value={textInput}
                    onChange={e => setTextInput(e.target.value)}
                    placeholder="Type in Hinglish, Tanglish, Banglish or English..."
                    className="w-full h-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    onClick={handleTextAnalyze}
                    disabled={isProcessing || !textInput.trim()}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/40 disabled:text-gray-500 text-white text-sm font-semibold rounded-lg transition-all"
                  >
                    Analyze Text
                  </button>
                </div>
              )}

              {/* Waveform */}
              <WaveformVisualizer isActive={isRecording && inputMode === 'voice'} />

              {voiceError && <p className="text-xs text-rose-300 mt-3 text-center">{voiceError}</p>}

              {/* Permission note */}
              <p className="text-xs text-gray-500 mt-3 text-center">
                You can use voice or text input. Sample queries still run the full staged demo.
              </p>
            </div>

            {/* Sample Queries */}
            <div className="p-5 rounded-2xl glass border border-white/10">
              <h2 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Sample Queries</h2>
              <div className="space-y-2">
                {SAMPLE_QUERIES.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSampleQuery(i)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all ${
                      selectedQuery === i
                        ? 'bg-indigo-600/30 border border-indigo-500/50 text-white'
                        : 'bg-white/5 border border-white/5 text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span>{q.intents[0]?.icon}</span>
                      <span className="text-xs text-gray-400">{q.intents[0]?.displayLabel}</span>
                    </div>
                    <div className="italic truncate">"{q.text}"</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Center Panel: Transcript + Analysis */}
          <div className="space-y-5">
            {/* Transcript */}
            <div className="p-6 rounded-2xl glass border border-white/10 min-h-40">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-bold flex items-center gap-2">
                  📝 Transcript
                  {isProcessing && (
                    <span className="flex gap-1 ml-2">
                      <span className="typing-dot w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                      <span className="typing-dot w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                      <span className="typing-dot w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                    </span>
                  )}
                </h2>
                {transcript && (
                  <div className="flex gap-1 text-xs">
                    {(['roman', 'native', 'normalized'] as ScriptMode[]).map(m => (
                      <button
                        key={m}
                        onClick={() => setScriptMode(m)}
                        className={`px-2 py-1 rounded-lg capitalize transition-all ${
                          scriptMode === m ? 'bg-indigo-600 text-white' : 'bg-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {m === 'roman' ? 'Romanized' : m === 'native' ? 'Native' : 'Normalized'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {getDisplayTranscript() ? (
                <div className="text-lg text-white leading-relaxed mb-4 font-medium">
                  {getDisplayTranscript()}
                  {!transcript && <span className="animate-pulse text-indigo-400">|</span>}
                </div>
              ) : (
                <div className="flex items-center justify-center h-20 text-gray-500 text-sm">
                  Transcript will appear here...
                </div>
              )}

              {/* Confidence */}
              {confidence > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Confidence</span>
                    <span className="text-white font-medium">{Math.round(confidence * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-1000"
                      style={{ width: `${confidence * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Language-Tagged Tokens */}
            {tokens.length > 0 && (
              <div className="p-6 rounded-2xl glass border border-white/10">
                <h2 className="text-white font-bold mb-3 flex items-center gap-2">
                  🏷️ Language Tagging
                </h2>
                <TokenDisplay tokens={tokens} size="md" />
                <div className="mt-4 flex flex-wrap gap-3 pt-3 border-t border-white/10">
                  {[
                    { lang: 'hindi', label: 'Hindi', color: 'bg-orange-100 text-orange-800 border-orange-300' },
                    { lang: 'english', label: 'English', color: 'bg-blue-100 text-blue-800 border-blue-300' },
                    { lang: 'tamil', label: 'Tamil', color: 'bg-purple-100 text-purple-800 border-purple-300' },
                    { lang: 'bengali', label: 'Bengali', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
                  ]
                    .filter(l => tokens.some(t => t.language === l.lang))
                    .map(l => {
                      const count = tokens.filter(t => t.language === l.lang).length;
                      return (
                        <span key={l.lang} className={`px-3 py-1 rounded-lg text-xs font-medium border ${l.color}`}>
                          {l.label}: {count} token{count > 1 ? 's' : ''}
                        </span>
                      );
                    })}
                  <span className="px-3 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 border border-gray-300">
                    Switches: {tokens.reduce((acc, t, i) => {
                      if (i > 0 && tokens[i - 1].language !== t.language) return acc + 1;
                      return acc;
                    }, 0)}
                  </span>
                </div>
              </div>
            )}

            {/* Response */}
            {response && (
              <div className="p-6 rounded-2xl bg-linear-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-white font-bold">💬 AI Response</h2>
                  <button
                    onClick={handleSpeak}
                    disabled={isSpeaking}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all ${
                      isSpeaking
                        ? 'bg-purple-600 text-white'
                        : 'bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {isSpeaking ? '🔊 Playing...' : '🔊 Listen'}
                  </button>
                </div>
                <p className="text-white leading-relaxed">{response}</p>
              </div>
            )}
          </div>

          {/* Right Panel: Intents, Entities, Actions */}
          <div className="space-y-5">
            {/* Intent Panel */}
            <div className="p-5 rounded-2xl glass border border-white/10">
              <h2 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">🧠 Detected Intents</h2>
              {intents.length > 0 ? (
                <div className="space-y-3">
                  {intents.map((intent, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{intent.icon}</span>
                          <span className="text-white font-semibold text-sm">{intent.displayLabel}</span>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          intent.confidence > 0.9 ? 'bg-emerald-900/50 text-emerald-300' :
                          intent.confidence > 0.7 ? 'bg-yellow-900/50 text-yellow-300' :
                          'bg-red-900/50 text-red-300'
                        }`}>
                          {Math.round(intent.confidence * 100)}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-linear-to-r from-indigo-500 to-purple-500 rounded-full"
                          style={{ width: `${intent.confidence * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 text-sm text-center py-4">No intents detected yet</div>
              )}
            </div>

            {/* Entity Panel */}
            <div className="p-5 rounded-2xl glass border border-white/10">
              <h2 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">🔍 Extracted Entities</h2>
              {entities.length > 0 ? (
                <div className="space-y-2">
                  {entities.map(entity => (
                    <div key={entity.id} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md mt-0.5 ${
                        entity.type === 'DATE' ? 'bg-blue-900/60 text-blue-300' :
                        entity.type === 'TIME' ? 'bg-purple-900/60 text-purple-300' :
                        entity.type === 'PERSON' ? 'bg-orange-900/60 text-orange-300' :
                        entity.type === 'PLACE' ? 'bg-emerald-900/60 text-emerald-300' :
                        entity.type === 'TASK' ? 'bg-yellow-900/60 text-yellow-300' :
                        'bg-gray-700 text-gray-300'
                      }`}>
                        {entity.type}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-medium">"{entity.value}"</div>
                        {entity.normalizedValue && entity.normalizedValue !== entity.value && (
                          <div className="text-gray-400 text-xs">→ {entity.normalizedValue}</div>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">{Math.round(entity.confidence * 100)}%</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 text-sm text-center py-4">No entities extracted yet</div>
              )}
            </div>

            {/* Action Card */}
            {action && (
              <div className={`p-5 rounded-2xl border transition-all ${
                actionStatus === 'confirmed'
                  ? 'bg-emerald-900/30 border-emerald-500/50'
                  : 'bg-amber-900/20 border-amber-500/30'
              }`}>
                <h2 className="text-white font-bold mb-3">{action.title}</h2>
                <div className="space-y-2 mb-4">
                  {action.fields.map((f, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-400">{f.label}</span>
                      <span className="text-white font-medium">{f.value}</span>
                    </div>
                  ))}
                </div>
                {actionStatus === 'confirmed' ? (
                  <div className="text-center text-emerald-400 font-semibold text-sm">✅ Action Confirmed!</div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleConfirmAction}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-all"
                    >
                      ✓ Confirm
                    </button>
                    <button
                      onClick={() => setActionStatus('cancelled')}
                      className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-gray-300 text-sm font-semibold rounded-lg transition-all"
                    >
                      ✕ Dismiss
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
