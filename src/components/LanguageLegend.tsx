import { LANGUAGE_BG } from '../data/mockData';
import { Language } from '../types';

const LANGS: { lang: Language; label: string }[] = [
  { lang: 'hindi', label: 'Hindi' },
  { lang: 'english', label: 'English' },
  { lang: 'tamil', label: 'Tamil' },
  { lang: 'bengali', label: 'Bengali' },
];

interface Props {
  activeLangs?: Language[];
}

export default function LanguageLegend({ activeLangs }: Props) {
  const displayLangs = activeLangs ? LANGS.filter(l => activeLangs.includes(l.lang)) : LANGS;
  return (
    <div className="flex flex-wrap gap-2 items-center">
      {displayLangs.map(l => (
        <span key={l.lang} className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${LANGUAGE_BG[l.lang]}`}>
          {l.label}
        </span>
      ))}
    </div>
  );
}
