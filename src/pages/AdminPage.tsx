import { useState } from 'react';

type Tab = 'flagged' | 'corrections' | 'queue' | 'snapshot';

const FLAGGED_SESSIONS = [
  { id: 'S-1847', query: 'Kaunsa plan best rahega mujhe?', issue: 'Low confidence (68%)', lang: 'Hinglish', intent: 'FAQ', conf: 0.68, time: '2m ago' },
  { id: 'S-1831', query: 'Invoice bhej do aaj hi please', issue: 'Intent mismatch', lang: 'Hinglish', intent: 'Unclear', conf: 0.71, time: '8m ago' },
  { id: 'S-1822', query: 'Paisa refund karana hai', issue: 'Entity missing', lang: 'Hindi', intent: 'Refund', conf: 0.74, time: '15m ago' },
  { id: 'S-1814', query: 'Pesam eppo varum theriyala', issue: 'Tanglish model gap', lang: 'Tanglish', intent: 'Service Issue', conf: 0.61, time: '22m ago' },
  { id: 'S-1809', query: 'Amar booking ki date change koro', issue: 'Language: Bengali', lang: 'Banglish', intent: 'Booking', conf: 0.76, time: '30m ago' },
];

const CORRECTIONS = [
  { id: 'C-301', original: 'kaunsa', corrected: 'kaunsa (which)', type: 'Transliteration', by: 'User', time: '1h ago' },
  { id: 'C-300', original: 'Intent: reminder_creation', corrected: 'Intent: task_creation', type: 'Intent', by: 'Admin', time: '2h ago' },
  { id: 'C-299', original: 'DATE: "parso"', corrected: 'DATE: Day after tomorrow', type: 'Entity', by: 'User', time: '3h ago' },
  { id: 'C-298', original: '"theek" → theek', corrected: '"theek" → okay/fine', type: 'Normalization', by: 'User', time: '5h ago' },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('flagged');
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);

  const handleResolve = (id: string) => setResolvedIds(prev => [...prev, id]);

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">🛠️ Admin Panel</h1>
          <p className="text-gray-400">Review flagged sessions, correction logs, low-confidence queue, and system snapshots.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Flagged Sessions', value: '23', icon: '⚠️', color: 'text-yellow-400' },
            { label: 'Pending Corrections', value: '47', icon: '✏️', color: 'text-blue-400' },
            { label: 'Avg Confidence', value: '91%', icon: '🎯', color: 'text-emerald-400' },
            { label: 'Unresolved', value: '8', icon: '🔴', color: 'text-red-400' },
          ].map((stat, i) => (
            <div key={i} className="p-4 rounded-2xl glass border border-white/10">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
              <div className="text-gray-400 text-xs mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-white/10">
          {([
            { key: 'flagged', label: '⚠️ Flagged Sessions' },
            { key: 'corrections', label: '✏️ Correction Logs' },
            { key: 'queue', label: '🔍 Review Queue' },
            { key: 'snapshot', label: '📊 Snapshot' },
          ] as { key: Tab; label: string }[]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 text-sm font-semibold transition-all border-b-2 -mb-px whitespace-nowrap ${
                activeTab === tab.key
                  ? 'border-indigo-400 text-white'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Flagged Sessions */}
        {activeTab === 'flagged' && (
          <div className="space-y-3">
            {FLAGGED_SESSIONS.map(session => (
              <div
                key={session.id}
                className={`p-5 rounded-2xl glass border transition-all ${
                  resolvedIds.includes(session.id) ? 'border-emerald-500/30 opacity-60' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-mono text-indigo-300 text-sm font-bold">{session.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        session.conf < 0.7 ? 'bg-red-900/60 text-red-300' :
                        session.conf < 0.8 ? 'bg-yellow-900/60 text-yellow-300' :
                        'bg-orange-900/60 text-orange-300'
                      }`}>
                        {Math.round(session.conf * 100)}% confidence
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-300 font-medium">{session.lang}</span>
                      <span className="text-xs text-gray-500">{session.time}</span>
                    </div>
                    <div className="text-white font-medium mb-1 italic">"{session.query}"</div>
                    <div className="text-gray-400 text-sm">
                      Issue: <span className="text-yellow-300">{session.issue}</span> · Intent: <span className="text-indigo-300">{session.intent}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {!resolvedIds.includes(session.id) ? (
                      <>
                        <button
                          onClick={() => handleResolve(session.id)}
                          className="px-4 py-2 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 text-sm rounded-lg border border-emerald-600/30 transition-all"
                        >
                          ✓ Resolve
                        </button>
                        <button className="px-4 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-sm rounded-lg border border-indigo-600/30 transition-all">
                          🔍 Review
                        </button>
                      </>
                    ) : (
                      <span className="px-4 py-2 text-emerald-400 text-sm font-semibold">✅ Resolved</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Corrections Log */}
        {activeTab === 'corrections' && (
          <div className="p-6 rounded-2xl glass border border-white/10">
            <h3 className="text-white font-bold mb-4">Recent Corrections (contributing to model improvement)</h3>
            <div className="space-y-4">
              {CORRECTIONS.map(c => (
                <div key={c.id} className="p-4 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-mono text-xs text-gray-400">{c.id}</span>
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                      c.type === 'Intent' ? 'bg-indigo-900/60 text-indigo-300' :
                      c.type === 'Entity' ? 'bg-purple-900/60 text-purple-300' :
                      c.type === 'Transliteration' ? 'bg-orange-900/60 text-orange-300' :
                      'bg-gray-700 text-gray-300'
                    }`}>
                      {c.type}
                    </span>
                    <span className="text-xs text-gray-500">by {c.by} · {c.time}</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <div className="flex-1">
                      <div className="text-red-400 line-through">{c.original}</div>
                      <div className="text-emerald-400 mt-1">→ {c.corrected}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Review Queue */}
        {activeTab === 'queue' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl glass border border-white/10">
              <h3 className="text-white font-bold mb-4">Low Confidence Review Queue</h3>
              <div className="space-y-3">
                {[
                  { id: 'Q-44', text: 'Pesam eppo varum theriyala', conf: 61, lang: 'Tanglish', issue: 'Unknown intent' },
                  { id: 'Q-43', text: 'Amar order ta ki holo?', conf: 66, lang: 'Banglish', issue: 'Weak NER' },
                  { id: 'Q-42', text: 'Bhai mera number pe kuch aaya kya?', conf: 69, lang: 'Hinglish', issue: 'Noisy audio' },
                  { id: 'Q-41', text: 'Invoice ta pathiye din', conf: 72, lang: 'Banglish', issue: 'Low training data' },
                  { id: 'Q-40', text: 'Theek hai yaar koi nai', conf: 74, lang: 'Hinglish', issue: 'Colloquial form' },
                ].map(item => (
                  <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-gray-400">{item.id}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-900/60 text-yellow-300">{item.conf}%</span>
                        <span className="text-xs text-gray-400">{item.lang}</span>
                      </div>
                      <div className="text-white text-sm italic">"{item.text}"</div>
                      <div className="text-gray-400 text-xs mt-1">Issue: {item.issue}</div>
                    </div>
                    <div className="flex gap-2">
                      <button className="text-xs px-3 py-1.5 bg-indigo-600/30 text-indigo-300 rounded-lg border border-indigo-600/30 hover:bg-indigo-600/50 transition-all">
                        Label
                      </button>
                      <button className="text-xs px-3 py-1.5 bg-white/10 text-gray-300 rounded-lg hover:bg-white/20 transition-all">
                        Skip
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Snapshot */}
        {activeTab === 'snapshot' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                title: '🎤 ASR Pipeline',
                metrics: [
                  { label: 'Model', value: 'IndicWhisper v2' },
                  { label: 'WER (Hinglish)', value: '6.2%' },
                  { label: 'WER (English)', value: '3.8%' },
                  { label: 'Avg Latency', value: '1.8s' },
                  { label: 'Uptime', value: '99.7%' },
                ],
              },
              {
                title: '🧠 NLP Pipeline',
                metrics: [
                  { label: 'Intent Model', value: 'XLM-R fine-tuned' },
                  { label: 'Intent F1', value: '0.914' },
                  { label: 'NER F1', value: '0.887' },
                  { label: 'Supported Intents', value: '12' },
                  { label: 'Entity Types', value: '9' },
                ],
              },
              {
                title: '🏷️ Language ID',
                metrics: [
                  { label: 'Model', value: 'Token-level LangID' },
                  { label: 'Accuracy', value: '96.4%' },
                  { label: 'Languages', value: 'HI, EN, TA, BN' },
                  { label: 'Switch Detection', value: '94.1%' },
                  { label: 'Processing', value: '<50ms' },
                ],
              },
              {
                title: '💬 Response Engine',
                metrics: [
                  { label: 'Backend', value: 'LLM + Templates' },
                  { label: 'Avg Latency', value: '1.2s' },
                  { label: 'Styles', value: 'Hinglish, English, Simple' },
                  { label: 'BLEU Score', value: '0.78' },
                  { label: 'Human Pref', value: '83%' },
                ],
              },
            ].map((panel, i) => (
              <div key={i} className="p-5 rounded-2xl glass border border-white/10">
                <h3 className="text-white font-bold mb-4">{panel.title}</h3>
                <div className="space-y-2">
                  {panel.metrics.map((m, j) => (
                    <div key={j} className="flex justify-between text-sm py-1.5 border-b border-white/5">
                      <span className="text-gray-400">{m.label}</span>
                      <span className="text-white font-medium">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
