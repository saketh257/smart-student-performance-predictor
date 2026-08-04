import React from 'react';
import { X, Trophy, CheckCircle, Cpu, ShieldCheck } from 'lucide-react';

export default function ModelInfoModal({ isOpen, onClose, modelInfo }) {
  if (!isOpen) return null;

  const candidateMetrics = modelInfo?.all_candidate_metrics || {};
  const winningModel = modelInfo?.winning_model_name;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="glass-card max-w-3xl w-full rounded-2xl p-6 border border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/20">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Machine Learning Model Comparison</h3>
              <p className="text-xs text-slate-400">
                Evaluation results across candidate regression algorithms on 1,200 unseen test samples.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Winning Model Banner */}
        {winningModel && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 border border-blue-500/30 mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  Winning Algorithm Selected
                </span>
                <div className="text-base font-bold text-white">{winningModel}</div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400 block">Test R² Score</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                {candidateMetrics[winningModel]?.r2}
              </span>
            </div>
          </div>
        )}

        {/* Comparison Matrix Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Algorithm</th>
                <th className="p-3.5 text-center">MAE (Lower Best)</th>
                <th className="p-3.5 text-center">RMSE (Lower Best)</th>
                <th className="p-3.5 text-center">R² Score (Higher Best)</th>
                <th className="p-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {Object.entries(candidateMetrics).map(([name, metrics]) => {
                const isWinner = name === winningModel;
                return (
                  <tr key={name} className={isWinner ? 'bg-blue-500/10 font-semibold' : 'hover:bg-slate-800/40'}>
                    <td className="p-3.5 flex items-center gap-2 text-white">
                      {isWinner && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {name}
                    </td>
                    <td className="p-3.5 text-center font-mono text-indigo-300">
                      {metrics.mae}
                    </td>
                    <td className="p-3.5 text-center font-mono text-sky-300">
                      {metrics.rmse}
                    </td>
                    <td className="p-3.5 text-center font-mono text-emerald-400">
                      {metrics.r2}
                    </td>
                    <td className="p-3.5 text-center">
                      {isWinner ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Selected Pipeline
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400">
                          Evaluated
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all"
          >
            Close Dialog
          </button>
        </div>

      </div>
    </div>
  );
}
