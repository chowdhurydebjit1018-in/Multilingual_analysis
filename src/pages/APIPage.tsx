import { useState } from 'react';
import { API_ENDPOINTS } from '../data/mockData';

export default function APIPage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showResponse, setShowResponse] = useState(false);
  const [apiKey, setApiKey] = useState('vsk_demo_a1b2c3d4e5f6g7h8');

  const endpoint = API_ENDPOINTS[selectedEndpoint];

  const handleTest = () => {
    setIsLoading(true);
    setShowResponse(false);
    setTimeout(() => {
      setIsLoading(false);
      setShowResponse(true);
    }, 1000 + Math.random() * 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">⚙️ API Playground</h1>
          <p className="text-gray-400">Test VaaniSwitch AI endpoints live. Explore transcription, language tagging, intent detection, and more.</p>
        </div>

        {/* API Key Banner */}
        <div className="mb-6 p-4 rounded-xl glass border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-2 text-amber-400">
            <span>🔑</span>
            <span className="font-semibold text-sm">Demo API Key</span>
          </div>
          <div className="flex-1 font-mono text-sm text-gray-300 bg-black/30 px-3 py-1.5 rounded-lg border border-white/10">
            {apiKey}
          </div>
          <button
            onClick={() => setApiKey(`vsk_demo_${Math.random().toString(36).slice(2, 18)}`)}
            className="text-xs px-3 py-1.5 bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 rounded-lg border border-amber-600/30 transition-all"
          >
            🔄 Regenerate
          </button>
          <span className="text-xs text-gray-500">Demo only · No actual billing</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Endpoint Selector */}
          <div className="p-4 rounded-2xl glass border border-white/10">
            <h2 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Endpoints</h2>
            <div className="space-y-2">
              {API_ENDPOINTS.map((ep, i) => (
                <button
                  key={i}
                  onClick={() => { setSelectedEndpoint(i); setShowResponse(false); }}
                  className={`w-full text-left p-3 rounded-xl transition-all ${
                    selectedEndpoint === i
                      ? 'bg-indigo-600/30 border border-indigo-500/50'
                      : 'bg-white/5 border border-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                      ep.method === 'POST' ? 'bg-green-900/60 text-green-300' : 'bg-blue-900/60 text-blue-300'
                    }`}>
                      {ep.method}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-gray-300 truncate">{ep.path}</div>
                </button>
              ))}
            </div>

            {/* Base URL */}
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="text-xs text-gray-500 mb-1">Base URL</div>
              <div className="font-mono text-xs text-indigo-300 break-all">https://api.vaaniswitch.ai/v1</div>
            </div>
          </div>

          {/* Main Playground */}
          <div className="lg:col-span-3 space-y-5">
            {/* Endpoint Info */}
            <div className="p-5 rounded-2xl glass border border-white/10">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-bold px-2 py-0.5 rounded bg-green-900/60 text-green-300">
                      {endpoint.method}
                    </span>
                    <code className="font-mono text-indigo-300">{endpoint.path}</code>
                  </div>
                  <p className="text-gray-400 text-sm">{endpoint.description}</p>
                </div>
                <button
                  onClick={handleTest}
                  disabled={isLoading}
                  className="flex-shrink-0 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-all flex items-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>▶ Send Request</>
                  )}
                </button>
              </div>

              {/* Headers */}
              <div className="mt-4 p-3 rounded-lg bg-black/30 border border-white/10">
                <div className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wider">Request Headers</div>
                <div className="font-mono text-xs space-y-1 text-gray-300">
                  <div><span className="text-indigo-400">Authorization:</span> Bearer {apiKey}</div>
                  <div><span className="text-indigo-400">Content-Type:</span> application/json</div>
                  <div><span className="text-indigo-400">X-Language-Hints:</span> hi,en,ta,bn</div>
                </div>
              </div>
            </div>

            {/* Request / Response Panels */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Request */}
              <div className="p-5 rounded-2xl glass border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-bold text-sm">Request Body</h3>
                  <span className="text-xs text-gray-500 font-mono">JSON</span>
                </div>
                <pre className="text-xs font-mono text-emerald-300 bg-black/30 p-3 rounded-lg overflow-auto scrollbar-thin text-left whitespace-pre-wrap max-h-64">
                  {endpoint.requestExample}
                </pre>
              </div>

              {/* Response */}
              <div className="p-5 rounded-2xl glass border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-bold text-sm">Response</h3>
                  {showResponse && (
                    <span className="text-xs text-emerald-400 font-semibold">200 OK</span>
                  )}
                  {isLoading && (
                    <span className="text-xs text-yellow-400 font-semibold animate-pulse">Pending...</span>
                  )}
                </div>
                {showResponse ? (
                  <pre className="text-xs font-mono text-blue-300 bg-black/30 p-3 rounded-lg overflow-auto scrollbar-thin text-left whitespace-pre-wrap max-h-64">
                    {endpoint.responseExample}
                  </pre>
                ) : isLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
                    Click "Send Request" to see response
                  </div>
                )}
              </div>
            </div>

            {/* Recent Requests Log */}
            <div className="p-5 rounded-2xl glass border border-white/10">
              <h3 className="text-white font-bold text-sm mb-3">📋 Recent Requests</h3>
              <div className="space-y-2">
                {[
                  { method: 'POST', path: '/api/transcribe/live', status: 200, time: '182ms', ago: '2m ago' },
                  { method: 'POST', path: '/api/intent', status: 200, time: '94ms', ago: '5m ago' },
                  { method: 'POST', path: '/api/entities', status: 200, time: '137ms', ago: '8m ago' },
                  { method: 'POST', path: '/api/respond', status: 200, time: '421ms', ago: '12m ago' },
                  { method: 'GET', path: '/api/analytics/summary', status: 200, time: '56ms', ago: '15m ago' },
                ].map((req, i) => (
                  <div key={i} className="flex items-center gap-3 text-xs py-2 border-b border-white/5">
                    <span className="font-bold text-green-400 px-1.5 py-0.5 bg-green-900/30 rounded">{req.method}</span>
                    <span className="font-mono text-gray-300 flex-1">{req.path}</span>
                    <span className="text-emerald-400 font-medium">{req.status}</span>
                    <span className="text-gray-500">{req.time}</span>
                    <span className="text-gray-600">{req.ago}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* SDK Note */}
            <div className="p-4 rounded-xl bg-indigo-900/20 border border-indigo-700/30">
              <div className="flex items-start gap-3">
                <span className="text-xl">📦</span>
                <div>
                  <div className="text-white font-semibold text-sm mb-1">SDK Available (Coming Soon)</div>
                  <code className="text-indigo-300 text-xs font-mono">npm install @vaaniswitch/sdk</code>
                  <div className="text-gray-400 text-xs mt-1">JavaScript, Python, and Go SDKs in development. Sign up for early access.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
