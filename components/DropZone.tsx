import React, { useRef, useState } from 'react';
import { Upload, FileText, FileType as FileTypeIcon, X } from 'lucide-react';
import { parseFile } from '../services/fileService';
import { DocumentState, FileType } from '../types';

interface DropZoneProps {
  side: 'left' | 'right';
  document: DocumentState | null;
  onUpload: (doc: DocumentState) => void;
  onClear: () => void;
  label: string;
}

export const DropZone: React.FC<DropZoneProps> = ({ side, document, onUpload, onClear, label }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setLoading(true);
    try {
      const content = await parseFile(file);
      const ext = file.name.split('.').pop()?.toLowerCase();
      let type = FileType.TEXT;
      if (ext === 'pdf') type = FileType.PDF;
      if (ext === 'docx' || ext === 'doc') type = FileType.DOCX;

      onUpload({
        name: file.name,
        content: content,
        type: type
      });
    } catch (error) {
      alert("Error parsing file: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  if (document) {
    return (
      <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative group">
        <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-2 text-slate-700 font-medium truncate">
            <FileText size={16} className="text-primary" />
            <span className="truncate max-w-[200px] text-sm">{document.name}</span>
          </div>
          <button 
            onClick={onClear}
            className="p-1 hover:bg-rose-100 text-slate-400 hover:text-rose-500 rounded-md transition-colors"
          >
            <X size={16} />
          </button>
        </div>
        {/* Placeholder for content when collapsed/hidden, though usually this component is replaced by the diff viewer */}
        <div className="flex-1 p-4 bg-slate-50/50 flex items-center justify-center text-slate-400 text-sm">
            Ready to compare
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`
        h-full min-h-[160px] flex flex-col items-center justify-center 
        rounded-2xl border-2 border-dashed transition-all cursor-pointer
        ${isDragging 
          ? 'border-primary bg-indigo-50/50 scale-[0.99]' 
          : 'border-slate-200 hover:border-primary/50 hover:bg-slate-50'}
      `}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        className="hidden" 
        accept=".txt,.md,.doc,.docx,.pdf"
      />
      
      {loading ? (
        <div className="animate-pulse flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
            <p className="text-sm text-slate-500">Parsing...</p>
        </div>
      ) : (
        <div className="text-center p-6 space-y-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto transition-colors ${isDragging ? 'bg-indigo-100 text-primary' : 'bg-slate-100 text-slate-400 group-hover:text-slate-600'}`}>
                <Upload size={24} />
            </div>
            <div>
                <p className="font-semibold text-slate-700">{label}</p>
                <p className="text-xs text-slate-400 mt-1">Drag PDF, DOCX, or Text here</p>
            </div>
        </div>
      )}
    </div>
  );
};
