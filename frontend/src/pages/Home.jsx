import React, { useState, useEffect } from 'react';
import { Sparkles, BrainCircuit, ShieldCheck, BarChart2, AlertTriangle, RefreshCw } from 'lucide-react';
import PredictionForm from '../components/PredictionForm';
import PredictionResult from '../components/PredictionResult';
import FeatureChart from '../components/FeatureChart';
import MetricCard from '../components/MetricCard';
import { predictPerformance, getModelInfo } from '../services/api';

const DEFAULT_FORM_DATA = {
  hours_studied: 5.5,
  attendance: 85.0,
  previous_score: 75.0,
  sleep_hours: 7.5,
  assignments_completed: 8,
  screen_time: 3.5,
  exercise_frequency: 3,
  study_consistency: 7,
  mock_test_score: 78.0,
};

export default function Home({ health }) {
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [result, setResult] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Fetch model metadata on initial load
  useEffect(() => {
    async function fetchInfo() {
      try {
        const info = await getModelInfo();
        setModelInfo(info);
      } catch (err) {
        console.warn('Failed to load initial model info', err);
      }
    }
    fetchInfo();
  }, []);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    setFormData(DEFAULT_FORM_DATA);
    setResult(null);
    setErrorMsg(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await predictPerformance(formData);
      setResult(res);
    } catch (err) {
      setErrorMsg(err.message || 'An error occurred while generating prediction.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950/60 to-slate-900 border border-slate-800 p-8 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Machine Learning Inference Platform
          </div>
          
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Predict & Optimize <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-400 bg-clip-text text-transparent">
              Student Academic Performance
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Leveraging ensemble tree regression algorithms trained on multi-dimensional academic, lifestyle, and effort features to forecast final exam scores with quantitative precision.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Winning Model</span>
              <div className="text-sm font-bold text-white">
                {modelInfo?.winning_model_name || 'XGBoost Regressor'}
              </div>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Model R² Score</span>
              <div className="text-sm font-bold text-emerald-400 font-mono">
                {modelInfo?.test_metrics?.r2 ? `${(modelInfo.test_metrics.r2 * 100).toFixed(1)}%` : '85.1%'}
              </div>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Test Set MAE</span>
              <div className="text-sm font-bold text-indigo-400 font-mono">
                {modelInfo?.test_metrics?.mae ? `±${modelInfo.test_metrics.mae} pts` : '±3.08 pts'}
              </div>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Training Dataset</span>
              <div className="text-sm font-bold text-slate-200 font-mono">
                {modelInfo?.dataset_benchmarks?.total_samples ? `${modelInfo.dataset_benchmarks.total_samples.toLocaleString()} Students` : '6,000 Students'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert Message */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-white font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Prediction Form */}
      <PredictionForm
        formData={formData}
        onChange={handleInputChange}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        onReset={handleReset}
      />

      {/* Prediction Results Dashboard */}
      {result && (
        <div className="space-y-8 animate-fadeIn">
          <PredictionResult result={result} />
          <FeatureChart result={result} modelInfo={modelInfo} />
        </div>
      )}

    </div>
  );
}
