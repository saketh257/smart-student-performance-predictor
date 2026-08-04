import React from 'react';
import { Award, TrendingUp, TrendingDown, Target, CheckCircle, ShieldCheck, AlertCircle } from 'lucide-react';

export default function PredictionResult({ result }) {
  if (!result) return null;

  const {
    predicted_score,
    category,
    difference_from_average,
    model_mae,
    model_r2,
    model_name,
  } = result;

  // Determine badge styling based on category
  const getBadgeStyle = (cat) => {
    switch (cat) {
      case 'Excellent':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          ringColor: '#10b981',
        };
      case 'Good':
        return {
          bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
          ringColor: '#3b82f6',
        };
      case 'Average':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          ringColor: '#f59e0b',
        };
      default:
        return {
          bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
          ringColor: '#f43f5e',
        };
    }
  };

  const badgeStyle = getBadgeStyle(category);

  return (
    <div className="glass-card rounded-2xl p-6 shadow-xl border border-slate-800 animate-fadeIn">
      
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-blue-400" />
          Predicted Performance Dashboard
        </h3>
        <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
          Inference Engine: {model_name}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* 1. Main Predicted Score Gauge Card */}
        <div className="flex flex-col items-center justify-center p-6 bg-slate-900/60 rounded-xl border border-slate-800 relative overflow-hidden">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Predicted Final Score
          </div>

          {/* SVG Circular Score Ring */}
          <div className="relative w-36 h-36 flex items-center justify-center my-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                strokeWidth="3.5"
                strokeDasharray={`${predicted_score}, 100`}
                strokeLinecap="round"
                stroke={badgeStyle.ringColor}
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-white tracking-tight">
                {predicted_score}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">out of 100</span>
            </div>
          </div>

          {/* Tier Category Badge */}
          <span className={`mt-3 px-3.5 py-1 rounded-full text-xs font-bold border ${badgeStyle.bg}`}>
            {category} Tier
          </span>
        </div>

        {/* 2. Population Benchmark Comparison Card */}
        <div className="flex flex-col justify-between p-6 bg-slate-900/60 rounded-xl border border-slate-800">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Population Benchmark
            </div>
            <div className="text-2xl font-bold text-white flex items-center gap-2">
              {difference_from_average >= 0 ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <TrendingUp className="w-5 h-5" />
                  +{difference_from_average} pts
                </span>
              ) : (
                <span className="text-rose-400 flex items-center gap-1">
                  <TrendingDown className="w-5 h-5" />
                  {difference_from_average} pts
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Compared to the average student baseline score of ~64.0 pts in the dataset.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>Performance Tier Range:</span>
              <span className="font-semibold text-slate-300">
                {category === 'Poor' && '0 - 39 pts'}
                {category === 'Average' && '40 - 59 pts'}
                {category === 'Good' && '60 - 79 pts'}
                {category === 'Excellent' && '80 - 100 pts'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Model Precision & Accuracy Metrics */}
        <div className="flex flex-col justify-between p-6 bg-slate-900/60 rounded-xl border border-slate-800">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              Model Accuracy & Reliability
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-400">Model R² (Variance Explained)</span>
                <span className="text-xs font-bold text-blue-400 font-mono">
                  {(model_r2 * 100).toFixed(1)}%
                </span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                <span className="text-xs text-slate-400">Mean Absolute Error (MAE)</span>
                <span className="text-xs font-bold text-indigo-400 font-mono">
                  ±{model_mae} pts
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-4">
            Trained and cross-validated on 6,000 synthetic student profiles.
          </p>
        </div>

      </div>

    </div>
  );
}
