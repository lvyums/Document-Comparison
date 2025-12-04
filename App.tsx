import React, { useState } from 'react';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { ComparisonView } from './components/ComparisonView';
import { Toolbar } from './components/Toolbar';
import { DocumentState } from './types';

function App() {
  const [leftDoc, setLeftDoc] = useState<DocumentState | null>(null);
  const [rightDoc, setRightDoc] = useState<DocumentState | null>(null);
  
  // We maintain a separate 'modifiedText' state because the user can modify the "Right" side by merging changes
  // Initially it mirrors the Right Doc content (or empty).
  const [modifiedText, setModifiedText] = useState<string>("");

  const handleLeftUpload = (doc: DocumentState) => {
    setLeftDoc(doc);
  };

  const handleRightUpload = (doc: DocumentState) => {
    setRightDoc(doc);
    setModifiedText(doc.content);
  };

  const handleClear = () => {
    setLeftDoc(null);
    setRightDoc(null);
    setModifiedText("");
  };

  const hasBothDocs = !!leftDoc && !!rightDoc;

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 md:p-8 font-sans">
      <div className="w-full max-w-7xl h-full flex flex-col gap-4">
        
        <Header />
        
        <Toolbar 
            originalText={leftDoc?.content || ""}
            modifiedText={modifiedText}
            hasDocs={hasBothDocs}
            onClear={handleClear}
        />

        <div className="flex-1 bg-white/40 backdrop-blur-xl rounded-3xl border border-white/50 shadow-xl overflow-hidden flex flex-col p-1.5 md:p-3 relative">
          
          {/* Main Content Area */}
          {!hasBothDocs ? (
             <div className="flex-1 flex flex-col md:flex-row gap-4 p-4">
                <div className="flex-1 h-full">
                    <DropZone 
                        side="left" 
                        label="Original Document" 
                        document={leftDoc} 
                        onUpload={handleLeftUpload} 
                        onClear={() => setLeftDoc(null)}
                    />
                </div>
                <div className="flex items-center justify-center text-slate-300 md:rotate-0 rotate-90">
                    <div className="w-px h-16 md:w-16 md:h-px bg-slate-300/50"></div>
                </div>
                <div className="flex-1 h-full">
                    <DropZone 
                        side="right" 
                        label="Modified Document" 
                        document={rightDoc} 
                        onUpload={handleRightUpload}
                        onClear={() => { setRightDoc(null); setModifiedText(""); }}
                    />
                </div>
             </div>
          ) : (
            <ComparisonView 
                originalText={leftDoc.content}
                modifiedText={modifiedText}
                onUpdateModified={setModifiedText}
            />
          )}

        </div>
        
        {/* Footer info */}
        <div className="text-center py-2 text-xs text-slate-400">
           {hasBothDocs ? (
               <span className="animate-pulse">Tip: Click highlighted text to merge or reject changes.</span>
           ) : (
               <span>Secure browser-side processing. Your files are not uploaded to any server.</span>
           )}
        </div>
      </div>
    </div>
  );
}

export default App;
