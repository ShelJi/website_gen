'use client';

import React, { useState } from 'react';
import { ToolItem, ToolFields } from '@/types';
import { 
  Save, 
  Eye, 
  Download, 
  ExternalLink, 
  Plus, 
  Trash2, 
  Copy, 
  Sparkles, 
  Code2, 
  Sliders, 
  CheckCircle2, 
  AlertCircle, 
  Link as LinkIcon, 
  Tag as TagIcon, 
  Folder, 
  Layers, 
  Star, 
  FileText, 
  Laptop, 
  Globe, 
  Check, 
  RotateCcw,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { TOPIC_COLOR_MAP } from './ToolsSidebar';
import confetti from 'canvas-confetti';

interface ToolsBuilderProps {
  tools: ToolItem[];
  selectedTool: ToolItem | null;
  onUpdateTool: (updatedTool: ToolItem) => void;
  onUpdateAllTools: (tools: ToolItem[]) => void;
  onSelectTool: (id: string) => void;
  onCreateTool: () => void;
  onDeleteTool: (id: string) => void;
  onTogglePreview: () => void;
  onToggleJSONModal: () => void;
  onToggleExportModal: () => void;
  datasetTitle: string;
  schemaVersion: number;
}

const COMMON_TAG_SUGGESTIONS = [
  'json', 'formatter', 'developer', 'regex', 'testing', 'design', 
  'image', 'editor', 'api', 'database', 'security', 'productivity', 
  'markdown', 'color', 'converter', 'ai', 'css', 'audio'
];

const COMMON_INPUT_TYPES = [
  'JSON', 'Text', 'Pattern', 'PSD', 'PNG', 'JPG', 'SVG', 'CSV', 
  'YAML', 'XML', 'Markdown', 'Audio', 'Video', 'PDF'
];

const COMMON_FEATURES = [
  'Format', 'Validate', 'Minify', 'Match testing', 'Explanation', 
  'Code generation', 'Layers', 'Image editing', 'Export', 'Syntax highlight', 
  'Diff viewer', 'Inspect', 'Beautify'
];

const PLATFORM_OPTIONS = ['web', 'desktop', 'mobile', 'cli', 'extension', 'macos', 'windows', 'linux'];

const TOPIC_OPTIONS = ['Development', 'Design', 'Productivity', 'AI', 'DevOps', 'Security', 'Utilities', 'General'];

export default function ToolsBuilder({
  tools,
  selectedTool,
  onUpdateTool,
  onUpdateAllTools,
  onSelectTool,
  onCreateTool,
  onDeleteTool,
  onTogglePreview,
  onToggleJSONModal,
  onToggleExportModal,
  datasetTitle,
  schemaVersion,
}: ToolsBuilderProps) {
  const [tagInput, setTagInput] = useState('');
  const [inputTypeInput, setInputTypeInput] = useState('');
  const [featureInput, setFeatureInput] = useState('');
  const [platformInput, setPlatformInput] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  if (!selectedTool) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-950">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-indigo-400 mb-4 shadow-xl shadow-indigo-500/5">
          <Code2 className="w-8 h-8" />
        </div>
        <h2 className="font-extrabold text-zinc-200 text-lg">No Tool Selected</h2>
        <p className="text-zinc-500 text-xs max-w-sm mt-1 leading-relaxed">
          Select a tool from the sidebar to inspect and edit its fields, or create a new tool record to extend your dataset.
        </p>
        <button
          onClick={onCreateTool}
          className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Tool</span>
        </button>
      </main>
    );
  }

  // Update top-level tool field
  const handleFieldChange = <K extends keyof ToolItem>(key: K, value: ToolItem[K]) => {
    onUpdateTool({
      ...selectedTool,
      [key]: value
    });
  };

  // Update nested `fields` object
  const handleNestedFieldChange = <K extends keyof ToolFields>(key: K, value: ToolFields[K]) => {
    onUpdateTool({
      ...selectedTool,
      fields: {
        ...selectedTool.fields,
        [key]: value
      }
    });
  };

  // Tag list helper
  const addTag = (tag: string) => {
    const clean = tag.trim().toLowerCase();
    if (!clean || selectedTool.tags.includes(clean)) return;
    handleFieldChange('tags', [...selectedTool.tags, clean]);
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    handleFieldChange('tags', selectedTool.tags.filter(t => t !== tagToRemove));
  };

  // Input types list helper
  const addInputType = (type: string) => {
    const clean = type.trim();
    if (!clean || selectedTool.fields.input_types.includes(clean)) return;
    handleNestedFieldChange('input_types', [...selectedTool.fields.input_types, clean]);
    setInputTypeInput('');
  };

  const removeInputType = (typeToRemove: string) => {
    handleNestedFieldChange('input_types', selectedTool.fields.input_types.filter(t => t !== typeToRemove));
  };

  // Features list helper
  const addFeature = (feat: string) => {
    const clean = feat.trim();
    if (!clean || selectedTool.fields.features.includes(clean)) return;
    handleNestedFieldChange('features', [...selectedTool.fields.features, clean]);
    setFeatureInput('');
  };

  const removeFeature = (featToRemove: string) => {
    handleNestedFieldChange('features', selectedTool.fields.features.filter(f => f !== featToRemove));
  };

  // Platform list helper
  const togglePlatform = (plat: string) => {
    const current = selectedTool.fields.platforms || [];
    if (current.includes(plat)) {
      handleNestedFieldChange('platforms', current.filter(p => p !== plat));
    } else {
      handleNestedFieldChange('platforms', [...current, plat]);
    }
  };

  // Generate slug ID from tool name
  const generateSlugFromName = () => {
    if (!selectedTool.name) return;
    const slug = selectedTool.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    handleFieldChange('id', slug || `tool-${Date.now()}`);
  };

  // Validation checks
  const isDuplicateId = tools.some(t => t.id === selectedTool.id && t !== selectedTool);
  const isValidUrl = selectedTool.link ? /^https?:\/\/.+/i.test(selectedTool.link) : true;

  return (
    <main className="flex-1 flex flex-col h-screen overflow-hidden bg-zinc-950 font-sans text-zinc-100">
      {/* Top Application Bar */}
      <header className="h-14 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md px-6 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-sm text-zinc-200">Tools Schema Editor</span>
            <span className="text-[11px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded">
              schema_version: {schemaVersion}
            </span>
          </div>

          <div className="hidden sm:flex items-center space-x-1.5 text-xs text-zinc-500 pl-3 border-l border-zinc-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px]">Auto-saved locally</span>
          </div>
        </div>

        {/* Global Toolbar Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onToggleJSONModal}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all shadow-sm"
            title="Inspect formatted JSON schema"
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>JSON View</span>
          </button>

          <button
            onClick={onTogglePreview}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all shadow-sm"
            title="Preview interactive directory website"
          >
            <Eye className="w-3.5 h-3.5 text-violet-400" />
            <span>Live Preview</span>
          </button>

          <button
            onClick={onToggleExportModal}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all"
            title="Export JSON or standalone website"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Dataset</span>
          </button>
        </div>
      </header>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 scrollbar-thin">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Validation Warnings */}
          {(isDuplicateId || !isValidUrl) && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center space-x-2 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>
                {isDuplicateId && 'Warning: This Tool ID is already in use by another record. Please use a unique ID.'}
                {!isValidUrl && ' Note: The link should start with http:// or https://.'}
              </span>
            </div>
          )}

          {/* Primary Tool Identification Card */}
          <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-sm space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-800/60 pb-3">
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-zinc-200">Core Information</h3>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete "${selectedTool.name}"?`)) {
                      onDeleteTool(selectedTool.id);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 transition-all flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Tool</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tool Name */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Tool Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={selectedTool.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder="e.g. JSON Formatter, Regex101, Photopea"
                  className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                />
              </div>

              {/* Tool ID */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-400">
                    Identifier (id) <span className="text-rose-400">*</span>
                  </label>
                  <button
                    onClick={generateSlugFromName}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 font-medium"
                    title="Auto-generate slug from name"
                  >
                    Auto-generate
                  </button>
                </div>
                <input
                  type="text"
                  value={selectedTool.id}
                  onChange={(e) => handleFieldChange('id', e.target.value)}
                  placeholder="e.g. example-json-formatter"
                  className={`w-full bg-zinc-950/80 font-mono text-xs rounded-xl px-3.5 py-2.5 transition-all focus:outline-none ${
                    isDuplicateId 
                      ? 'border-rose-500/60 focus:border-rose-500' 
                      : 'border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
                  }`}
                />
              </div>

              {/* Topic */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Topic Category <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={selectedTool.topic}
                    onChange={(e) => handleFieldChange('topic', e.target.value)}
                    placeholder="e.g. Development, Design, Productivity"
                    list="topic-datalist"
                    className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                  <datalist id="topic-datalist">
                    {TOPIC_OPTIONS.map(opt => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  {TOPIC_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      onClick={() => handleFieldChange('topic', opt)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border transition-all ${
                        selectedTool.topic === opt 
                          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40 font-bold' 
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ranking (1 - 10) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-400 flex items-center">
                    <Star className="w-3.5 h-3.5 text-amber-400 mr-1" />
                    Ranking (1 - 10)
                  </label>
                  <span className="text-xs font-extrabold text-amber-400 font-mono bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    ★ {selectedTool.ranking} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={selectedTool.ranking}
                  onChange={(e) => handleFieldChange('ranking', Number(e.target.value))}
                  className="w-full accent-amber-500 bg-zinc-950 h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-600 font-mono mt-1">
                  <span>1 (Basic)</span>
                  <span>5 (Average)</span>
                  <span>10 (Essential)</span>
                </div>
              </div>

              {/* External Link */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Website / Reference Link (link)
                </label>
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Globe className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
                    <input
                      type="url"
                      value={selectedTool.link}
                      onChange={(e) => handleFieldChange('link', e.target.value)}
                      placeholder="https://example.com"
                      className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-3.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                    />
                  </div>
                  {selectedTool.link && (
                    <a
                      href={selectedTool.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all"
                      title="Test open link in new tab"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={selectedTool.description}
                  onChange={(e) => handleFieldChange('description', e.target.value)}
                  placeholder="Format, validate, and inspect JSON data with readable indentation."
                  className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all leading-relaxed"
                />
              </div>

              {/* Notes */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Internal / Dataset Notes (notes)
                </label>
                <textarea
                  rows={2}
                  value={selectedTool.notes}
                  onChange={(e) => handleFieldChange('notes', e.target.value)}
                  placeholder="e.g. Example record. Replace or extend this dataset using JSONDB Builder."
                  className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all leading-relaxed font-mono"
                />
              </div>

              {/* Tags Manager */}
              <div className="md:col-span-2 space-y-2">
                <label className="block text-xs font-semibold text-zinc-400">
                  Tags (tags array)
                </label>
                
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <TagIcon className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          addTag(tagInput);
                        }
                      }}
                      placeholder="Type a tag and press Enter..."
                      className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    onClick={() => addTag(tagInput)}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 transition-all"
                  >
                    Add
                  </button>
                </div>

                {/* Current Active Tags */}
                <div className="flex items-center gap-1.5 flex-wrap min-h-[32px] p-2 bg-zinc-950/40 rounded-xl border border-zinc-800/60">
                  {selectedTool.tags.length === 0 ? (
                    <span className="text-[11px] text-zinc-600 italic">No tags added yet.</span>
                  ) : (
                    selectedTool.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center space-x-1 text-xs px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 group"
                      >
                        <span>#{tag}</span>
                        <button
                          onClick={() => removeTag(tag)}
                          className="text-zinc-500 hover:text-rose-400 ml-1 transition-colors"
                          title="Remove tag"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Quick Tag Suggestions */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-zinc-500 font-semibold">Suggested:</span>
                  {COMMON_TAG_SUGGESTIONS.map(s => {
                    const exists = selectedTool.tags.includes(s);
                    return (
                      <button
                        key={s}
                        disabled={exists}
                        onClick={() => addTag(s)}
                        className={`text-[10px] px-2 py-0.5 rounded-md border transition-all ${
                          exists 
                            ? 'opacity-30 bg-zinc-900 border-zinc-800 text-zinc-600 cursor-default' 
                            : 'bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 border-zinc-800'
                        }`}
                      >
                        +{s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Nested Fields Object Card */}
          <section className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-sm space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-800/60 pb-3">
              <div className="flex items-center space-x-2">
                <Code2 className="w-4 h-4 text-violet-400" />
                <h3 className="text-sm font-bold text-zinc-200">Extended Attributes (fields object)</h3>
              </div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                fields: &#123; input_types, features, offline, pricing, platforms &#125;
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Pricing */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Pricing Model (fields.pricing)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['free', 'freemium', 'paid'].map((price) => {
                    const isSelected = (selectedTool.fields?.pricing || 'free').toLowerCase() === price;
                    return (
                      <button
                        key={price}
                        onClick={() => handleNestedFieldChange('pricing', price)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition-all ${
                          isSelected
                            ? price === 'free'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-md shadow-emerald-500/10'
                              : price === 'freemium'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10'
                              : 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-md shadow-rose-500/10'
                            : 'bg-zinc-950/80 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {price}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Offline Toggle */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                  Offline Capability (fields.offline)
                </label>
                <button
                  type="button"
                  onClick={() => handleNestedFieldChange('offline', !selectedTool.fields.offline)}
                  className={`w-full py-2 px-3.5 rounded-xl border flex items-center justify-between transition-all ${
                    selectedTool.fields.offline
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-500/10'
                      : 'bg-zinc-950/80 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${selectedTool.fields.offline ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600'}`}></span>
                    <span className="text-xs font-bold">
                      {selectedTool.fields.offline ? 'Runs 100% Offline (true)' : 'Requires Online / Cloud (false)'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                    {String(selectedTool.fields.offline)}
                  </span>
                </button>
              </div>

              {/* Input Types */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-400">
                  Supported Input Types (fields.input_types)
                </label>
                
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputTypeInput}
                    onChange={(e) => setInputTypeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addInputType(inputTypeInput);
                      }
                    }}
                    placeholder="e.g. JSON, Text, PSD, PNG..."
                    className="flex-1 bg-zinc-950/80 border border-zinc-800 rounded-xl py-2 px-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => addInputType(inputTypeInput)}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 transition-all"
                  >
                    Add
                  </button>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap min-h-[32px] p-2 bg-zinc-950/40 rounded-xl border border-zinc-800/60">
                  {selectedTool.fields.input_types.length === 0 ? (
                    <span className="text-[11px] text-zinc-600 italic">No input types defined.</span>
                  ) : (
                    selectedTool.fields.input_types.map((type) => (
                      <span
                        key={type}
                        className="inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-700/80 text-zinc-200 font-mono text-[11px]"
                      >
                        <span>{type}</span>
                        <button
                          onClick={() => removeInputType(type)}
                          className="text-zinc-500 hover:text-rose-400 ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Suggestions */}
                <div className="flex items-center gap-1 flex-wrap">
                  {COMMON_INPUT_TYPES.slice(0, 8).map(t => (
                    <button
                      key={t}
                      onClick={() => addInputType(t)}
                      className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                    >
                      +{t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-400">
                  Features (fields.features)
                </label>
                
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFeature(featureInput);
                      }
                    }}
                    placeholder="e.g. Format, Validate, Minify..."
                    className="flex-1 bg-zinc-950/80 border border-zinc-800 rounded-xl py-2 px-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => addFeature(featureInput)}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 transition-all"
                  >
                    Add
                  </button>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap min-h-[32px] p-2 bg-zinc-950/40 rounded-xl border border-zinc-800/60">
                  {selectedTool.fields.features.length === 0 ? (
                    <span className="text-[11px] text-zinc-600 italic">No features defined.</span>
                  ) : (
                    selectedTool.fields.features.map((feat) => (
                      <span
                        key={feat}
                        className="inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-300 text-[11px]"
                      >
                        <span>{feat}</span>
                        <button
                          onClick={() => removeFeature(feat)}
                          className="text-zinc-500 hover:text-rose-400 ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Suggestions */}
                <div className="flex items-center gap-1 flex-wrap">
                  {COMMON_FEATURES.slice(0, 6).map(f => (
                    <button
                      key={f}
                      onClick={() => addFeature(f)}
                      className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                    >
                      +{f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Supported Platforms */}
              <div className="md:col-span-2 space-y-2">
                <label className="block text-xs font-semibold text-zinc-400">
                  Platforms (fields.platforms)
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PLATFORM_OPTIONS.map((plat) => {
                    const isSelected = (selectedTool.fields?.platforms || []).includes(plat);
                    return (
                      <button
                        key={plat}
                        type="button"
                        onClick={() => togglePlatform(plat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center space-x-1.5 transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                            : 'bg-zinc-950/80 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        <span className="capitalize">{plat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          </section>

          {/* Quick Dataset Reorder & Summary */}
          <section className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Dataset Overview ({tools.length} records)
              </span>
              <span className="text-[11px] text-zinc-500">
                Click any tool to edit or switch
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {tools.map((t, idx) => {
                const isCur = t.id === selectedTool.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => onSelectTool(t.id)}
                    className={`p-2.5 rounded-xl text-left border transition-all ${
                      isCur
                        ? 'bg-zinc-800 border-indigo-500/80 ring-1 ring-indigo-500/30'
                        : 'bg-zinc-950/60 border-zinc-800/80 hover:bg-zinc-900 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-zinc-200 truncate">{t.name || 'Untitled'}</span>
                      <span className="text-[10px] text-amber-400 font-bold">★{t.ranking}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] text-zinc-500 mt-1">
                      <span>{t.topic}</span>
                      <span>•</span>
                      <span className="uppercase">{t.fields?.pricing || 'free'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
