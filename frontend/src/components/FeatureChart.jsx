import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend
} from 'recharts';
import { BarChart3, Info, PieChart } from 'lucide-react';

export default function FeatureChart({ result, modelInfo }) {
  const [activeTab, setActiveTab] = useState('comparison'); // 'comparison' | 'importance'

  if (!result && !modelInfo) return null;

  // Prepare comparison data
  const featureComparisonData = result?.feature_comparison
    ? [
        {
          feature: 'Previous Score',
          Student: result.feature_comparison.previous_score?.student_value || 0,
          Average: result.feature_comparison.previous_score?.average_value || 0,
        },
        {
          feature: 'Mock Test',
          Student: result.feature_comparison.mock_test_score?.student_value || 0,
          Average: result.feature_comparison.mock_test_score?.average_value || 0,
        },
        {
          feature: 'Attendance %',
          Student: result.feature_comparison.attendance?.student_value || 0,
          Average: result.feature_comparison.attendance?.average_value || 0,
        },
        {
          feature: 'Study Hrs x10',
          Student: (result.feature_comparison.hours_studied?.student_value || 0) * 10,
          Average: (result.feature_comparison.hours_studied?.average_value || 0) * 10,
        },
        {
          feature: 'Sleep Hrs x10',
          Student: (result.feature_comparison.sleep_hours?.student_value || 0) * 10,
          Average: (result.feature_comparison.sleep_hours?.average_value || 0) * 10,
        },
      ]
    : [];

  // Prepare global feature importances data
  const featureImportanceData = modelInfo?.feature_importances
    ? Object.entries(modelInfo.feature_importances).map(([feat, importance]) => ({
        feature: feat.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
        importance: roundVal(importance * 100),
      }))
    : [];

  function roundVal(v) {
    return Math.round(v * 10) / 10;
  }

  return (
    <div className="glass-card rounded-2xl p-6 shadow-xl border border-slate-800">
      
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            Feature Analysis & Analytics
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {activeTab === 'comparison'
              ? "Student profile compared against average population benchmarks."
              : "Overall Model Feature Importance weights learned during training."}
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('comparison')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'comparison'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Student vs Average
          </button>
          <button
            onClick={() => setActiveTab('importance')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'importance'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Overall Feature Importance
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'comparison' ? (
            <BarChart data={featureComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="feature" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="Student" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Average" fill="#64748b" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <BarChart data={featureImportanceData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
              <XAxis type="number" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} unit="%" />
              <YAxis dataKey="feature" type="category" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} width={130} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(val) => [`${val}%`, 'Relative Weight']}
              />
              <Bar dataKey="importance" fill="#6366f1" radius={[0, 4, 4, 0]}>
                {featureImportanceData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index === 0 ? '#3b82f6' : index < 3 ? '#6366f1' : '#475569'}
                  />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Technically Valid Explainability Callout */}
      <div className="mt-4 p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-start gap-2 text-xs text-slate-400">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-slate-300">Technical Note:</strong> Overall Model Feature Importance represents global Gini gain / split weight across all 6,000 training samples in the winning algorithm ({modelInfo?.winning_model_name || 'XGBoost'}), while the comparison tab contrasts this individual student's values against population averages.
        </p>
      </div>

    </div>
  );
}
