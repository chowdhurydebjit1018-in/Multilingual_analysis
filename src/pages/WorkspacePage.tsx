import { useState, useRef, useEffect } from 'react';
import { ConversationTurn, Token } from '../types';
import { SAMPLE_QUERIES } from '../data/mockData';
import TokenDisplay from '../components/TokenDisplay';

let turnId = 0;

export default function WorkspacePage() {
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  const processText = (text: string) => {
    const match = SAMPLE_QUERIES.find(q => q.text.toLowerCase().includes(text.toLowerCase().slice(0, 20))) ||
      SAMPLE_QUERIES[turnId % SAMPLE_QUERIES.length];

    setIsProcessing(true);
    setTimeout(() => {
      const newTurn: ConversationTurn = {
        id: `turn-${++turnId}`,
        timestamp: new Date(),
        userText: text,
        tokens: match.tokens as Token[],
        intents: match.intents,
        entities: match.entities,
        response: match.response,
        responseStyle: 'hinglish',
        action: match.action,
        confidence: match.intents[0]?.confidence ?? 0.9,
      };
      setTurns(prev => [...prev, newTurn]);
      setIsProcessing(false);
    }, 1000 + Math.random() * 800);
  };

  const handleSend = () => {
    if (!inputText.trim() || isProcessing) return;
    processText(inputText.trim());
    setInputText('');
  };

  const handleSample = (idx: number) => {
    processText(SAMPLE_QUERIES[idx].text);
  };

  const handleEdit = (id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const handleSaveEdit = (id: string) => {
    setTurns(prev => prev.map(t => t.id === id ? { ...t, userText: editText } : t));
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-16 flex flex-col">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col w-full">
        <div className="mb-6">
          <h1 className="text-3xl font-black text-white mb-1">💬 Conversation Workspace</h1>
          <p className="text-gray-400 text-sm">Multi-turn conversation with code-switched understanding. Edit transcripts, review entities, and trigger actions.</p>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-5 min-h-0">
          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col min-h-0">
            {/* Conversation Turns */}
            <div className="flex-1 overflow-y-auto scrollbar-thin space-y-5 mb-4 pr-1">
              {turns.length === 0 && !isProcessing && (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <div className="text-5xl mb-4">💬</div>
                  <h3 className="text-white font-bold text-lg mb-2">Start a Conversation</h3>
                  <p className="text-gray-400 text-sm mb-6 max-w-xs">Type a code-switched query or select a sample below to begin multilingual understanding.</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {SAMPLE_QUERIES.slice(0, 3).map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleSample(i)}
                        className="px-4 py-2 rounded-xl bg-indigo-900/40 border border-indigo-700/50 text-indigo-300 text-sm hover:bg-indigo-900/60 transition-all"
                      >
                        {q.intents[0]?.icon} {q.intents[0]?.displayLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {turns.map(turn => (
                <div key={turn.id} className="space-y-3">
                  {/* User Message */}
                  <div className="flex justify-end">
                    <div className="max-w-lg">
                      <div className="bg-indigo-600/80 rounded-2xl rounded-tr-sm px-4 py-3">
                        {editingId === turn.id ? (
                          <div className="flex gap-2">
                            <input
                              value={editText}
                              onChange={e => setEditText(e.target.value)}
                              className="flex-1 bg-white/10 text-white rounded-lg px-2 py-1 text-sm"
                            />
                            <button onClick={() => handleSaveEdit(turn.id)} className="text-emerald-400 text-xs">Save</button>
                            <button onClick={() => setEditingId(null)} className="text-gray-400 text-xs">Cancel</button>
                          </div>
                        ) : (
                          <div className="flex items-start gap-2">
                            <p className="text-white text-sm flex-1">{turn.userText}</p>
                            <button
                              onClick={() => handleEdit(turn.id, turn.userText)}
                              className="text-white/40 hover:text-white/80 text-xs mt-0.5 flex-shrink-0 transition-colors"
                              title="Edit transcript"
                            >
                              ✏️
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="text-right text-xs text-gray-500 mt-1 pr-1">
                        {turn.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>

                  {/* Language Tags */}
                  <div className="max-w-2xl">
                    <div className="px-4 py-3 rounded-2xl glass border border-white/10">
                      <div className="text-xs text-gray-400 mb-2 font-medium">LANGUAGE ANALYSIS</div>
                      <TokenDisplay tokens={turn.tokens} size="sm" />
                      <div className="mt-2 flex flex-wrap gap-2">
                        {turn.intents.map((intent, i) => (
                          <span key={i} className="text-xs px-2 py-1 bg-indigo-900/60 text-indigo-300 rounded-lg border border-indigo-700/50">
                            {intent.icon} {intent.displayLabel} · {Math.round(intent.confidence * 100)}%
                          </span>
                        ))}
                        {turn.entities.map(e => (
                          <span key={e.id} className="text-xs px-2 py-1 bg-purple-900/40 text-purple-300 rounded-lg border border-purple-700/30">
                            {e.type}: {e.value}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AI Response */}
                  <div className="flex justify-start">
                    <div className="max-w-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold">V</div>
                        <span className="text-xs text-gray-400">VaaniSwitch AI</span>
                      </div>
                      <div className="bg-white/10 rounded-2xl rounded-tl-sm px-4 py-3">
                        <p className="text-white text-sm">{turn.response}</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Card */}
                  {turn.action && (
                    <div className="max-w-sm ml-8">
                      <div className="p-4 rounded-xl bg-amber-900/20 border border-amber-500/30">
                        <div className="text-sm font-bold text-white mb-2">{turn.action.title}</div>
                        {turn.action.fields.slice(0, 2).map((f, i) => (
                          <div key={i} className="flex justify-between text-xs">
                            <span className="text-gray-400">{f.label}</span>
                            <span className="text-white">{f.value}</span>
                          </div>
                        ))}
                        <button className="mt-3 w-full py-1.5 bg-emerald-600/60 hover:bg-emerald-600/80 text-emerald-200 text-xs font-semibold rounded-lg transition-all">
                          ✓ Confirm Action
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isProcessing && (
                <div className="flex items-center gap-3 pl-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">V</div>
                  <div className="px-4 py-3 bg-white/10 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                    <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full" />
                    <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full" />
                    <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full" />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-white/10 pt-4">
              <div className="flex gap-3">
                <input
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder="Type a code-switched query... (e.g., 'Mera order kahan hai?')"
                  className="flex-1 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-all text-sm"
                />
                <button
                  onClick={handleSend}
                  disabled={!inputText.trim() || isProcessing}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all"
                >
                  →
                </button>
              </div>
              <div className="flex gap-2 mt-3 flex-wrap">
                {SAMPLE_QUERIES.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSample(i)}
                    disabled={isProcessing}
                    className="text-xs px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg border border-white/5 transition-all disabled:opacity-40"
                  >
                    {q.intents[0]?.icon} Quick: {q.text.slice(0, 25)}...
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right sidebar: Session Stats */}
          <div className="lg:w-64 space-y-4">
            <div className="p-4 rounded-2xl glass border border-white/10">
              <h3 className="text-white font-bold text-sm mb-3 uppercase tracking-wider">Session Stats</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Turns</span>
                  <span className="text-white font-medium">{turns.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Avg Confidence</span>
                  <span className="text-white font-medium">
                    {turns.length > 0 ? `${Math.round(turns.reduce((a, t) => a + t.confidence, 0) / turns.length * 100)}%` : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Language Switches</span>
                  <span className="text-white font-medium">
                    {turns.reduce((acc, t) => acc + t.tokens.reduce((a, tok, i) => i > 0 && t.tokens[i-1].language !== tok.language ? a+1 : a, 0), 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Actions Created</span>
                  <span className="text-white font-medium">
                    {turns.filter(t => t.action).length}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl glass border border-white/10">
              <h3 className="text-white font-bold text-sm mb-3 uppercase tracking-wider">Tools</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setTurns([])}
                  className="w-full text-left text-sm px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  🗑️ Clear conversation
                </button>
                <button className="w-full text-left text-sm px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                  📤 Export transcript
                </button>
                <button className="w-full text-left text-sm px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                  📋 Generate summary
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
