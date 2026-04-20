import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { ANALYTICS_DATA } from '../data/mockData';

export default function AnalyticsPage() {
  const data = ANALYTICS_DATA;

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">📊 Analytics Dashboard</h1>
          <p className="text-gray-400">Real-time insights into multilingual usage patterns, model performance, and user behavior.</p>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Sessions', value: data.totalSessions.toLocaleString(), icon: '📊', color: 'from-indigo-500 to-blue-600', change: '+12%' },
            { label: 'Avg Confidence', value: `${Math.round(data.avgConfidence * 100)}%`, icon: '🎯', color: 'from-emerald-500 to-teal-600', change: '+3%' },
            { label: 'Avg Lang Switches', value: `${data.switchFrequency}x`, icon: '🔀', color: 'from-orange-500 to-red-500', change: 'per query' },
            { label: 'Correction Rate', value: `${Math.round(data.correctionRate * 100)}%`, icon: '✏️', color: 'from-purple-500 to-pink-500', change: '-2% this week' },
          ].map((kpi, i) => (
            <div key={i} className="p-5 rounded-2xl glass border border-white/10">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center text-xl mb-3`}>
                {kpi.icon}
              </div>
              <div className="text-2xl font-black text-white">{kpi.value}</div>
              <div className="text-gray-400 text-xs mt-1">{kpi.label}</div>
              <div className="text-emerald-400 text-xs mt-1">{kpi.change}</div>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Language Distribution Pie */}
          <div className="p-6 rounded-2xl glass border border-white/10">
            <h2 className="text-white font-bold mb-5">Language Token Distribution</h2>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie
                    data={data.languageDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {data.languageDistribution.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                    formatter={(v) => [`${v}%`, 'Share']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {data.languageDistribution.map((lang, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: lang.color }} />
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-white font-medium">{lang.name}</span>
                        <span className="text-gray-400">{lang.value}%</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${lang.value}%`, background: lang.color }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Confidence Over Time */}
          <div className="p-6 rounded-2xl glass border border-white/10">
            <h2 className="text-white font-bold mb-5">Transcription Confidence Trend</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data.confidenceOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="session" tick={{ fill: '#6b7280', fontSize: 11 }} />
                <YAxis domain={[0.75, 1]} tickFormatter={(v) => `${Math.round(v * 100)}%`} tick={{ fill: '#6b7280', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  formatter={(v: unknown) => [typeof v === 'number' ? `${Math.round(v * 100)}%` : String(v), 'Confidence']}
                />
                <Line
                  type="monotone"
                  dataKey="confidence"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  dot={{ fill: '#818cf8', r: 4 }}
                  activeDot={{ r: 6, fill: '#a78bfa' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Intent Frequency */}
          <div className="p-6 rounded-2xl glass border border-white/10">
            <h2 className="text-white font-bold mb-5">Top Detected Intents</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.intentFrequency} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 11 }} />
                <YAxis dataKey="intent" type="category" tick={{ fill: '#d1d5db', fontSize: 11 }} width={90} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {data.intentFrequency.map((_, i) => (
                    <Cell key={i} fill={`hsl(${240 + i * 20}, 70%, 65%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Language Switch Heatmap */}
          <div className="p-6 rounded-2xl glass border border-white/10">
            <h2 className="text-white font-bold mb-5">Code-Switch Intensity Map</h2>
            <div className="space-y-4">
              {[
                { pair: 'Hindi → English', count: 312, intensity: 0.85 },
                { pair: 'English → Hindi', count: 298, intensity: 0.81 },
                { pair: 'Tamil → English', count: 112, intensity: 0.52 },
                { pair: 'Bengali → English', count: 89, intensity: 0.43 },
                { pair: 'English → Tamil', count: 78, intensity: 0.38 },
                { pair: 'English → Bengali', count: 67, intensity: 0.32 },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-sm text-gray-300 w-40 flex-shrink-0">{item.pair}</div>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                      style={{ width: `${item.intensity * 100}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 w-12 text-right">{item.count}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-white/10 text-sm text-gray-400">
              Total switch events: <span className="text-white font-medium">956</span> across {data.totalSessions} sessions
            </div>
          </div>
        </div>

        {/* Bottom Panels */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Error Analysis */}
          <div className="p-5 rounded-2xl glass border border-white/10">
            <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">⚠️ Common Error Tokens</h3>
            <div className="space-y-2">
              {[
                { word: 'kaunsa', errors: 14, type: 'Transliteration' },
                { word: 'nahi', errors: 11, type: 'Romanized' },
                { word: 'theek', errors: 9, type: 'Spelling Variant' },
                { word: 'bhej', errors: 7, type: 'Conjugation' },
                { word: 'wala', errors: 6, type: 'Suffix' },
              ].map((e, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-white font-medium">"{e.word}"</span>
                    <span className="text-gray-500 text-xs ml-2">{e.type}</span>
                  </div>
                  <span className="text-red-400 font-medium">{e.errors}x</span>
                </div>
              ))}
            </div>
          </div>

          {/* Low Confidence Sessions */}
          <div className="p-5 rounded-2xl glass border border-white/10">
            <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">🔍 Low Confidence</h3>
            <div className="space-y-2 text-sm">
              {[
                { session: 'S-1847', conf: '68%', issue: 'Noisy background' },
                { session: 'S-1831', conf: '71%', issue: 'Fast speech' },
                { session: 'S-1822', conf: '74%', issue: 'Heavy accent' },
                { session: 'S-1814', conf: '75%', issue: 'Mixed Tanglish' },
                { session: 'S-1809', conf: '76%', issue: 'Whispered audio' },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b border-white/5">
                  <div>
                    <span className="text-gray-300 font-mono text-xs">{s.session}</span>
                    <div className="text-gray-500 text-xs">{s.issue}</div>
                  </div>
                  <span className="text-yellow-400 font-bold text-xs">{s.conf}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feature Usage */}
          <div className="p-5 rounded-2xl glass border border-white/10">
            <h3 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">📱 Feature Usage</h3>
            <div className="space-y-3">
              {[
                { feature: 'Live Recording', pct: 78, icon: '🎤' },
                { feature: 'TTS Playback', pct: 62, icon: '🔊' },
                { feature: 'Native Script', pct: 41, icon: '🔤' },
                { feature: 'Action Confirm', pct: 55, icon: '✅' },
                { feature: 'Audio Upload', pct: 23, icon: '📁' },
              ].map((f, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300">{f.icon} {f.feature}</span>
                    <span className="text-white">{f.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      style={{ width: `${f.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
