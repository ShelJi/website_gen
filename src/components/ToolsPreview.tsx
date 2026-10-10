'use client';

import React, { useState, useMemo } from 'react';
import { ToolItem } from '@/types';
import { 
  Laptop, 
  Smartphone, 
  Tablet as TabletIcon, 
  Moon, 
  Sun, 
  X, 
  Search, 
  ExternalLink, 
  Check, 
  Database,
  Star,
  Layers,
  Sparkles
} from 'lucide-react';
import { TOPIC_COLOR_MAP } from './ToolsSidebar';

interface ToolsPreviewProps {
  datasetTitle: string;
  schemaVersion: number;
  tools: ToolItem[];
  onClose: () => void;
}

export default function ToolsPreview({
  datasetTitle,
  schemaVersion,
  tools,
  onClose,
}: ToolsPreviewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [selectedPricing, setSelectedPricing] = useState('all');
  const [offlineOnly, setOfflineOnly] = useState(false);

  // Viewport container sizing
  const viewportWidth = {
    desktop: 'w-full h-full',
    tablet: 'max-w-[768px] w-full h-[90%] border-x border-t border-zinc-800/80 rounded-t-2xl shadow-2xl shadow-black/50',
    mobile: 'max-w-[375px] w-full h-[85%] border-x border-t border-zinc-800/80 rounded-t-2xl shadow-2xl shadow-black/50'
  }[viewport];

  const topicsList = useMemo(() => {
    return Array.from(new Set(tools.map(t => t.topic || 'General'))).filter(Boolean);
  }, [tools]);

  const filteredTools = useMemo(() => {
    return tools.filter(tool => {
      if (selectedTopic !== 'all' && (tool.topic || 'General') !== selectedTopic) return false;
      if (selectedPricing !== 'all' && (tool.fields?.pricing || '').toLowerCase() !== selectedPricing) return false;
      if (offlineOnly && !tool.fields?.offline) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = (tool.name || '').toLowerCase().includes(q);
        const matchDesc = (tool.description || '').toLowerCase().includes(q);
        const matchTags = (tool.tags || []).some(t => t.toLowerCase().includes(q));
        const matchInputs = (tool.fields?.input_types || []).some(i => i.toLowerCase().includes(q));
        const matchFeats = (tool.fields?.features || []).some(f => f.toLowerCase().includes(q));
        return matchName || matchDesc || matchTags || matchInputs || matchFeats;
      }
      return true;
    });
  }, [tools, selectedTopic, selectedPricing, offlineOnly, searchQuery]);

  return (
    <div className="fixed inset-0 bg-zinc-950/95 z-50 flex flex-col select-none backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Top Navbar */}
      <div className="p-3.5 border-b border-zinc-800/80 bg-zinc-950 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <h2 className="text-sm font-bold text-white">Live Catalog Simulator</h2>
          </div>
          <span className="text-xs text-zinc-500 hidden sm:inline">•</span>
          <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
            {tools.length} Tools in Dataset (v{schemaVersion})
          </span>
        </div>

        {/* Viewport & Theme controls */}
        <div className="flex items-center space-x-2">
          {/* Viewport Selectors */}
          <div className="flex items-center space-x-1 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewport === 'desktop' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title="Desktop View"
            >
              <Laptop className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewport === 'tablet' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title="Tablet View"
            >
              <TabletIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewport === 'mobile' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
              }`}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setPreviewTheme(previewTheme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            title="Toggle Light/Dark Theme"
          >
            {previewTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          {/* Close button */}
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors ml-2"
            title="Close Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Simulator Stage */}
      <div className="flex-1 bg-zinc-900/40 p-4 md:p-6 flex items-center justify-center overflow-hidden">
        <div className={`transition-all duration-300 flex flex-col overflow-hidden ${viewportWidth} ${previewTheme === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-white text-zinc-900'}`}>
          
          {/* Simulated App Header */}
          <div className={`p-4 border-b flex items-center justify-between shrink-0 ${previewTheme === 'dark' ? 'border-zinc-800/80 bg-zinc-950/80' : 'border-zinc-200 bg-white/80'}`}>
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center font-bold text-white text-xs shadow-md">
                TF
              </div>
              <div>
                <h3 className="font-extrabold text-sm tracking-tight leading-none">
                  {datasetTitle || 'Tools Directory'}
                </h3>
                <span className={`text-[10px] font-mono ${previewTheme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  {filteredTools.length} tools displayed
                </span>
              </div>
            </div>
          </div>

          {/* Simulated Catalog Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 scrollbar-thin">
            
            {/* Search & Filter Bar */}
            <div className={`p-3.5 rounded-2xl border space-y-3 ${previewTheme === 'dark' ? 'bg-zinc-900/60 border-zinc-800/80' : 'bg-zinc-50 border-zinc-200'}`}>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${previewTheme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tools, tags, features, formats..."
                    className={`w-full py-1.5 pl-8 pr-3 rounded-xl text-xs border focus:outline-none transition-all ${
                      previewTheme === 'dark'
                        ? 'bg-zinc-950 border-zinc-800 text-zinc-200 placeholder-zinc-500 focus:border-indigo-500'
                        : 'bg-white border-zinc-300 text-zinc-800 placeholder-zinc-400 focus:border-indigo-600'
                    }`}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedPricing}
                    onChange={(e) => setSelectedPricing(e.target.value)}
                    className={`py-1.5 px-2.5 rounded-xl text-xs border focus:outline-none ${
                      previewTheme === 'dark'
                        ? 'bg-zinc-950 border-zinc-800 text-zinc-300'
                        : 'bg-white border-zinc-300 text-zinc-700'
                    }`}
                  >
                    <option value="all">All Pricing</option>
                    <option value="free">Free</option>
                    <option value="freemium">Freemium</option>
                    <option value="paid">Paid</option>
                  </select>

                  <label className="flex items-center space-x-1.5 text-xs cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={offlineOnly}
                      onChange={(e) => setOfflineOnly(e.target.checked)}
                      className="rounded accent-indigo-600"
                    />
                    <span className={previewTheme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}>
                      Offline
                    </span>
                  </label>
                </div>
              </div>

              {/* Topics Pills */}
              <div className="flex items-center gap-1 flex-wrap pt-1">
                <button
                  onClick={() => setSelectedTopic('all')}
                  className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedTopic === 'all'
                      ? 'bg-indigo-600 text-white'
                      : previewTheme === 'dark' ? 'bg-zinc-800/80 text-zinc-400 hover:text-white' : 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300'
                  }`}
                >
                  All
                </button>
                {topicsList.map(t => (
                  <button
                    key={t}
                    onClick={() => setSelectedTopic(t)}
                    className={`px-2.5 py-0.5 rounded-lg text-xs font-medium transition-all ${
                      selectedTopic === t
                        ? 'bg-indigo-600 text-white font-semibold'
                        : previewTheme === 'dark' ? 'bg-zinc-800/80 text-zinc-400 hover:text-white' : 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Tools Cards Grid */}
            {filteredTools.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xs text-zinc-500">No tools found matching your search filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTools.map((tool) => {
                  const pricingColor = {
                    free: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                    freemium: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
                    paid: 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  }[(tool.fields?.pricing || '').toLowerCase()] || 'bg-zinc-800 text-zinc-300 border-zinc-700';

                  return (
                    <div
                      key={tool.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                        previewTheme === 'dark'
                          ? 'bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700'
                          : 'bg-zinc-50 border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {tool.topic || 'General'}
                          </span>

                          <div className="flex items-center space-x-1.5">
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border uppercase ${pricingColor}`}>
                              {tool.fields?.pricing || 'free'}
                            </span>
                            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/20">
                              ★{tool.ranking}/10
                            </span>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-bold text-sm flex items-center justify-between">
                            <span>{tool.name}</span>
                            {tool.link && (
                              <a
                                href={tool.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-zinc-400 hover:text-indigo-400 p-0.5"
                                title="Open tool"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </h4>
                          <p className={`text-xs mt-1 leading-relaxed ${previewTheme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                            {tool.description}
                          </p>
                        </div>

                        {/* Input types & features */}
                        <div className="space-y-1 text-[11px]">
                          {tool.fields?.input_types?.length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap">
                              <span className="text-zinc-500 font-medium">Inputs:</span>
                              {tool.fields.input_types.map(i => (
                                <span key={i} className={`px-1.5 py-0.2 rounded font-mono text-[10px] border ${previewTheme === 'dark' ? 'bg-zinc-950 text-zinc-300 border-zinc-800' : 'bg-white text-zinc-700 border-zinc-300'}`}>
                                  {i}
                                </span>
                              ))}
                            </div>
                          )}

                          {tool.fields?.features?.length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap">
                              <span className="text-zinc-500 font-medium">Features:</span>
                              {tool.fields.features.map(f => (
                                <span key={f} className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                  {f}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Tags */}
                        {tool.tags?.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap pt-1.5 border-t border-zinc-800/40">
                            {tool.tags.map(tag => (
                              <span key={tag} className={`text-[10px] px-1.5 py-0.2 rounded border ${previewTheme === 'dark' ? 'bg-zinc-950 text-zinc-500 border-zinc-800' : 'bg-white text-zinc-500 border-zinc-200'}`}>
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Card Footer */}
                      <div className={`mt-3 pt-2.5 border-t flex items-center justify-between text-[10px] ${previewTheme === 'dark' ? 'border-zinc-800/60 text-zinc-500' : 'border-zinc-200 text-zinc-400'}`}>
                        <span className={tool.fields?.offline ? 'text-emerald-400 font-semibold' : ''}>
                          {tool.fields?.offline ? '✓ Offline Capable' : 'Cloud / Online'}
                        </span>
                        <span className="font-mono">
                          {(tool.fields?.platforms || []).join(', ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
