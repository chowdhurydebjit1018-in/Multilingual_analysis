import { useEffect, useRef, useState } from 'react';
import { hasDeepgramApiKey, transcribeAudioWithDeepgram } from '../services/deepgram';
import { checkVoxtralHealth, transcribeWithVoxtral } from '../services/voxtral';

const SAMPLE_AUDIO_HINTS = [
  'Try: "Namaste, mujhe kal morning 9 baje reminder chahiye."',
  'Try: "Please schedule a follow-up meeting for next Tuesday."',
  'Try: "Mera payment ho gaya lekin order confirm nahi hua."',
];

export default function LiveVoiceDemo2Page() {
  const [status, setStatus] = useState('Checking Zero STT Hinglish service...');
  const [healthOk, setHealthOk] = useState(false);
  const [useCloudFallback, setUseCloudFallback] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let mounted = true;

    void checkVoxtralHealth()
      .then(result => {
        if (!mounted) return;
        const localReady = Boolean(result.ok);
        setHealthOk(localReady);

        if (localReady) {
          setUseCloudFallback(false);
          setStatus(`Ready (Zero STT Hinglish): ${result.model}`);
          return;
        }

        if (hasDeepgramApiKey()) {
          setUseCloudFallback(true);
          setStatus('Zero STT server unavailable. Cloud Deepgram STT fallback enabled.');
          return;
        }

        setUseCloudFallback(false);
        setStatus(result.message || 'Zero STT server unavailable.');
      })
      .catch(err => {
        if (!mounted) return;
        setHealthOk(false);

        if (hasDeepgramApiKey()) {
          setUseCloudFallback(true);
          setStatus('Zero STT server unavailable. Cloud Deepgram STT fallback enabled.');
          return;
        }

        setUseCloudFallback(false);
        setStatus(err instanceof Error ? err.message : 'Zero STT server unavailable.');
      });

    return () => {
      mounted = false;
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      mediaRecorderRef.current?.stop();
      mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const cleanupMedia = () => {
    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    mediaStreamRef.current = null;
    mediaRecorderRef.current = null;
  };

  const processAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);
    setError('');
    setTranscript('');
    setStatus(useCloudFallback ? 'Transcribing with cloud Deepgram STT...' : 'Transcribing with Zero STT Hinglish...');

    try {
      const text = useCloudFallback
        ? (await transcribeAudioWithDeepgram(audioBlob)).transcript
        : await transcribeWithVoxtral(audioBlob);

      setTranscript(text);
      setStatus(useCloudFallback ? 'Transcription complete (cloud fallback).' : 'Transcription complete (Zero STT Hinglish).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transcription failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('This browser does not support microphone recording. Try Chrome or Edge.');
      return;
    }

    try {
      setError('');
      setTranscript('');
      setRecordingTime(0);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = e => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsRecording(false);

        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        cleanupMedia();

        if (audioBlob.size === 0) {
          setError('No audio captured. Please try again.');
          return;
        }

        void processAudio(audioBlob);
      };

      recorder.start();
      setIsRecording(true);
      setStatus('Recording... Click stop when done.');
      timerRef.current = setInterval(() => setRecordingTime(v => v + 1), 1000);
    } catch (err) {
      cleanupMedia();
      setError(err instanceof Error ? err.message : 'Could not access microphone.');
    }
  };

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return;
    mediaRecorderRef.current.stop();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black mb-2">🎙️ Live Voice Demo 2 (Zero STT Hinglish)</h1>
          <p className="text-gray-400">
            Replaced to use shunyalabs/zero-stt-hinglish for live Hinglish transcription.
          </p>
        </div>

        <div className={`mb-6 p-4 rounded-xl border ${healthOk ? 'bg-emerald-900/20 border-emerald-500/40 text-emerald-300' : useCloudFallback ? 'bg-blue-900/20 border-blue-500/40 text-blue-300' : 'bg-amber-900/20 border-amber-500/40 text-amber-300'}`}>
          <div className="text-sm font-semibold">Engine Status</div>
          <div className="text-sm mt-1">{status}</div>
          {!healthOk && !useCloudFallback && (
            <div className="text-xs mt-2 text-amber-200/90">
              Start the project proxy with npm run api:voxtral and ensure internet access to Hugging Face inference.
            </div>
          )}
          {useCloudFallback && (
            <div className="text-xs mt-2 text-blue-200/90">
              Running in Deepgram STT fallback mode on this hardware.
            </div>
          )}
        </div>

        <div className="space-y-5 p-6 rounded-2xl glass border border-white/10">
          <div className="flex items-center justify-center">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              className={`w-24 h-24 rounded-full text-3xl transition-all shadow-xl ${isRecording ? 'bg-red-600 hover:bg-red-500 shadow-red-500/40' : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/30'} ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isRecording ? '⏹️' : '🎤'}
            </button>
          </div>

          <div className="text-center text-sm">
            {isRecording ? (
              <span className="text-red-400 font-mono font-bold">{formatTime(recordingTime)} · Recording</span>
            ) : isProcessing ? (
              <span className="text-indigo-300">Processing audio...</span>
            ) : (
              <span className="text-gray-400">Press mic to start live transcription</span>
            )}
          </div>

          <div className="p-4 rounded-xl bg-black/30 border border-white/10">
            <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Transcript</div>
            {transcript ? (
              <p className="text-white leading-relaxed">{transcript}</p>
            ) : (
              <div className="text-sm text-gray-500">Your transcribed text will appear here.</div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-900/20 border border-rose-500/40 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Try Saying</div>
            <div className="space-y-1 text-sm text-gray-300">
              {SAMPLE_AUDIO_HINTS.map((hint, idx) => (
                <div key={idx}>{hint}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
