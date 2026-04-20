import { PageType } from '../types';

interface Props {
  onNavigate: (page: PageType) => void;
}

const features = [
  {
    icon: '🎤',
    title: 'Code-Switched ASR',
    desc: 'Real-time transcription of Hinglish, Tanglish & Banglish speech with word-level accuracy.',
    color: 'from-indigo-500 to-blue-600',
  },
  {
    icon: '🏷️',
    title: 'Language Tagging',
    desc: 'Token-level language identification with visual switch-point detection and confidence scores.',
    color: 'from-orange-500 to-red-500',
  },
  {
    icon: '🧠',
    title: 'Intent & NER',
    desc: 'Classify user intent and extract structured entities from natural mixed-language utterances.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: '💬',
    title: 'Multilingual Responses',
    desc: 'Generate contextually appropriate replies in the same code-switched style the user prefers.',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    icon: '⚡',
    title: 'Voice-to-Action',
    desc: 'Convert spoken requests into reminders, support tickets, meeting notes, and tasks automatically.',
    color: 'from-yellow-500 to-orange-500',
  },
  {
    icon: '♿',
    title: 'Accessibility First',
    desc: 'Large-text mode, high-contrast visuals, TTS playback, and keyboard-first navigation.',
    color: 'from-cyan-500 to-blue-500',
  },
];

const useCases = [
  { icon: '📱', title: 'Voice Assistant', query: '"Kal 8 baje mujhe airport ke liye remind kar dena."', desc: 'Reminder created automatically' },
  { icon: '🎫', title: 'Customer Support', query: '"Mera payment ho gaya but order confirm nahi hua."', desc: 'Issue classified, ticket raised' },
  { icon: '📋', title: 'Meeting Intelligence', query: '"Rohan client ko update karega aur Priya draft kal bhejegi."', desc: 'Action items extracted & assigned' },
  { icon: '💡', title: 'Public Services', query: '"Electricity bill due date bata do."', desc: 'Direct, localized answer delivered' },
];

const stats = [
  { value: '94%', label: 'Transcription Accuracy', icon: '🎯' },
  { value: '4.2x', label: 'Avg Language Switches/Query', icon: '🔀' },
  { value: '<2s', label: 'Live Transcript Latency', icon: '⚡' },
  { value: '10+', label: 'Supported Intent Types', icon: '🧠' },
];

const languages = [
  { name: 'Hindi', code: 'HI', color: 'bg-orange-500', sample: 'नमस्ते' },
  { name: 'English', code: 'EN', color: 'bg-blue-500', sample: 'Hello' },
  { name: 'Tamil', code: 'TA', color: 'bg-purple-500', sample: 'வணக்கம்' },
  { name: 'Bengali', code: 'BN', color: 'bg-emerald-500', sample: 'নমস্কার' },
];

