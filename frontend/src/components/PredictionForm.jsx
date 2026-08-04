import React from 'react';
import { 
  BookOpen, 
  Clock, 
  Award, 
  Moon, 
  CheckCircle2, 
  Tv, 
  Activity, 
  Flame, 
  Sparkles, 
  RotateCcw,
  Zap
} from 'lucide-react';

const PRESETS = {
  topPerformer: {
    name: 'Top Performer',
    hours_studied: 8.5,
    attendance: 95.0,
    previous_score: 90.0,
    sleep_hours: 8.0,
    assignments_completed: 10,
    screen_time: 2.0,
    exercise_frequency: 5,
    study_consistency: 9,
    mock_test_score: 92.0,
  },
  averageStudent: {
    name: 'Average Student',
    hours_studied: 5.0,
    attendance: 78.0,
    previous_score: 70.0,
    sleep_hours: 7.0,
    assignments_completed: 8,
    screen_time: 4.5,
    exercise_frequency: 3,
    study_consistency: 5,
    mock_test_score: 68.0,
  },
  needsImprovement: {
    name: 'Needs Support',
    hours_studied: 2.0,
    attendance: 55.0,
    previous_score: 48.0,
    sleep_hours: 4.5,
    assignments_completed: 4,
    screen_time: 7.5,
    exercise_frequency: 1,
    study_consistency: 2,
    mock_test_score: 45.0,
  }
};

export default function PredictionForm({ formData, onChange, onSubmit, isLoading, onReset }) {
  
  const handlePresetSelect = (presetKey) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      Object.entries(preset).forEach(([key, val]) => {
        if (key !== 'name') {
          onChange(key, val);
        }
      });
    }
  };

  return (
    <form onSubmit={onSubmit} className="glass-card rounded-2xl p-6 shadow-xl border border-slate-800">
      
      {/* Form Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            Student Feature Profile
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Adjust student parameters below to simulate exam score predictions.
          </p>
        </div>

        {/* Quick Presets & Reset */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Presets:
          </span>
          {Object.entries(PRESETS).map(([key, p]) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetSelect(key)}
              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all"
            >
              {p.name}
            </button>
          ))}
          <button
            type="button"
            onClick={onReset}
            title="Reset Form"
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all ml-1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* CATEGORY 1: Academic History */}
        <div className="space-y-5 bg-slate-900/50 rounded-xl p-4 border border-slate-800/80">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-blue-400 font-semibold text-sm">
            <Award className="w-4 h-4" />
            Academic History
          </div>

          {/* Previous Score */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Previous Exam Score</label>
              <span className="text-xs font-bold text-blue-400">{formData.previous_score}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={formData.previous_score}
              onChange={(e) => onChange('previous_score', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Range: 0 - 100%</p>
          </div>

          {/* Mock Test Score */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Practice Mock Exam</label>
              <span className="text-xs font-bold text-blue-400">{formData.mock_test_score}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={formData.mock_test_score}
              onChange={(e) => onChange('mock_test_score', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Range: 0 - 100%</p>
          </div>

          {/* Attendance */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Attendance Percentage</label>
              <span className="text-xs font-bold text-emerald-400">{formData.attendance}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={formData.attendance}
              onChange={(e) => onChange('attendance', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Range: 0 - 100%</p>
          </div>
        </div>

        {/* CATEGORY 2: Study Habits */}
        <div className="space-y-5 bg-slate-900/50 rounded-xl p-4 border border-slate-800/80">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-indigo-400 font-semibold text-sm">
            <BookOpen className="w-4 h-4" />
            Study Habits & Effort
          </div>

          {/* Hours Studied */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Daily Study Hours</label>
              <span className="text-xs font-bold text-indigo-400">{formData.hours_studied} hrs/day</span>
            </div>
            <input
              type="range"
              min="0"
              max="16"
              step="0.5"
              value={formData.hours_studied}
              onChange={(e) => onChange('hours_studied', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Range: 0 - 16 hrs (diminishing returns &gt; 9 hrs)</p>
          </div>

          {/* Study Consistency */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Study Consistency</label>
              <span className="text-xs font-bold text-indigo-400">{formData.study_consistency} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={formData.study_consistency}
              onChange={(e) => onChange('study_consistency', parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Consistency Rating: 1 (sporadic) to 10 (daily regular)</p>
          </div>

          {/* Assignments Completed */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Completed Assignments</label>
              <span className="text-xs font-bold text-indigo-400">{formData.assignments_completed} / 10</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={formData.assignments_completed}
              onChange={(e) => onChange('assignments_completed', parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Range: 0 - 10 completed modules</p>
          </div>
        </div>

        {/* CATEGORY 3: Well-being & Lifestyle */}
        <div className="space-y-5 bg-slate-900/50 rounded-xl p-4 border border-slate-800/80">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-sky-400 font-semibold text-sm">
            <Moon className="w-4 h-4" />
            Lifestyle & Health
          </div>

          {/* Sleep Hours */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Nightly Sleep</label>
              <span className="text-xs font-bold text-sky-400">{formData.sleep_hours} hrs</span>
            </div>
            <input
              type="range"
              min="3"
              max="14"
              step="0.5"
              value={formData.sleep_hours}
              onChange={(e) => onChange('sleep_hours', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Optimal: 7 - 8 hrs (sleep loss penalty &lt; 6 hrs)</p>
          </div>

          {/* Screen Time */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Non-Academic Screen Time</label>
              <span className="text-xs font-bold text-rose-400">{formData.screen_time} hrs/day</span>
            </div>
            <input
              type="range"
              min="0"
              max="18"
              step="0.5"
              value={formData.screen_time}
              onChange={(e) => onChange('screen_time', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Range: 0 - 18 hrs (distraction penalty &gt; 4 hrs)</p>
          </div>

          {/* Exercise Frequency */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-medium text-slate-300">Exercise Frequency</label>
              <span className="text-xs font-bold text-emerald-400">{formData.exercise_frequency} days/wk</span>
            </div>
            <input
              type="range"
              min="0"
              max="7"
              step="1"
              value={formData.exercise_frequency}
              onChange={(e) => onChange('exercise_frequency', parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">Range: 0 - 7 days per week</p>
          </div>
        </div>

      </div>

      {/* Submit Button */}
      <div className="mt-8 pt-4 border-t border-slate-800 flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Computing ML Inference...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-blue-200" />
              <span>Predict Final Exam Performance</span>
            </>
          )}
        </button>
      </div>

    </form>
  );
}
