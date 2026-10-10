'use client';

import React, { useState } from 'react';
import { ToolItem } from '@/types';
import { exportToolsToJSON, exportToolsToHTML, exportToolsToCSV } from '@/utils/toolsExporter';
import { 
  X, 
  Download, 
  Copy, 
  Check, 
  Globe, 
  FileSpreadsheet, 
  FileJson, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ToolsExportModalProps {
  datasetTitle: string;
  schemaVersion: number;
  tools: ToolItem[];
  onClose: () => void;
}

export default function ToolsExportModal({
  datasetTitle,
  schemaVersion,
  tools,
  onClose,
}: ToolsExportModalProps) {
  const [copiedJSON, setCopiedJSON] = useState(false);

  const handleDownloadJSON = () => {
    const jsonStr = exportToolsToJSON(tools, schemaVersion);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${datasetTitle.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'tools'}_schema_v${schemaVersion}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerCelebration();
  };

  const handleCopyJSON = () => {
    const jsonStr = exportToolsToJSON(tools, schemaVersion);
    navigator.clipboard.writeText(jsonStr).then(() => {
      setCopiedJSON(true);
      triggerCelebration();
      setTimeout(() => setCopiedJSON(false), 2000);
    });
  };

  const handleDownloadHTML = () => {
    const htmlStr = exportToolsToHTML(datasetTitle, tools, schemaVersion);
    const blob = new Blob([htmlStr], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${datasetTitle.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'tools'}_directory.html`;
    a.click();
    URL.revokeObjectURL(url);
    triggerCelebration();
  };

  const handleDownloadCSV = () => {
    const csvStr = exportToolsToCSV(tools);
    const blob = new Blob([csvStr], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${datasetTitle.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'tools'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    triggerCelebration();
  };

  const triggerCelebration = () => {
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.7 }
    });
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-150 select-none">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-zinc-100">Export Tools Dataset</h3>
              <p className="text-xs text-zinc-400">Choose your preferred format for distribution</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Export Options */}
        <div className="space-y-3">
          
          {/* JSON Export */}
          <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-2xl p-4 flex items-center justify-between group hover:border-zinc-700 transition-all">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <FileJson className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-zinc-200">Tools JSON Schema</h4>
                <p className="text-[11px] text-zinc-500">Standardized {tools.length}-tool JSON dataset (v{schemaVersion})</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopyJSON}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-all flex items-center space-x-1"
                title="Copy to clipboard"
              >
                {copiedJSON ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedJSON ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleDownloadJSON}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Standalone HTML Website */}
          <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-2xl p-4 flex items-center justify-between group hover:border-zinc-700 transition-all">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-zinc-200">Standalone HTML Website</h4>
                <p className="text-[11px] text-zinc-500">Single-file static website with live search & filters</p>
              </div>
            </div>

            <button
              onClick={handleDownloadHTML}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-md shadow-violet-600/20 transition-all flex items-center space-x-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>HTML File</span>
            </button>
          </div>

          {/* CSV Spreadsheet Export */}
          <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-2xl p-4 flex items-center justify-between group hover:border-zinc-700 transition-all">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-zinc-200">CSV Spreadsheet</h4>
                <p className="text-[11px] text-zinc-500">Compatible with Excel, Google Sheets, or Airtable</p>
              </div>
            </div>

            <button
              onClick={handleDownloadCSV}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all flex items-center space-x-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV File</span>
            </button>
          </div>

        </div>

        <div className="pt-2 text-center">
          <p className="text-[11px] text-zinc-500">
            Exported data adheres to JSONDB Builder Schema Specification v{schemaVersion}
          </p>
        </div>

      </div>
    </div>
  );
}
