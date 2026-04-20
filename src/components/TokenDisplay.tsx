import { Token } from '../types';
import { LANGUAGE_BG } from '../data/mockData';

interface TokenDisplayProps {
  tokens: Token[];
  size?: 'sm' | 'md' | 'lg';
  showTooltip?: boolean;
}

const sizeClass = {
  sm: 'text-sm px-2 py-0.5',
  md: 'text-base px-2.5 py-1',
  lg: 'text-lg px-3 py-1.5',
};

export default function TokenDisplay({ tokens, size = 'md', showTooltip = true }: TokenDisplayProps) {
  return (
    <div className="flex flex-wrap gap-1 items-center leading-loose">
      {tokens.map(token => (
        <span
          key={token.id}
          className={`token-tag rounded-lg font-medium ${sizeClass[size]} ${LANGUAGE_BG[token.language]} relative group cursor-default`}
          title={showTooltip ? `${token.language.toUpperCase()} · ${Math.round(token.confidence * 100)}% confidence` : undefined}
        >
          {token.text}
          {showTooltip && (
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs bg-gray-900 text-white rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              {token.language} · {Math.round(token.confidence * 100)}%
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
