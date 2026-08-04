import React from 'react';

export default function MetricCard({ icon: Icon, title, value, subtitle, trend, color = "blue" }) {
  const colorMap = {
    blue: "from-blue-500/20 to-blue-600/5 text-blue-400 border-blue-500/20",
    indigo: "from-indigo-500/20 to-indigo-600/5 text-indigo-400 border-indigo-500/20",
    emerald: "from-emerald-500/20 to-emerald-600/5 text-emerald-400 border-emerald-500/20",
    amber: "from-amber-500/20 to-amber-600/5 text-amber-400 border-amber-500/20",
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800 flex items-center justify-between">
      <div>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
          {title}
        </span>
        <div className="text-2xl font-bold text-white tracking-tight">
          {value}
        </div>
        {subtitle && (
          <span className="text-xs text-slate-400 font-medium block mt-1">
            {subtitle}
          </span>
        )}
      </div>

      {Icon && (
        <div className={`p-3.5 rounded-xl bg-gradient-to-br border ${colorMap[color] || colorMap.blue}`}>
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
}
