
import React, { useState, useEffect, useRef } from 'react';
import { Hash, Layers, RefreshCw, Send, Zap, ChevronLeft, Save, MessageSquare, X, Check, Copy, BarChart3, AlertCircle } from 'lucide-react';
import { getLyricsSuggestions, getChatHelp } from '../services/geminiService';
import { storageService } from '../services/storageService';
import { Suggestion, ChatMessage, Lyric } from '../types';

interface EditorProps {
  lyricId?: string;
  onBack: () => void;
}

interface Toast {
  message: string;
  type: 'success' | 'info' | 'error';
  id: number;
}

const Editor: React.FC<EditorProps> = ({ lyricId, onBack }) => {
  const [id, setId] = useState(lyricId || Math.random().toString(36).substr(2, 9));
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const addToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const newToast = { message, type, id: Date.now() };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newToast.id));
    }, 3000);
  };

  useEffect(() => {
    if (lyricId) {
      const existing = storageService.getLyricById(lyricId);
      if (existing) {
        setTitle(existing.title);
        setText(existing.content);
        setId(existing.id);
      }
    }
  }, [lyricId]);

  // Auto-save logic: saves after 3 seconds of inactivity
  useEffect(() => {
    if (text.length > 0) {
      if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
      autoSaveRef.current = setTimeout(() => {
        handleSave(true);
      }, 3000);
    }
    return () => { if (autoSaveRef.current) clearTimeout(autoSaveRef.current); };
  }, [text, title]);

  // Suggestion logic: analyzes after 5 seconds of inactivity
  useEffect(() => {
    if (text.length > 10) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        setIsAnalyzing(true);
        const results = await getLyricsSuggestions(text);
        setSuggestions(results);
        setIsAnalyzing(false);
      }, 5000);
    }
  }, [text]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSave = (silent = false) => {
    if (!silent) setIsSaving(true);
    
    const lyric: Lyric = {
      id,
      title: title || (text.split('\n')[0].substring(0, 20) || 'Sem título'),
      content: text,
      updatedAt: Date.now()
    };
    
    storageService.saveLyric(lyric);
    
    if (!silent) {
      setTimeout(() => {
        setIsSaving(false);
        setJustSaved(true);
        addToast("Letra guardada com sucesso");
        setTimeout(() => setJustSaved(false), 2000);
      }, 400);
    } else {
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    }
  };

  const handleCopy = () => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setJustCopied(true);
      addToast("Copiado para a área de transferência", "info");
      setTimeout(() => setJustCopied(false), 2000);
    });
  };

  const addSuggestion = (content: string) => {
    setText(prev => prev.trim() + ' ' + content);
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;
    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: chatInput }];
    setChatHistory(newHistory);
    setChatInput('');
    setIsChatLoading(true);
    const response = await getChatHelp(newHistory);
    setChatHistory([...newHistory, { role: 'model', text: response }]);
    setIsChatLoading(false);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const estTime = Math.ceil(wordCount / 130); // Rough estimate at 130 wpm

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-zinc-100 overflow-hidden relative">
      {/* Floating Toasts */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 w-full max-w-[80%] pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300 border backdrop-blur-md ${
              toast.type === 'success' ? 'bg-zinc-100 text-black border-white' : 
              toast.type === 'info' ? 'bg-zinc-900/90 text-zinc-100 border-zinc-800' : 
              'bg-red-900/90 text-white border-red-800'
            }`}
          >
            {toast.type === 'success' ? <Check size={12} strokeWidth={3} /> : toast.type === 'info' ? <Copy size={12} /> : <AlertCircle size={12} />}
            {toast.message}
          </div>
        ))}
      </div>

      <header className="px-6 py-4 flex items-center justify-between border-b border-zinc-900 bg-[#0a0a0a] z-20 transition-all duration-300">
        <button onClick={onBack} className="text-zinc-500 hover:text-zinc-200 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <input 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título da música"
          className="bg-transparent text-sm font-medium text-center focus:outline-none placeholder:text-zinc-800 flex-1 px-4"
        />
        <div className="flex items-center gap-3">
          {isAnalyzing && <RefreshCw size={14} className="text-zinc-500 animate-spin" />}
          
          <button 
            onClick={handleCopy}
            title="Copiar letra"
            className={`p-2 rounded-full transition-all duration-300 ${justCopied ? 'bg-zinc-100 text-black scale-110 shadow-lg' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900'}`}
          >
            {justCopied ? <Check size={16} strokeWidth={3} /> : <Copy size={18} />}
          </button>

          <button 
            onClick={() => handleSave()}
            title="Salvar letra"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-500 group relative ${
              isSaving ? 'text-zinc-400' : 
              justSaved ? 'bg-zinc-800/50 text-zinc-100 shadow-[0_0_15px_rgba(255,255,255,0.05)]' : 
              'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            <div className="relative flex items-center justify-center">
              {isSaving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={18} className={`${justSaved ? 'scale-90 opacity-0' : 'scale-100 opacity-100'} transition-all duration-300`} />}
              {justSaved && !isSaving && <Check size={16} strokeWidth={3} className="absolute inset-0 m-auto text-green-500 animate-in zoom-in duration-300" />}
            </div>
            {!isSaving && (
              <span className={`text-[9px] font-bold uppercase tracking-tight overflow-hidden transition-all duration-300 ${justSaved ? 'w-10 opacity-100' : 'w-0 opacity-0'}`}>
                {justSaved ? 'Salvo' : ''}
              </span>
            )}
            {/* Background saving pulse */}
            {justSaved && (
              <span className="absolute inset-0 rounded-full bg-zinc-100/10 animate-ping opacity-50 pointer-events-none"></span>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 relative">
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escreve o teu hit..."
          className="w-full h-full bg-transparent p-6 pb-40 text-xl leading-relaxed placeholder:text-zinc-900 focus:outline-none resize-none font-light selection:bg-zinc-800"
        />
        
        <div className="absolute bottom-4 left-6 flex items-center gap-4 text-[9px] font-bold text-zinc-700 uppercase tracking-widest bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full border border-zinc-900/50 transition-all hover:border-zinc-700">
           <span className="flex items-center gap-1"><BarChart3 size={10} /> {wordCount} palavras</span>
           <span className="opacity-30">|</span>
           <span className="flex items-center gap-1">~{estTime} min flow</span>
        </div>
      </div>

      <div className="absolute bottom-24 left-0 right-0 px-6 pointer-events-none">
        <div className="flex flex-wrap gap-2 pointer-events-auto max-h-32 overflow-y-auto pb-4 scrollbar-hide">
          {suggestions.map((s, i) => (
            <button 
              key={i} 
              onClick={() => addSuggestion(s.content)} 
              className="bg-zinc-900/95 backdrop-blur-md border border-zinc-800 px-3 py-2 rounded-lg flex flex-col items-start gap-0.5 shadow-xl hover:border-zinc-400 hover:translate-y-[-2px] active:scale-95 transition-all duration-300"
            >
              <span className="text-[8px] uppercase font-bold text-zinc-500 tracking-tighter">{s.type}</span>
              <p className="text-xs font-medium text-zinc-200">{s.content}</p>
            </button>
          ))}
        </div>
      </div>

      <footer className="p-4 bg-[#0a0a0a] border-t border-zinc-900 grid grid-cols-4 gap-2 pb-6">
        <ActionButton icon={<Hash size={18}/>} label="Rimas" onClick={() => setIsChatOpen(true)} />
        <ActionButton icon={<Layers size={18}/>} label="Sentido" onClick={() => setIsChatOpen(true)} />
        <ActionButton icon={<Send size={18}/>} label="Flow" onClick={() => setIsChatOpen(true)} />
        <ActionButton icon={<Zap size={18}/>} label="Destravar" onClick={() => setIsChatOpen(true)} />
      </footer>

      {isChatOpen && (
        <div className="absolute inset-0 bg-black/95 z-50 flex flex-col p-6 animate-in slide-in-from-bottom duration-300">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Destravar IA</h3>
            <button onClick={() => setIsChatOpen(false)} className="text-zinc-500 hover:text-white transition-colors"><X size={24}/></button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 scrollbar-hide">
            {chatHistory.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-50">
                <div className="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center">
                  <Zap size={20} className="text-zinc-500" />
                </div>
                <p className="text-zinc-600 text-xs italic text-center px-8">Diz o que te trava ou pede uma sugestão direta para o teu flow.</p>
              </div>
            )}
            {chatHistory.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-xs ${m.role === 'user' ? 'bg-zinc-800 text-zinc-200 rounded-tr-none' : 'bg-zinc-100 text-black font-medium rounded-tl-none shadow-lg'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isChatLoading && (
              <div className="flex justify-start">
                <div className="bg-zinc-900 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <RefreshCw className="animate-spin text-zinc-500" size={12} />
                  <span className="text-[10px] text-zinc-600 font-bold uppercase">FlowPad a pensar...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleSendChatMessage} className="flex gap-2">
            <input 
              value={chatInput} 
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Estou travado no refrão..." 
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-xs focus:outline-none focus:border-zinc-600 transition-all"
            />
            <button type="submit" className="p-4 bg-zinc-100 text-black rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg">
              <MessageSquare size={18}/>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const ActionButton: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void }> = ({ icon, label, onClick }) => (
  <button onClick={onClick} className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl hover:bg-zinc-900 active:scale-95 transition-all group">
    <div className="text-zinc-500 group-hover:text-zinc-200 transition-colors">{icon}</div>
    <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">{label}</span>
  </button>
);

export default Editor;
