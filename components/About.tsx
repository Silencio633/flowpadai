
import React, { useState } from 'react';
import { Info, ShieldCheck, Mail, Copyright, Terminal, ChevronDown, ChevronUp } from 'lucide-react';
import Logo from './Logo';

const About: React.FC = () => {
  const [showDevInfo, setShowDevInfo] = useState(false);

  return (
    <div className="p-6 space-y-12 animate-in fade-in duration-700 max-w-md mx-auto pb-32">
      <header className="text-center space-y-4 pt-16 flex flex-col items-center">
        <Logo size={80} className="shadow-2xl mb-2" />
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tighter text-zinc-100">
            FlowPad <span className="text-zinc-600">AI</span>
          </h1>
          <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-zinc-500">Versão 1.0.4</p>
        </div>
      </header>

      <div className="space-y-10">
        <section className="space-y-3">
          <h2 className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest flex items-center gap-2">
            <Info size={12} /> A Ferramenta
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed font-light">
            Suporte criativo silencioso para artistas urbanos. Escrita técnica, 
            dicionário de rimas e análise vocal mobile com foco em performance e 
            presets nativos do BandLab.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest flex items-center gap-2">
            <ShieldCheck size={12} /> Propriedade & Lógica
          </h2>
          <p className="text-xs text-zinc-500 leading-relaxed italic font-light">
            Conteúdo, lógica e funcionalidades protegidas por direitos autorais. 
            Análise vocal processada em tempo real sem armazenamento de áudio.
          </p>
        </section>

        {/* Developer Helper Section */}
        <section className="pt-4 border-t border-zinc-900">
          <button 
            onClick={() => setShowDevInfo(!showDevInfo)}
            className="flex items-center justify-between w-full text-[9px] uppercase font-bold text-zinc-800 hover:text-zinc-600 transition-colors"
          >
            <span className="flex items-center gap-2"><Terminal size={12}/> Info de Build (APK)</span>
            {showDevInfo ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
          </button>
          
          {showDevInfo && (
            <div className="mt-4 p-4 bg-zinc-900/50 rounded-xl border border-zinc-800 space-y-3 animate-in slide-in-from-top-2">
               <div className="space-y-1">
                 <p className="text-[8px] text-zinc-600 font-bold uppercase">Package Name Sugerido</p>
                 <code className="text-[10px] text-zinc-400 block bg-black p-2 rounded">app.flowpad.twa</code>
               </div>
               <div className="space-y-1">
                 <p className="text-[8px] text-zinc-600 font-bold uppercase">Digital Asset Links</p>
                 <p className="text-[10px] text-zinc-500 leading-tight">
                   Após o build no Termux, coloca o SHA-256 no ficheiro <code>/.well-known/assetlinks.json</code> do teu host para remover a barra de navegação.
                 </p>
               </div>
            </div>
          )}
        </section>
      </div>

      <footer className="pt-16 border-t border-zinc-900/50 text-center space-y-6">
        <div className="flex justify-center gap-8 text-zinc-600">
           <a href="mailto:contato@tlx.com" className="hover:text-zinc-400 transition-colors">
             <Mail size={18} />
           </a>
        </div>
        
        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-500 font-medium tracking-tight">
            <Copyright size={10} /> 
            <span>2026 TLX Júnior. Todos os direitos reservados.</span>
          </div>
          <p className="text-[8px] text-zinc-700 uppercase tracking-[0.2em] font-bold">
            TLX JÚNIOR (TLX) • PROJETADO PARA ARTISTAS
          </p>
        </div>
      </footer>
    </div>
  );
};

export default About;
