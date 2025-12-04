import React from 'react';
import { GitCompare, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between py-6 px-1">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
            <GitCompare className="text-white" size={24} />
        </div>
        <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">DocuDiff <span className="text-indigo-600">Pro</span></h1>
            <p className="text-xs text-slate-400 font-medium">Smart Document Comparison</p>
        </div>
      </div>
      <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400 bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm">
        <Sparkles size={12} className="text-amber-400" />
        <span>Gemini 2.5 AI Integration Ready</span>
      </div>
    </header>
  );
};
