
import React, { useState } from 'react';
import { Music, Play, Download, Sliders, Activity, Wind } from 'lucide-react';
import { generateInstrumentalIdea } from '../services/geminiService';
import { InstrumentalResult } from '../types';

const InstrumentalGenerator: React.FC = () => {
  const [params, setParams] = useState({ genre: 'Afrobeat', bpm: 100, mood: 'Relaxed' });
  const [result, setResult] = useState<InstrumentalResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const idea = await generateInstrumentalIdea(params);
    setResult(idea);
    setLoading(false);
  };

  return (
    <div className="p-6 space-y-8 pb-32">
      <header className="space-y-1">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Music size={24} className="text-green-500" /> Instrumentais
        </h2>
        <p className="text-zinc-500 text-sm">Gera progressões e ideias para os teus beats.</p>
      </header>

      <div className="glass p-6 rounded-3xl space-y-6">
        <div className="space-y-4">
          <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Estilo Musical</label>
          <div className="flex flex-wrap gap-2">
            {['Afrobeat', 'Trap', 'Drill', 'R&B', 'Amapiano'].map(g => (
              <button 
                key={g} 
                onClick={() => setParams({...params, genre: g})}
                className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${params.genre === g ? 'bg-green-600 border-green-500' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex justify-between">
            BPM <span>{params.bpm}</span>
          </label>
          <input 
            type="range" min="60" max="180" 
            value={params.bpm} 
            onChange={(e) => setParams({...params, bpm: parseInt(e.target.value)})}
            className="w-full accent-green-500 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div className="space-y-4">
          <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Mood / Vibe</label>
          <div className="flex flex-wrap gap-2">
            {['Escuro', 'Energético', 'Melancólico', 'Vencedor'].map(m => (
              <button 
                key={m} 
                onClick={() => setParams({...params, mood: m})}
                className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${params.mood === m ? 'bg-zinc-100 text-black border-zinc-100' : 'bg-zinc-900 border-zinc-800 text-zinc-400'}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-4 bg-green-600 hover:bg-green-500 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? <Activity className="animate-spin" /> : <Play size={20} fill="currentColor" />}
          {loading ? 'A calcular frequências...' : 'Gerar Progressão'}
        </button>
      </div>

      {result && (
        <div className="glass p-6 rounded-3xl border-l-4 border-green-500 space-y-6 animate-in slide-in-from-bottom duration-500">
          <div className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-widest text-green-500 flex items-center gap-2">
              <Wind size={14}/> Progressão de Acordes
            </h3>
            <div className="flex gap-2">
              {result.chords.map((chord, i) => (
                <div key={i} className="bg-zinc-900 px-4 py-3 rounded-xl text-lg font-bold border border-zinc-800 flex-1 text-center">
                  {chord}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
             <h3 className="text-sm font-bold uppercase tracking-widest text-green-500 flex items-center gap-2">
              <Sliders size={14}/> Direção Melódica
            </h3>
            <p className="text-sm text-zinc-300 italic leading-relaxed">
              "{result.melodyDescription}"
            </p>
          </div>

          <div className="pt-4 flex items-center justify-between">
            <p className="text-[10px] text-zinc-500 uppercase font-medium">Livre para uso comercial</p>
            <button className="flex items-center gap-1 text-green-500 text-xs font-bold hover:underline">
              <Download size={14} /> Exportar MIDI
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstrumentalGenerator;
