import React from 'react';
import { BrainCircuit } from 'lucide-react';

export default function LoadingState({ message = "Loading ML Analytics..." }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 glass-card rounded-2xl border border-slate-800 my-6">
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-14 h-14 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        <BrainCircuit className="w-6 h-6 text-blue-400 absolute" />
      </div>
      <p className="text-sm font-semibold text-slate-300 animate-pulse">{message}</p>
      <p className="text-xs text-slate-500 mt-1">Communicating with FastAPI Backend...</p>
    </div>
  );
}
