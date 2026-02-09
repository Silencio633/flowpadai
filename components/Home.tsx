
import React, { useEffect, useState } from 'react';
import { Plus, ChevronRight, FileText, Clock, Trash2, Search, Download } from 'lucide-react';
import { AppView, Lyric } from '../types';
import { storageService } from '../services/storageService';
import Logo from './Logo';

interface HomeProps {
  onNavigate: (view: AppView, lyricId?: string) => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const [lyrics, setLyrics] = useState<Lyric[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    setLyrics(storageService.getLyrics().sort((a, b) => b.updatedAt - a.updatedAt));

    // Lógica para detetar se o app pode ser instalado (PWA Android)
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    // Verificar se já está a correr como app instalado
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const formatDate = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    if (diff < 60000) return 'Agora mesmo';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m atrás`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h atrás`;
    return new Date(timestamp).toLocaleDateString();
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Eliminar esta letra?')) {
      storageService.deleteLyric(id);
      setLyrics(storageService.getLyrics().sort((a, b) => b.updatedAt - a.updatedAt));
    }
  };

  const filteredLyrics = lyrics.filter(l => 
    l.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 min-h-full flex flex-col">
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Logo size={32} />
          <h1 className="text-xl font-medium tracking-tight text-zinc-400">
            Flow<span className="text-zinc-100">Pad</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {deferredPrompt && !isInstalled && (
            <button 
              onClick={handleInstallClick}
              className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider hover:bg-zinc-800 transition-all"
            >
              <Download size={14} /> Instalar App
            </button>
          )}
          <button 
            onClick={() => onNavigate('lyrics')}
            className="w-10 h-10 bg-zinc-100 text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg"
          >
            <Plus size={24} />
          </button>
        </div>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-zinc-700" size={16} />
        <input 
          type="text"
          placeholder="Pesquisar rimas ou títulos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-zinc-600 transition-all"
        />
      </div>

      <div className="space-y-6 flex-1">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Arquivos Salvos</h2>
          <span className="text-[10px] text-zinc-600">{filteredLyrics.length} Itens</span>
        </div>

        <div className="space-y-3">
          {filteredLyrics.length > 0 ? filteredLyrics.map((lyric) => (
            <div 
              key={lyric.id}
              onClick={() => onNavigate('lyrics', lyric.id)}
              className="bg-zinc-900/40 border border-zinc-800/30 p-4 rounded-xl flex items-center gap-4 cursor-pointer hover:bg-zinc-800/50 transition-colors group"
            >
              <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-500 group-hover:text-zinc-300">
                <FileText size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-zinc-200 truncate">{lyric.title || 'Sem título'}</h3>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                   <Clock size={10} />
                   <span>{formatDate(lyric.updatedAt)}</span>
                </div>
              </div>
              <button 
                onClick={(e) => handleDelete(e, lyric.id)}
                className="p-2 text-zinc-700 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
              <ChevronRight size={16} className="text-zinc-700 group-hover:text-zinc-500 transition-colors" />
            </div>
          )) : (
            <div className="py-12 text-center space-y-4">
              <div className="inline-flex w-12 h-12 bg-zinc-900 rounded-full items-center justify-center text-zinc-700">
                <FileText size={24} />
              </div>
              <p className="text-xs text-zinc-600 font-medium">
                {searchTerm ? 'Nenhum resultado encontrado.' : 'Nenhuma letra guardada ainda.'}
              </p>
            </div>
          )}
        </div>

        {!searchTerm && (
          <button 
            onClick={() => onNavigate('lyrics')}
            className="w-full py-4 border border-zinc-800 border-dashed rounded-xl text-zinc-500 text-xs font-medium hover:text-zinc-300 hover:border-zinc-600 transition-all"
          >
            + Nova Letra
          </button>
        )}
      </div>

      <footer className="pt-8 pb-4 text-center">
        <p className="text-[9px] text-zinc-700 font-medium uppercase tracking-tighter">
          © 2026 TLX Júnior • FlowPad AI v1.0.4
        </p>
      </footer>
    </div>
  );
};

export default Home;
