
import React, { useState } from 'react';
import { Search, Hash, RefreshCw } from 'lucide-react';
import { getRhymeDictionary } from '../services/geminiService';
import { RhymeResult } from '../types';

const Dictionary: React.FC = () => {
  const [word, setWord] = useState('');
  const [result, setResult] = useState<RhymeResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word) return;
    setLoading(true);
    const data = await getRhymeDictionary(word);
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-300">
      <header className="space-y-1">
        <h2 className="text-xl font-bold">Dicionário</h2>
        <p className="text-zinc-500 text-xs">Ferramenta técnica de rimas e wordplay.</p>
      </header>

      <form onSubmit={handleSearch} className="relative">
        <input 
          type="text" 
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="Digita uma palavra..."
          className="w-full bg-zinc-900 border border-zinc-800 p-4 rounded-xl text-sm focus:outline-none focus:border-zinc-500"
        />
        <button type="submit" className="absolute right-3 top-3 p-1 text-zinc-500">
          {loading ? <RefreshCw className="animate-spin" size={20} /> : <Search size={20} />}
        </button>
      </form>

      {result && (
        <div className="grid grid-cols-1 gap-4 pb-12">
          <Section title="Rimas Diretas" items={result.direct} />
          <Section title="Fonéticas" items={result.phonetic} />
          <Section title="Multis" items={result.multis} />
          <Section title="Wordplay" items={result.wordplay} />
        </div>
      )}
    </div>
  );
};

const Section: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
  <div className="space-y-2">
    <h3 className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest flex items-center gap-2">
      <Hash size={10} /> {title}
    </h3>
    <div className="flex flex-wrap gap-2">
      {items.length > 0 ? items.map((item, i) => (
        <span key={i} className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs text-zinc-300">
          {item}
        </span>
      )) : <span className="text-[10px] text-zinc-700 italic">Sem resultados</span>}
    </div>
  </div>
);

export default Dictionary;
