import { useState } from 'react';
import { PageType } from '../types';

interface NavbarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  accessibilityMode: boolean;
  onToggleAccessibility: () => void;
}

const navItems: { label: string; page: PageType; icon: string }[] = [
  { label: 'Home', page: 'landing', icon: '🏠' },
  { label: 'Live Demo', page: 'demo', icon: '🎤' },
  { label: 'Live Voice 2', page: 'liveVoice2', icon: '🔊' },
  { label: 'Upload', page: 'upload', icon: '📁' },
  { label: 'Workspace', page: 'workspace', icon: '💬' },
  { label: 'Analytics', page: 'analytics', icon: '📊' },
  { label: 'API', page: 'api', icon: '⚙️' },
  { label: 'Admin', page: 'admin', icon: '🛠️' },
];

export default function Navbar({ currentPage, onNavigate, accessibilityMode, onToggleAccessibility }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shadow-lg group-hover:scale-105 transition-transform">
              V
            </div>
            <div className="hidden sm:block">
              <span className="text-white font-bold text-lg">VaaniSwitch</span>
              <span className="text-indigo-400 font-bold text-lg"> AI</span>
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.page}
                onClick={() => onNavigate(item.page)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 flex items-center gap-1.5 ${
                  currentPage === item.page
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleAccessibility}
              title="Toggle Accessibility Mode"
              className={`p-2 rounded-lg transition-all text-sm ${
                accessibilityMode
                  ? 'bg-emerald-500 text-white shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              ♿
            </button>

            <button
              onClick={() => onNavigate('demo')}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25"
            >
              <span>🎤</span>
              <span>Try Demo</span>
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 text-gray-300 hover:text-white"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-slate-900/95 backdrop-blur">
          <div className="px-4 py-3 grid grid-cols-2 gap-2">
            {navItems.map(item => (
              <button
                key={item.page}
                onClick={() => { onNavigate(item.page); setMenuOpen(false); }}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  currentPage === item.page
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