export default function LandingPage({ onNavigate }: Props) {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
          <div className="absolute top-1/3 -right-40 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-pink-600/15 rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)',
              backgroundSize: '40px 40px',
            }}
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
            Hackathon 2024 · Multilingual AI Category
          </div>

          {/* Main headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight mb-6">
            <span className="block text-white">AI That Understands</span>
            <span className="block bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              How India Really Speaks
            </span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            VaaniSwitch AI transcribes, understands, and responds to natural code-switched speech —{' '}
            <span className="text-white font-medium">Hinglish, Tanglish, Banglish</span> — the way millions of Indians actually communicate.
          </p>

          {/* Live example */}
          <div className="max-w-2xl mx-auto mb-10 p-5 rounded-2xl glass border border-white/10">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-3">Live Example — Hinglish Query</p>
            <p className="text-xl font-medium text-white mb-3 italic">
              "Kal 8 baje mujhe airport ke liye remind kar dena."
            </p>
            <div className="flex flex-wrap gap-1.5 justify-center mb-3">
              {[
                { text: 'Kal', lang: 'HINDI' },
                { text: '8 baje', lang: 'HINDI' },
                { text: 'mujhe', lang: 'HINDI' },
                { text: 'airport', lang: 'ENG' },
                { text: 'ke liye', lang: 'HINDI' },
                { text: 'remind', lang: 'ENG' },
                { text: 'kar dena', lang: 'HINDI' },
              ].map((t, i) => (
                <span
                  key={i}
                  className={`px-2.5 py-1 rounded-lg text-sm font-medium border ${
                    t.lang === 'ENG'
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : 'bg-orange-100 text-orange-800 border-orange-300'
                  }`}
                >
                  {t.text}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2 text-sm text-emerald-400 justify-center">
              <span>✅</span>
              <span>Intent: Reminder Creation · Entity: Tomorrow 8AM, Airport · Action: Created</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={() => onNavigate('demo')}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-lg rounded-xl hover:from-indigo-500 hover:to-purple-500 transition-all shadow-xl shadow-indigo-500/30 hover:scale-105 flex items-center justify-center gap-2"
            >
              <span>🎤</span> Try Live Demo
            </button>
            <button
              onClick={() => onNavigate('upload')}
              className="px-8 py-4 bg-white/10 text-white font-bold text-lg rounded-xl hover:bg-white/20 transition-all border border-white/20 hover:scale-105 flex items-center justify-center gap-2"
            >
              <span>📁</span> Upload Audio
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="p-4 rounded-xl glass border border-white/10 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-black text-white">{stat.value}</div>
                <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Language Support */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">Code-Switching, Natively Understood</h2>
            <p className="text-gray-400">Token-level language identification across Indian language pairs</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {languages.map(lang => (
              <div key={lang.code} className="flex items-center gap-3 px-5 py-3 rounded-xl glass border border-white/10">
                <div className={`w-10 h-10 ${lang.color} rounded-lg flex items-center justify-center text-white font-bold text-xs`}>
                  {lang.code}
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{lang.name}</div>
                  <div className="text-gray-400 text-lg">{lang.sample}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {['Hinglish', 'Tanglish', 'Banglish', 'Romanized Devanagari', 'Code-Switched Tamil', 'Mixed Bengali-English'].map(pair => (
              <span key={pair} className="px-4 py-2 rounded-full bg-indigo-900/50 text-indigo-300 text-sm border border-indigo-700/50">
                {pair}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Full-Stack Multilingual Intelligence</h2>
            <p className="text-gray-400 max-w-xl mx-auto">From raw audio to structured action — every layer built for code-switched reality</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl glass border border-white/10 hover:border-white/20 transition-all group hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Real-World Use Cases</h2>
            <p className="text-gray-400">Purpose-built for the way multilingual India actually communicates</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {useCases.map((uc, i) => (
              <div key={i} className="p-6 rounded-2xl glass border border-white/10 hover:border-indigo-500/40 transition-all group">
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{uc.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-bold text-lg mb-2">{uc.title}</h3>
                    <p className="text-indigo-300 italic text-sm mb-3">{uc.query}</p>
                    <div className="flex items-center gap-2 text-emerald-400 text-sm">
                      <span>→</span>
                      <span>{uc.desc}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section className="py-16 border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Pipeline Architecture</h2>
            <p className="text-gray-400">Audio → Understanding → Action in one cohesive flow</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { label: 'Audio Input', icon: '🎤', color: 'bg-blue-600' },
              { label: '→', icon: '', color: '' },
              { label: 'ASR Engine', icon: '📝', color: 'bg-indigo-600' },
              { label: '→', icon: '', color: '' },
              { label: 'Language Tagger', icon: '🏷️', color: 'bg-purple-600' },
              { label: '→', icon: '', color: '' },
              { label: 'NLP Pipeline', icon: '🧠', color: 'bg-pink-600' },
              { label: '→', icon: '', color: '' },
              { label: 'Response Gen', icon: '💬', color: 'bg-orange-600' },
              { label: '→', icon: '', color: '' },
              { label: 'TTS + Action', icon: '⚡', color: 'bg-emerald-600' },
            ].map((item, i) =>
              item.label === '→' ? (
                <span key={i} className="text-gray-500 text-xl font-bold hidden sm:block">→</span>
              ) : (
                <div key={i} className={`${item.color} px-4 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center gap-2 shadow-lg`}>
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-20 border-t border-white/5">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="p-10 rounded-3xl bg-gradient-to-br from-indigo-900/50 via-purple-900/50 to-pink-900/50 border border-white/10">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              India Doesn't Speak in One Language.
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Neither should your AI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => onNavigate('demo')}
                className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 flex items-center justify-center gap-2"
              >
                <span>🎤</span> Start Live Demo
              </button>
              <button
                onClick={() => onNavigate('analytics')}
                className="px-8 py-4 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-all border border-white/20 flex items-center justify-center gap-2"
              >
                <span>📊</span> View Analytics
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
