'use client';

import React, { useState } from 'react';
import { ToolItem } from '@/types';
import { exportToolsToJSON, validateToolsJSON } from '@/utils/toolsExporter';
import { 
  X, 
  Copy, 
  Check, 
  Download, 
  Upload, 
  Code2, 
  CheckCircle2, 
  AlertTriangle,
  FileJson
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ToolsJSONModalProps {
  tools: ToolItem[];
  schemaVersion: number;
  onImportTools: (newTools: ToolItem[], version: number) => void;
  onClose: () => void;
}

export default function ToolsJSONModal({
  tools,
  schemaVersion,
  onImportTools,
  onClose,
}: ToolsJSONModalProps) {
  const [activeTab, setActiveTab] = useState<'view' | 'import'>('view');
  const [copied, setCopied] = useState(false);
  const [pastedJSON, setPastedJSON] = useState('');
  const [importErrors, setImportErrors] = useState<string[]>([]);

  const jsonString = exportToolsToJSON(tools, schemaVersion);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString).then(() => {
      setCopied(true);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
      });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tools-dataset-v${schemaVersion}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExecuteImport = () => {
    setImportErrors([]);
    const validation = validateToolsJSON(pastedJSON);
    if (!validation.valid || !validation.data) {
      setImportErrors(validation.errors);
      return;
    }

    onImportTools(validation.data.tools, validation.data.schema_version);
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/90 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <FileJson className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm text-zinc-100">JSON Schema Inspector</h3>
                <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.2 rounded border border-indigo-500/30">
                  schema_version: {schemaVersion}
                </span>
              </div>
              <span className="text-[11px] text-zinc-500">
                {tools.length} tool records in current dataset
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 bg-zinc-950 border border-zinc-800 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setActiveTab('view')}
                className={`px-3 py-1 rounded-md font-semibold transition-all ${
                  activeTab === 'view' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Inspect / Export
              </button>
              <button
                onClick={() => setActiveTab('import')}
                className={`px-3 py-1 rounded-md font-semibold transition-all ${
                  activeTab === 'import' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Import / Paste
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-all ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Tabs */}
        {activeTab === 'view' ? (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Action Bar */}
            <div className="p-3 bg-zinc-950/40 border-b border-zinc-800/60 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2 text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px]">Valid JSON schema conforming to tool catalog standard</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-all text-xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all text-xs shadow-md shadow-indigo-600/20"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .json</span>
                </button>
              </div>
            </div>

            {/* Code Body */}
            <div className="flex-1 overflow-auto p-4 bg-zinc-950 font-mono text-xs text-zinc-300 leading-relaxed scrollbar-thin">
              <pre className="selection:bg-indigo-500/30 selection:text-indigo-200">
                <code>{jsonString}</code>
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex-1 p-5 space-y-4 overflow-y-auto scrollbar-thin">
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-zinc-200">Import or Paste JSON Dataset</h4>
              <p className="text-xs text-zinc-400">
                Paste any valid JSON adhering to the <code className="text-indigo-300 bg-zinc-950 px-1 py-0.5 rounded border border-zinc-800 font-mono">&#123; schema_version, tools: [...] &#125;</code> structure.
              </p>
            </div>

            {importErrors.length > 0 && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-1 text-xs text-rose-300">
                <div className="flex items-center space-x-1.5 font-bold text-rose-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Import Validation Errors</span>
                </div>
                <ul className="list-disc pl-5 space-y-0.5 font-mono text-[11px]">
                  {importErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <textarea
              rows={14}
              value={pastedJSON}
              onChange={(e) => setPastedJSON(e.target.value)}
              placeholder={`{\n  "schema_version": 1,\n  "tools": [\n    {\n      "id": "my-tool",\n      "name": "My Tool",\n      "topic": "Development",\n      "ranking": 8,\n      "fields": {\n        "pricing": "free",\n        "offline": false\n      }\n    }\n  ]\n}`}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 font-mono text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 scrollbar-thin"
            />

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setActiveTab('view')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteImport}
                disabled={!pastedJSON.trim()}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white shadow-lg shadow-indigo-600/20 transition-all flex items-center space-x-1.5"
              >
                <Upload className="w-4 h-4" />
                <span>Validate & Import Dataset</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
