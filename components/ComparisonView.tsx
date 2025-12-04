import React, { useEffect, useRef, useState, useMemo } from 'react';
import { DiffPart } from '../types';
import * as Diff from 'diff';
import { ArrowRight, ArrowLeft, RefreshCw, Lock } from 'lucide-react';

interface ComparisonViewProps {
  originalText: string;
  modifiedText: string;
  onUpdateModified: (newText: string) => void;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ originalText, modifiedText, onUpdateModified }) => {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState<'left' | 'right' | null>(null);

  // Compute Diff
  // We use Diff.diffWordsWithSpace to preserve formatting mostly, or diffLines for code.
  // For documents, diffWords is usually best.
  const diffs = useMemo(() => {
    return Diff.diffWords(originalText, modifiedText);
  }, [originalText, modifiedText]);

  // Sync Scroll Logic
  const handleScroll = (source: 'left' | 'right') => {
    if (isScrolling && isScrolling !== source) return;

    setIsScrolling(source);
    
    const sourceEl = source === 'left' ? leftRef.current : rightRef.current;
    const targetEl = source === 'left' ? rightRef.current : leftRef.current;

    if (sourceEl && targetEl) {
      const percentage = sourceEl.scrollTop / (sourceEl.scrollHeight - sourceEl.clientHeight);
      const targetScrollTop = percentage * (targetEl.scrollHeight - targetEl.clientHeight);
      
      // Only set if not NaN (handling empty divs)
      if (!isNaN(targetScrollTop)) {
          targetEl.scrollTop = targetScrollTop;
      }
    }

    // Debounce clearing the scroll lock
    setTimeout(() => setIsScrolling(null), 50);
  };

  // Merge Logic
  const handleMerge = (partIndex: number, action: 'accept' | 'reject') => {
    // Reconstruct the text based on the action
    let currentPartIndex = 0;
    let newText = "";

    diffs.forEach((part, index) => {
        if (index === partIndex) {
             // We are interacting with this specific difference
             if (part.added) {
                // If it was added (Green), and we click it, we usually want to REMOVE it (Reject change)
                // Or maybe the user wants to keep it? 
                // Let's standardise: 
                // Left View shows Removals (Red). Right View shows Additions (Green).
                // If I click Red on Left (It was removed from Right), I want to "Restore" it to Right.
                // If I click Green on Right (It was added to Right), I want to "Remove" it from Right.
             }
        }
        
        // Re-assembling logic is tricky because 'diffs' is a comparison result, not a linear document.
        // Simplified Logic:
        // The 'modifiedText' state controls the Right panel.
        // We need to mutate 'modifiedText'.
    });
    
    // To implement "Click to Insert/Remove" robustly:
    // We iterate the diffs.
    // If we click a "Removed" part (Red, displayed on Left), we want to append it to the relevant position in Modified.
    // If we click an "Added" part (Green, displayed on Right), we want to remove it from Modified.
    
    const clickedPart = diffs[partIndex];
    let reconstructed = "";
    
    diffs.forEach((part, idx) => {
        if (idx === partIndex) {
            if (part.removed) {
                // Restore it (treat as normal text)
                reconstructed += part.value; 
            } else if (part.added) {
                // Reject it (skip adding it)
                // do nothing
            } else {
                reconstructed += part.value;
            }
        } else {
            // Normal behavior
            if (part.added) {
                reconstructed += part.value;
            } else if (!part.removed) {
                reconstructed += part.value;
            }
        }
    });
    
    onUpdateModified(reconstructed);
  };

  return (
    <div className="flex-1 flex gap-4 overflow-hidden h-full relative">
        {/* Connection Line Decorator */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-200 -translate-x-1/2 z-10 hidden md:block"></div>
        
        {/* LEFT PANEL: Original (Reference) */}
        <div 
            ref={leftRef}
            onScroll={() => handleScroll('left')}
            className="flex-1 bg-white rounded-xl shadow-inner border border-slate-200 overflow-y-auto overflow-x-hidden p-6 relative no-scrollbar"
        >
            <div className="absolute top-2 left-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 select-none">
                Original Version
            </div>
            <div className="mt-6 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-600">
                {diffs.map((part, index) => {
                    // In Original View, we show "Removed" parts (Red) and "Common" parts. We usually hide "Added" parts or show them as gaps.
                    // Ideally: Show removed text in Red. Added text is invisible here (it doesn't exist in original).
                    if (part.added) return null;
                    
                    if (part.removed) {
                        return (
                            <span 
                                key={index} 
                                onClick={() => handleMerge(index, 'accept')}
                                title="Click to restore this text to the modified version"
                                className="bg-rose-100 text-rose-700 decoration-rose-400 line-through decoration-2 cursor-pointer hover:bg-rose-200 hover:text-rose-900 transition-colors py-0.5 rounded px-1"
                            >
                                {part.value}
                            </span>
                        );
                    }
                    return <span key={index}>{part.value}</span>;
                })}
            </div>
        </div>

        {/* RIGHT PANEL: Modified (Editable Result) */}
        <div 
            ref={rightRef}
            onScroll={() => handleScroll('right')}
            className="flex-1 bg-white rounded-xl shadow-inner border border-slate-200 overflow-y-auto overflow-x-hidden p-6 relative no-scrollbar"
        >
             <div className="absolute top-2 left-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 select-none flex items-center gap-2">
                Modified Version <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">Target</span>
            </div>
            <div className="mt-6 whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-600">
                {diffs.map((part, index) => {
                    // In Modified View, we show "Added" parts (Green) and "Common" parts. "Removed" parts are gone (or shown as markers, but let's hide them for cleaner view).
                    if (part.removed) return null;

                    if (part.added) {
                        return (
                             <span 
                                key={index} 
                                onClick={() => handleMerge(index, 'reject')}
                                title="Click to reject (remove) this addition"
                                className="bg-emerald-100 text-emerald-700 cursor-pointer hover:bg-emerald-200 hover:text-emerald-900 transition-colors py-0.5 rounded px-1 border-b-2 border-emerald-200"
                            >
                                {part.value}
                            </span>
                        );
                    }
                    return <span key={index}>{part.value}</span>;
                })}
            </div>
        </div>
        
        {/* Floating Scroll Sync Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800/80 text-white backdrop-blur px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 shadow-lg pointer-events-none z-20 opacity-0 md:opacity-100">
            <Lock size={12} /> Sync Scroll Active
        </div>
    </div>
  );
};
