import React, { useState } from 'react';
import { Download, Wand2, RefreshCcw } from 'lucide-react';
import { downloadText } from '../services/fileService';
import { analyzeDifferences } from '../services/geminiService';

interface ToolbarProps {
  originalText: string;
  modifiedText: string;
  hasDocs: boolean;
  onClear: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ originalText, modifiedText, hasDocs, onClear }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const handleExport = () => {
    downloadText(modifiedText, `merged_doc_${new Date().getTime()}.txt`);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAiSummary(null);
    const summary = await analyzeDifferences(originalText, modifiedText);
    setAiSummary(summary);
    setIsAnalyzing(false);
  };

  if (!hasDocs) return null;

  return (
    <div className="flex flex-col gap-4 mb-4">
      <div className="flex items-center justify-between bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex gap-2">
            <button 
              onClick={onClear}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors"
            >
              <RefreshCcw size={16} />
              Reset
            </button>
        </div>
        <div className="flex gap-2">
           <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors disabled:opacity-50"
            >
              <Wand2 size={16} className={isAnalyzing ? "animate-spin" : ""} />
              {isAnalyzing ? "Analyzing..." : "AI Summary"}
            </button>
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-md hover:shadow-lg transition-all"
            >
              <Download size={16} />
              Export Merged
            </button>
        </div>
      </div>

      {aiSummary && (
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-6 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
           <div className="flex items-center gap-2 mb-3">
             <div className="bg-indigo-100 p-1.5 rounded-md">
                <Wand2 size={16} className="text-indigo-600" />
             </div>
             <h3 className="font-semibold text-slate-800 text-sm">Gemini AI Analysis</h3>
           </div>
           <div className="prose prose-sm prose-indigo max-w-none text-slate-600">
              <pre className="whitespace-pre-wrap font-sans text-sm">{aiSummary}</pre>
           </div>
           <button onClick={() => setAiSummary(null)} className="mt-4 text-xs text-indigo-500 hover:text-indigo-700 underline">
             Close Analysis
           </button>
        </div>
      )}
    </div>
  );
};
