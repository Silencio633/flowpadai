
import React, { useState, useRef, useEffect } from 'react';
import { Settings, CheckCircle2, Mic, StopCircle, RefreshCw, AlertCircle, Volume2, Info, Play, Pause } from 'lucide-react';
import { getPresetChain, analyzeVoice } from '../services/geminiService';
import { PresetChain, VoiceAnalysis } from '../types';

const Presets: React.FC = () => {
  const [chain, setChain] = useState<PresetChain | null>(null);
  const [analysis, setAnalysis] = useState<VoiceAnalysis | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackMode, setPlaybackMode] = useState<'original' | 'treated'>('original');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [vocalEnergy, setVocalEnergy] = useState(0);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Visualizer setup
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const updateEnergy = () => {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        setVocalEnergy(average);
        animationFrameRef.current = requestAnimationFrame(updateEnergy);
      };
      updateEnergy();

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(audioBlob));
        
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          await performAnalysis(base64Audio);
        };
        stream.getTracks().forEach(track => track.stop());
        ctx.close();
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
      setAudioUrl(null);
      setAnalysis(null);
    } catch (err) {
      setError("Permissão de microfone negada.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const performAnalysis = async (base64: string) => {
    setLoading(true);
    try {
      const result = await analyzeVoice(base64);
      setAnalysis(result);
      setChain(result.suggestedPreset);
    } catch (err) {
      setError("Falha na análise vocal. Tenta novamente.");
    } finally {
      setLoading(false);
    }
  };

  const playAudio = async (mode: 'original' | 'treated') => {
    if (!audioUrl) return;
    setPlaybackMode(mode);
    
    if (audioSourceRef.current) {
      try { audioSourceRef.current.stop(); } catch (e) {}
    }

    const response = await fetch(audioUrl);
    const arrayBuffer = await response.arrayBuffer();
    
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioContextRef.current = ctx;
    
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    
    if (mode === 'treated') {
      // Simple Web Audio "Treatment" Simulation
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 150;
      
      const gain = ctx.createGain();
      gain.gain.value = 1.4; // Boost energy

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-24, ctx.currentTime);
      compressor.knee.setValueAtTime(30, ctx.currentTime);
      compressor.ratio.setValueAtTime(12, ctx.currentTime);

      source.connect(filter);
      filter.connect(compressor);
      compressor.connect(gain);
      gain.connect(ctx.destination);
    } else {
      source.connect(ctx.destination);
    }

    source.start(0);
    setIsPlaying(true);
    audioSourceRef.current = source;
    
    source.onended = () => setIsPlaying(false);
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try { audioSourceRef.current.stop(); } catch (e) {}
      setIsPlaying(false);
    }
  };

  return (
    <div className="p-6 space-y-8 pb-32 animate-in fade-in duration-300">
      <header className="space-y-1">
        <h2 className="text-xl font-bold text-zinc-100">Perfil Vocal</h2>
        <p className="text-zinc-500 text-xs">Análise técnica e teste A/B para mobile.</p>
      </header>

      {/* Voice Analysis Section */}
      <div className={`p-8 rounded-3xl border transition-all duration-500 flex flex-col items-center text-center space-y-6 ${isRecording ? 'bg-zinc-100 text-black border-white' : 'bg-zinc-900 border-zinc-800'}`}>
        {!analysis && !loading && !isRecording && (
          <>
            <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
              <Mic size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider">Testar a Voz</h3>
              <p className="text-[10px] text-zinc-500 px-8 leading-relaxed">A IA analisa sibilância, energia e tom para sugerir o preset perfeito no BandLab.</p>
            </div>
            <button 
              onClick={startRecording}
              className="px-8 py-3 bg-zinc-100 text-black rounded-full text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-xl"
            >
              Começar Gravação
            </button>
          </>
        )}

        {isRecording && (
          <div className="flex flex-col items-center space-y-6 py-4 w-full">
            <div className="flex items-center gap-1 h-12">
               {[...Array(12)].map((_, i) => (
                 <div 
                  key={i} 
                  className="w-1.5 bg-black rounded-full transition-all duration-75"
                  style={{ height: `${Math.max(10, (Math.random() * (vocalEnergy / 2)) + (vocalEnergy / 2))}%` }}
                 />
               ))}
            </div>
            <p className="text-xs font-bold uppercase tracking-widest animate-pulse">Analizando frequências...</p>
            <button 
              onClick={stopRecording} 
              className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center hover:scale-105 transition-all"
            >
              <StopCircle size={32} />
            </button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center space-y-4 py-8">
             <RefreshCw className="animate-spin text-zinc-500" size={40} />
             <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Processando Perfil...</p>
          </div>
        )}

        {analysis && !loading && !isRecording && (
          <div className="w-full space-y-8 text-left">
            <div className="flex justify-between items-center">
               <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Resultado Técnico</h3>
               <button onClick={() => setAnalysis(null)} className="text-[10px] text-zinc-600 underline hover:text-zinc-400">Novo Teste</button>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <AnalysisBadge label="Tom Predominante" value={analysis.tone} />
              <AnalysisBadge label="Energia / Dinâmica" value={analysis.intensity} />
            </div>

            {/* A/B Test Section */}
            <div className="bg-black/50 p-4 rounded-2xl border border-zinc-800 space-y-4">
               <h4 className="text-[9px] font-bold text-zinc-600 uppercase tracking-tighter">Comparação A/B (Simulada)</h4>
               <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => isPlaying && playbackMode === 'original' ? stopAudio() : playAudio('original')}
                    className={`p-3 rounded-xl border text-[10px] font-bold uppercase flex items-center justify-center gap-2 transition-all ${playbackMode === 'original' && isPlaying ? 'bg-zinc-100 text-black border-white' : 'bg-zinc-900 text-zinc-500 border-zinc-800'}`}
                  >
                    {playbackMode === 'original' && isPlaying ? <Pause size={12}/> : <Play size={12}/>} Original
                  </button>
                  <button 
                    onClick={() => isPlaying && playbackMode === 'treated' ? stopAudio() : playAudio('treated')}
                    className={`p-3 rounded-xl border text-[10px] font-bold uppercase flex items-center justify-center gap-2 transition-all ${playbackMode === 'treated' && isPlaying ? 'bg-green-500 text-black border-green-400' : 'bg-zinc-900 text-green-700 border-zinc-800'}`}
                  >
                    {playbackMode === 'treated' && isPlaying ? <Pause size={12}/> : <Zap size={12} className="fill-current"/>} Tratado
                  </button>
               </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[9px] font-bold text-zinc-500 uppercase tracking-tighter">Dicas para o teu Microfone</h4>
              <ul className="space-y-2">
                {analysis.recordingTips.map((tip, i) => (
                  <li key={i} className="text-[11px] text-zinc-300 flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 size={12} className="text-zinc-600 mt-1 shrink-0" /> {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {error && <p className="text-[10px] text-red-500 font-bold">{error}</p>}
      </div>

      {/* Preset Chain Section */}
      {chain && (
        <div className="space-y-4 animate-in slide-in-from-bottom duration-500">
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5">
                  <Volume2 size={64} />
                </div>
                
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-green-500">
                           <Settings size={14}/> {chain.name}
                        </h3>
                        <p className="text-[10px] text-zinc-500 mt-1">{chain.description || 'Optimizado para o teu perfil mobile.'}</p>
                    </div>
                </div>

                <div className="space-y-2">
                    {chain.effects.map((effect, i) => (
                        <div key={i} className="flex items-center gap-4 bg-black/40 p-4 rounded-xl border border-zinc-800/30 group hover:border-zinc-700 transition-colors">
                            <span className="text-[10px] font-mono text-zinc-600 w-4">{i + 1}</span>
                            <span className="text-xs font-semibold text-zinc-200">{effect}</span>
                            <div className="ml-auto flex gap-1">
                               <div className="w-1 h-1 rounded-full bg-zinc-800"></div>
                               <div className="w-1 h-1 rounded-full bg-zinc-800"></div>
                               <div className="w-1 h-1 rounded-full bg-zinc-800"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-zinc-100/5 p-5 rounded-2xl flex gap-4 items-start border border-zinc-800/50">
              <Info size={16} className="text-zinc-600 shrink-0 mt-0.5" />
              <p className="text-[10px] text-zinc-500 leading-relaxed italic">
                Aplica estes efeitos no BandLab Mobile. O teu microfone de celular tem excesso de médios, por isso o EQ e o De-esser são cruciais.
              </p>
            </div>
        </div>
      )}
    </div>
  );
};

const AnalysisBadge: React.FC<{ label: string, value: string }> = ({ label, value }) => (
  <div className="bg-zinc-800/30 p-4 rounded-2xl border border-zinc-800 flex-1">
    <span className="block text-[8px] uppercase font-bold text-zinc-600 mb-1 tracking-wider">{label}</span>
    <span className="text-xs font-bold text-zinc-100 capitalize">{value}</span>
  </div>
);

const Zap: React.FC<{ size?: number, className?: string }> = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

export default Presets;
