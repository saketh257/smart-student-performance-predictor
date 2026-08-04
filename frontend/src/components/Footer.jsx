import React from 'react';
import { BrainCircuit, Github, Server, Layers, Container } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-950 border-t border-slate-800/80 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Left Info */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg border border-blue-500/20">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm text-white">Smart Student Performance Predictor</span>
              <p className="text-xs text-slate-400">
                Separated Architecture: React 18 + FastAPI + Scikit-learn + Docker
              </p>
            </div>
          </div>

          {/* Tech Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-blue-400" /> React 18 & Vite
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 flex items-center gap-1">
              <Server className="w-3.5 h-3.5 text-emerald-400" /> FastAPI REST API
            </span>
            <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 flex items-center gap-1">
              <Container className="w-3.5 h-3.5 text-sky-400" /> Docker & Compose
            </span>
          </div>

        </div>

        <div className="mt-6 pt-6 border-t border-slate-900 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} SmartScore AI. Production-ready full-stack machine learning solution.
        </div>
      </div>
    </footer>
  );
}
