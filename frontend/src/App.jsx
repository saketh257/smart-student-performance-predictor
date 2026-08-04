import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ModelInfoModal from './components/ModelInfoModal';
import { checkHealth, getModelInfo } from './services/api';

export default function App() {
  const [health, setHealth] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Poll system health once on load
  useEffect(() => {
    async function verifyBackend() {
      const h = await checkHealth();
      setHealth(h);
      if (h.model_loaded) {
        try {
          const info = await getModelInfo();
          setModelInfo(info);
        } catch (e) {
          console.warn('Could not fetch model info', e);
        }
      }
    }
    verifyBackend();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar
        health={health}
        onOpenModelInfo={() => setIsModalOpen(true)}
      />

      <main className="flex-1">
        <Home health={health} />
      </main>

      <Footer />

      <ModelInfoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        modelInfo={modelInfo}
      />
    </div>
  );
}
