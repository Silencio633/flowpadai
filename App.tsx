
import React, { useState } from 'react';
import Layout from './components/Layout';
import Home from './components/Home';
import Editor from './components/Editor';
import Presets from './components/Presets';
import Dictionary from './components/Dictionary';
import About from './components/About';
import InstrumentalGenerator from './components/InstrumentalGenerator';
import { AppView } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedLyricId, setSelectedLyricId] = useState<string | undefined>(undefined);

  const handleNavigate = (view: AppView, lyricId?: string) => {
    setSelectedLyricId(lyricId);
    setActiveView(view);
  };

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'lyrics':
        return <Editor lyricId={selectedLyricId} onBack={() => handleNavigate('home')} />;
      case 'dictionary':
        return <Dictionary />;
      case 'presets':
        return <Presets />;
      case 'instrumentals':
        return <InstrumentalGenerator />;
      case 'about':
        return <About />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout activeView={activeView} setActiveView={(view) => handleNavigate(view)}>
      {renderView()}
    </Layout>
  );
};

export default App;
