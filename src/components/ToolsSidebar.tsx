'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { ToolItem, ToolsDatasetMetadata } from '@/types';
import { 
  Plus, 
  Trash2, 
  Copy, 
  Upload, 
  Search, 
  X, 
  Database, 
  Layers, 
  Tag, 
  Sparkles, 
  BookOpen, 
  SlidersHorizontal,
  ExternalLink,
  ChevronRight,
  Filter
} from 'lucide-react';

interface ToolsSidebarProps {
  tools: ToolItem[];
  activeToolId: string | null;
  onSelectTool: (id: string) => void;
  onCreateTool: () => void;
  onDeleteTool: (id: string) => void;
  onDuplicateTool: (id: string) => void;
  onImportJSON: (jsonString: string) => void;
  datasetTitle: string;
  schemaVersion: number;
}

export const TOPIC_COLOR_MAP: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  Development: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/25', dot: 'bg-indigo-500' },
  Design: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/25', dot: 'bg-rose-500' },
  Productivity: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25', dot: 'bg-emerald-500' },
  AI: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/25', dot: 'bg-violet-500' },
  DevOps: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25', dot: 'bg-amber-500' },
  Security: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/25', dot: 'bg-red-500' },
  Utilities: { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/25', dot: 'bg-sky-500' },
  General: { bg: 'bg-zinc-500/10', text: 'text-zinc-400', border: 'border-zinc-500/25', dot: 'bg-zinc-500' }
};

