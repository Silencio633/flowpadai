
import React from 'react';
import { Home, Book, Settings, Info, Music } from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView }) => {
  if (activeView === 'lyrics') return <>{children}</>;

  const navItems = [
    { id: 'home', icon: Home, label: 'Início' },
    { id: 'instrumentals', icon: Music, label: 'Beats' },
    { id: 'dictionary', icon: Book, label: 'Rimas' },
    { id: 'presets', icon: Settings, label: 'Voz' },
    { id: 'about', icon: Info, label: 'Sobre' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100">
      <main className="flex-1 pb-24 overflow-y-auto">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-[#0a0a0a]/90 backdrop-blur-md border-t border-zinc-900 px-2 py-4 flex justify-around items-center z-50">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id as AppView)}
            className={`flex flex-col items-center space-y-1 transition-all duration-300 min-w-[50px] ${
              activeView === item.id ? 'text-zinc-100' : 'text-zinc-600 hover:text-zinc-400'
            }`}
          >
            <item.icon size={18} />
            <span className="text-[7px] font-bold uppercase tracking-[0.1em]">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
