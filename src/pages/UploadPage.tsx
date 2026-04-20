import { useState, useRef } from 'react';
import { UPLOAD_SAMPLE_RESULT } from '../data/mockData';
import TokenDisplay from '../components/TokenDisplay';

type UploadStep = 'idle' | 'uploading' | 'processing' | 'done';

export default function UploadPage() {
  const [step, setStep] = useState<UploadStep>('idle');
  const [fileName, setFileName] = useState('');
  const [progress, setProgress] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [activeTab, setActiveTab] = useState<'transcript' | 'actions' | 'summary'>('transcript');
  const fileRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const simulateUpload = (name: string) => {
    setFileName(name);
    setStep('uploading');
    setProgress(0);
    setShowResult(false);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15 + 5;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setProgress(100);
        setStep('processing');
        setTimeout(() => {
          setStep('done');
          setShowResult(true);
        }, 2000);
      }
      setProgress(Math.min(p, 100));
    }, 200);
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    simulateUpload(file.name);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDemo = () => simulateUpload('meeting_recording.mp3');

  const result = UPLOAD_SAMPLE_RESULT;

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">📁 Audio Upload & Analysis</h1>
          <p className="text-gray-400">Upload meeting recordings, customer calls, or any mixed-language audio for deep analysis.</p>
        </div>

        {/* Upload Area */}
        {(step === 'idle' || step === 'uploading') && (
          <div
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`mb-8 p-10 rounded-2xl border-2 border-dashed transition-all text-center ${
              isDragging
                ? 'border-indigo-400 bg-indigo-900/20'
                : 'border-white/20 glass hover:border-white/40'
            }`}
          >
            <div className="text-5xl mb-4">🎵</div>
            <h3 className="text-white font-bold text-xl mb-2">Drop your audio file here</h3>
            <p className="text-gray-400 text-sm mb-6">Supports MP3, WAV, M4A, OGG, FLAC (max 100MB)</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => fileRef.current?.click()}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all"
              >
                📂 Browse Files
              </button>
              <button
                onClick={handleDemo}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all border border-white/20"
              >
                🎬 Use Demo Recording
              </button>
            </div>
            <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={e => handleFile(e.target.files?.[0])} />

            {step === 'uploading' && (
              <div className="mt-6">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">Uploading {fileName}...</span>
                  <span className="text-white">{Math.round(progress)}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Processing State */}
        {step === 'processing' && (
          <div className="mb-8 p-8 rounded-2xl glass border border-white/10 text-center">
            <div className="text-4xl mb-4 animate-spin">⚙️</div>
            <h3 className="text-white font-bold text-xl mb-2">Analyzing Audio...</h3>
            <div className="space-y-3 max-w-sm mx-auto">
              {[
                { label: 'ASR Transcription', done: true },
                { label: 'Language Identification', done: true },
                { label: 'Intent & Entity Extraction', done: false },
                { label: 'Summary Generation', done: false },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className={s.done ? 'text-emerald-400' : 'text-indigo-400 animate-pulse'}>
                    {s.done ? '✅' : '⏳'}
                  </span>
                  <span className={s.done ? 'text-white' : 'text-gray-400'}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {showResult && step === 'done' && (
          <div className="space-y-6">
            {/* File Info Bar */}
            <div className="p-4 rounded-xl glass border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <div className="text-white font-semibold">{fileName}</div>
                  <div className="text-gray-400 text-sm">Analysis complete · 2 min 14 sec</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-sm rounded-lg border border-indigo-500/30 transition-all">
                  📤 Export
                </button>
                <button
                  onClick={() => { setStep('idle'); setShowResult(false); }}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-gray-300 text-sm rounded-lg transition-all"
                >
                  Upload New
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/10 pb-0">
              {(['transcript', 'actions', 'summary'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2.5 text-sm font-semibold capitalize transition-all border-b-2 -mb-px ${
                    activeTab === tab
                      ? 'border-indigo-400 text-white'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  {tab === 'transcript' ? '📝 Transcript' : tab === 'actions' ? '✅ Action Items' : '📋 Summary'}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'transcript' && (
              <div className="space-y-5">
                <div className="p-6 rounded-2xl glass border border-white/10">
                  <h3 className="text-white font-bold mb-4">Language-Tagged Transcript</h3>
                  <TokenDisplay tokens={result.tokens} size="md" />
                  <div className="mt-5 flex flex-wrap gap-3 pt-4 border-t border-white/10">
                    {[
                      { lang: 'hindi', label: 'Hindi', cls: 'bg-orange-100 text-orange-800 border-orange-300' },
                      { lang: 'english', label: 'English', cls: 'bg-blue-100 text-blue-800 border-blue-300' },
                    ].map(l => {
                      const c = result.tokens.filter(t => t.language === l.lang).length;
                      return <span key={l.lang} className={`px-3 py-1 text-xs rounded-lg border font-medium ${l.cls}`}>{l.label}: {c} tokens ({Math.round(c/result.tokens.length*100)}%)</span>;
                    })}
                    <span className="px-3 py-1 text-xs rounded-lg border bg-gray-100 text-gray-700 border-gray-300 font-medium">
                      Language switches: {result.tokens.reduce((acc, t, i) => i > 0 && result.tokens[i-1].language !== t.language ? acc+1 : acc, 0)}
                    </span>
                  </div>
                </div>
                <div className="p-5 rounded-2xl glass border border-white/10">
                  <h3 className="text-white font-bold mb-3">Detected Entities</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.entities.map(e => (
                      <div key={e.id} className="flex gap-3 p-3 rounded-xl bg-white/5 border border-white/5 text-sm">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-md self-start mt-0.5 ${
                          e.type === 'DATE' ? 'bg-blue-900/60 text-blue-300' :
                          e.type === 'PERSON' ? 'bg-orange-900/60 text-orange-300' :
                          e.type === 'TASK' ? 'bg-yellow-900/60 text-yellow-300' :
                          'bg-gray-700 text-gray-300'
                        }`}>{e.type}</span>
                        <div>
                          <div className="text-white">"{e.value}"</div>
                          {e.normalizedValue && <div className="text-gray-400 text-xs">→ {e.normalizedValue}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'actions' && (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl glass border border-white/10">
                  <h3 className="text-white font-bold mb-4">📋 Extracted Action Items</h3>
                  <div className="space-y-3">
                    {result.actionItems.map((item, i) => (
                      <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <div className="text-white font-medium">{item.task}</div>
                          <div className="flex gap-3 mt-1 text-xs text-gray-400">
                            <span>👤 {item.owner}</span>
                            <span>📅 {item.deadline}</span>
                          </div>
                        </div>
                        <button className="text-xs px-3 py-1.5 bg-emerald-900/40 text-emerald-300 border border-emerald-700/50 rounded-lg hover:bg-emerald-900/60 transition-all">
                          Create Task →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'summary' && (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl glass border border-white/10">
                  <h3 className="text-white font-bold mb-3">📝 Meeting Summary</h3>
                  <p className="text-gray-200 leading-relaxed">{result.summary}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl glass border border-white/10 text-center">
                    <div className="text-2xl font-black text-white">{result.actionItems.length}</div>
                    <div className="text-gray-400 text-sm mt-1">Action Items</div>
                  </div>
                  <div className="p-4 rounded-xl glass border border-white/10 text-center">
                    <div className="text-2xl font-black text-white">{result.entities.length}</div>
                    <div className="text-gray-400 text-sm mt-1">Entities Extracted</div>
                  </div>
                  <div className="p-4 rounded-xl glass border border-white/10 text-center">
                    <div className="text-2xl font-black text-white">93%</div>
                    <div className="text-gray-400 text-sm mt-1">Confidence Score</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