export default function ToolsSidebar({
  tools,
  activeToolId,
  onSelectTool,
  onCreateTool,
  onDeleteTool,
  onDuplicateTool,
  onImportJSON,
  datasetTitle,
  schemaVersion,
}: ToolsSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [selectedPricing, setSelectedPricing] = useState<string | null>(null);
  const [offlineOnly, setOfflineOnly] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compute unique topics with counts
  const topicsList = Array.from(new Set(tools.map(t => t.topic || 'General'))).filter(Boolean);

  const filteredTools = tools.filter(tool => {
    if (selectedTopic && (tool.topic || 'General') !== selectedTopic) return false;
    if (selectedPricing && (tool.fields?.pricing || '').toLowerCase() !== selectedPricing.toLowerCase()) return false;
    if (offlineOnly && !tool.fields?.offline) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (tool.name || '').toLowerCase().includes(q);
      const matchId = (tool.id || '').toLowerCase().includes(q);
      const matchDesc = (tool.description || '').toLowerCase().includes(q);
      const matchTags = (tool.tags || []).some(t => t.toLowerCase().includes(q));
      return matchName || matchId || matchDesc || matchTags;
    }
    return true;
  });

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        onImportJSON(text);
      } catch (err) {
        alert('Failed to read file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <aside className="w-full md:w-80 bg-zinc-950/70 border-b md:border-b-0 md:border-r border-zinc-800/80 flex flex-col h-screen select-none shrink-0 backdrop-blur-md">
      {/* Brand Header */}
      <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-600 flex items-center justify-center font-extrabold text-white text-base shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
            <Database className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-extrabold text-base text-white tracking-tight leading-none">JSONDB Builder</h1>
              <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono font-bold px-1.5 py-0.2 rounded">
                v{schemaVersion}
              </span>
            </div>
            <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
              Tools Schema Dataset
            </span>
          </div>
        </div>

        <button 
          onClick={handleImportClick}
          className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all duration-150 relative group"
          title="Import JSON dataset"
        >
          <Upload className="w-4 h-4" />
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            className="hidden" 
          />
          <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-all duration-100 bg-zinc-900 text-zinc-300 text-[10px] px-2 py-1 rounded border border-zinc-800 whitespace-nowrap">
            Import JSON
          </span>
        </button>
      </div>

      {/* Cross-navigation switcher */}
      <div className="px-4 py-2.5 bg-zinc-900/40 border-b border-zinc-800/60 flex items-center justify-between text-xs">
        <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Mode Switcher:</span>
        <div className="flex items-center space-x-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
          <Link
            href="/"
            className="flex items-center space-x-1 px-2.5 py-1 rounded text-[11px] font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-all"
            title="Switch to TutorialForge Builder"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Tutorials</span>
          </Link>
          <div className="flex items-center space-x-1 px-2.5 py-1 rounded text-[11px] font-bold bg-indigo-600 text-white shadow-sm">
            <Database className="w-3.5 h-3.5" />
            <span>Tools JSON</span>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3 border-b border-zinc-800/50 space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools, tags, IDs..."
            className="w-full bg-zinc-900/60 border border-zinc-800 rounded-lg py-2 pl-9 pr-8 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-zinc-500 hover:text-zinc-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick Filter chips */}
        <div className="flex items-center justify-between pt-1 text-[11px]">
          <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none py-0.5">
            <button
              onClick={() => setSelectedPricing(selectedPricing === 'free' ? null : 'free')}
              className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors ${
                selectedPricing === 'free'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold'
                  : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              Free
            </button>
            <button
              onClick={() => setSelectedPricing(selectedPricing === 'freemium' ? null : 'freemium')}
              className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors ${
                selectedPricing === 'freemium'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                  : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              Freemium
            </button>
            <button
              onClick={() => setOfflineOnly(!offlineOnly)}
              className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors ${
                offlineOnly
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 font-bold'
                  : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              Offline
            </button>
          </div>

          {(selectedTopic || selectedPricing || offlineOnly || searchQuery) && (
            <button
              onClick={() => {
                setSelectedTopic(null);
                setSelectedPricing(null);
                setOfflineOnly(false);
                setSearchQuery('');
              }}
              className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium ml-1 shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Topics / Categories List */}
      <div className="px-3 py-2 border-b border-zinc-800/50 max-h-36 overflow-y-auto scrollbar-thin">
        <div className="flex items-center justify-between mb-1.5 px-1">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center">
            <Layers className="w-3 h-3 mr-1" /> Topics
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {topicsList.length}
          </span>
        </div>

        <div className="space-y-0.5">
          <button
            onClick={() => setSelectedTopic(null)}
            className={`w-full flex items-center justify-between px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
              selectedTopic === null
                ? 'bg-zinc-800/80 text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
            }`}
          >
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-zinc-400 mr-2"></span>
              All Topics
            </span>
            <span className="text-[10px] text-zinc-500 font-mono">{tools.length}</span>
          </button>

          {topicsList.map((topic) => {
            const count = tools.filter(t => t.topic === topic).length;
            const theme = TOPIC_COLOR_MAP[topic] || TOPIC_COLOR_MAP.General;
            const isActive = selectedTopic === topic;

            return (
              <button
                key={topic}
                onClick={() => setSelectedTopic(isActive ? null : topic)}
                className={`w-full flex items-center justify-between px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-zinc-800/80 text-white font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
                }`}
              >
                <span className="flex items-center truncate">
                  <span className={`w-2 h-2 rounded-full mr-2 ${theme.dot}`}></span>
                  <span className="truncate">{topic}</span>
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tools Catalog Listing Header */}
      <div className="p-3 border-b border-zinc-800/50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Tools</span>
          <span className="text-[10px] font-bold bg-zinc-800/80 text-zinc-300 px-1.5 py-0.2 rounded font-mono">
            {filteredTools.length} / {tools.length}
          </span>
        </div>

        <button
          onClick={onCreateTool}
          className="flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all duration-150"
          title="Add a new tool record"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Tool</span>
        </button>
      </div>

      {/* Tools List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin">
        {filteredTools.length === 0 ? (
          <div className="text-center py-12 px-4">
            <p className="text-xs text-zinc-500">No tools match your active filter.</p>
            <button
              onClick={() => {
                setSelectedTopic(null);
                setSelectedPricing(null);
                setOfflineOnly(false);
                setSearchQuery('');
              }}
              className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 font-medium underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          filteredTools.map((tool) => {
            const isSelected = activeToolId === tool.id;
            const topicTheme = TOPIC_COLOR_MAP[tool.topic] || TOPIC_COLOR_MAP.General;
            const pricing = tool.fields?.pricing || 'free';

            return (
              <div
                key={tool.id}
                onClick={() => onSelectTool(tool.id)}
                className={`group relative rounded-xl p-2.5 cursor-pointer border transition-all duration-150 ${
                  isSelected
                    ? 'bg-zinc-900 border-indigo-500/60 shadow-lg shadow-indigo-500/5 ring-1 ring-indigo-500/20'
                    : 'bg-zinc-900/30 hover:bg-zinc-900/70 border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-bold text-xs text-zinc-100 truncate group-hover:text-indigo-300 transition-colors">
                        {tool.name || 'Untitled Tool'}
                      </span>
                    </div>

                    <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                      {tool.description || 'No description provided'}
                    </p>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1 rounded border border-amber-500/20">
                      ★{tool.ranking}
                    </span>
                  </div>
                </div>

                {/* Sub row with topic and pricing */}
                <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-zinc-800/50 text-[10px]">
                  <div className="flex items-center space-x-1.5">
                    <span className={`px-1.5 py-0.2 rounded font-semibold ${topicTheme.bg} ${topicTheme.text}`}>
                      {tool.topic || 'General'}
                    </span>
                    <span className="text-zinc-500 font-mono uppercase">
                      {pricing}
                    </span>
                  </div>

                  {/* Actions hover */}
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateTool(tool.id);
                      }}
                      className="p-1 hover:text-indigo-300 text-zinc-500 transition-colors"
                      title="Duplicate tool"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete "${tool.name}"?`)) {
                          onDeleteTool(tool.id);
                        }
                      }}
                      className="p-1 hover:text-rose-400 text-zinc-500 transition-colors"
                      title="Delete tool"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-zinc-800/80 bg-zinc-950 text-[11px] text-zinc-500 flex items-center justify-between">
        <span>Offline-first LocalDB</span>
        <span className="font-mono text-zinc-400">{tools.length} Items</span>
      </div>
    </aside>
  );
}
