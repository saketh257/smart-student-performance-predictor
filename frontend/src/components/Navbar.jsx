import React from 'react';
import { BrainCircuit, Activity, Github, Cpu, Sparkles } from 'lucide-react';

export default function Navbar({ health, onOpenModelInfo }) {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl shadow-lg shadow-blue-500/20 text-white">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg bg-gradient-to-r from-white via-slate-200 to-blue-400 bg-clip-text text-transparent">
                  SmartScore AI
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-mono border border-blue-500/20">
                  v1.0 ML
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium hidden sm:block">
                Student Performance Predictor & Analytics
              </p>
            </div>
          </div>

          {/* Right Action Items & Status */}
          <div className="flex items-center space-x-4">
            
            {/* Model Info Button */}
            <button
              onClick={onOpenModelInfo}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-all"
            >
              <Cpu className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Model Architecture</span>
            </button>

            {/* Health Status Indicator Badge */}
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs">
              <span className="relative flex h-2.5 w-2.5">
                {health?.model_loaded ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                )}
              </span>
              <span className="text-slate-300 font-medium text-xs">
                {health?.model_loaded ? 'API & Model Online' : 'System Offline'}
              </span>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}
