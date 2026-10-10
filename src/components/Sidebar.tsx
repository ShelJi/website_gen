'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Category, TutorialMetadata } from '@/types';
import { 
  FolderPlus, 
  Plus, 
  Trash2, 
  Copy, 
  Upload, 
  FileText, 
  Folder, 
  ChevronRight, 
  Search, 
  Sparkles, 
  X, 
  FileJson,
  Edit2,
  Database,
  BookOpen
} from 'lucide-react';

interface SidebarProps {
  categories: Category[];
  tutorials: TutorialMetadata[];
  activeTutorialId: string | null;
  onSelectTutorial: (id: string) => void;
  onCreateTutorial: (title: string, desc: string, categoryId: string) => void;
  onDeleteTutorial: (id: string) => void;
  onDuplicateTutorial: (id: string) => void;
  onImportTutorial: (tutorialData: any) => void;
  onCreateCategory: (name: string, color: string) => void;
  onDeleteCategory: (id: string) => void;
}

export const COLOR_MAP: Record<string, { bg: string; text: string; border: string; dot: string; hover: string }> = {
  indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/25', dot: 'bg-indigo-500', hover: 'hover:bg-indigo-500/20' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25', dot: 'bg-emerald-500', hover: 'hover:bg-emerald-500/20' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25', dot: 'bg-amber-500', hover: 'hover:bg-amber-500/20' },
  rose: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/25', dot: 'bg-rose-500', hover: 'hover:bg-rose-500/20' },
  violet: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/25', dot: 'bg-violet-500', hover: 'hover:bg-violet-500/20' },
  sky: { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/25', dot: 'bg-sky-500', hover: 'hover:bg-sky-500/20' }
};

const COLOR_OPTIONS = ['indigo', 'emerald', 'amber', 'rose', 'violet', 'sky'];

export default function Sidebar({
  categories,
  tutorials,
  activeTutorialId,
  onSelectTutorial,
  onCreateTutorial,
  onDeleteTutorial,
  onDuplicateTutorial,
  onImportTutorial,
  onCreateCategory,
  onDeleteCategory,
}: SidebarProps) {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals status
  const [showCatModal, setShowCatModal] = useState(false);
  const [showTutModal, setShowTutModal] = useState(false);
  
  // Category Form
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('indigo');
  
  // Tutorial Form
  const [newTutTitle, setNewTutTitle] = useState('');
  const [newTutDesc, setNewTutDesc] = useState('');
  const [newTutCatId, setNewTutCatId] = useState(categories[0]?.id || '');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter tutorials
  const filteredTutorials = tutorials.filter(tut => {
    const matchesCategory = activeCategoryFilter ? tut.category === activeCategoryFilter : true;
    const matchesSearch = tut.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          tut.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onCreateCategory(newCatName.trim(), newCatColor);
    setNewCatName('');
    setShowCatModal(false);
  };

  const handleCreateTutorial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTutTitle.trim()) return;
    onCreateTutorial(newTutTitle.trim(), newTutDesc.trim(), newTutCatId || categories[0]?.id);
    setNewTutTitle('');
    setNewTutDesc('');
    setShowTutModal(false);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object' && parsed.title && parsed.sections) {
          onImportTutorial(parsed);
        } else {
          alert('Invalid TutorialForge backup file format.');
        }
      } catch (err) {
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset
  };

  return (
    <div className="w-full md:w-80 bg-zinc-950/40 border-b md:border-b-0 md:border-r border-zinc-800/80 flex flex-col h-screen select-none shrink-0 backdrop-blur-md">
      {/* Brand Header */}
      <div className="p-5 border-b border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center font-extrabold text-white text-base shadow-lg shadow-violet-500/20 ring-1 ring-white/10 animate-pulse">
            TF
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-tight leading-none">TutorialForge</h1>
            <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Static Builder</span>
          </div>
        </div>
        
        {/* Import Trigger */}
        <button 
          onClick={handleImportClick}
          className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800/80 text-zinc-400 hover:text-white transition-all duration-150 relative group"
          title="Import backup JSON"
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
          <div className="flex items-center space-x-1 px-2.5 py-1 rounded text-[11px] font-bold bg-violet-600 text-white shadow-sm">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Tutorials</span>
          </div>
          <Link
            href="/tools-builder"
            className="flex items-center space-x-1 px-2.5 py-1 rounded text-[11px] font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-all"
            title="Switch to Tools JSONDB Builder"
          >
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            <span>Tools JSON</span>
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-4 border-b border-zinc-800/50 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tutorials..."
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg py-2 pl-9 pr-4 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all duration-150"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Folders Section */}
      <div className="p-4 border-b border-zinc-800/50 flex flex-col min-h-[160px] max-h-[220px]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center">
            <Folder className="w-3.5 h-3.5 mr-1.5" /> Folders
          </span>
          <button 
            onClick={() => setShowCatModal(true)}
            className="text-zinc-500 hover:text-white transition-colors"
            title="Create new category"
          >
            <FolderPlus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 space-y-1 scrollbar-thin">
          <button
            onClick={() => setActiveCategoryFilter(null)}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeCategoryFilter === null
                ? 'bg-zinc-800/60 text-white border border-zinc-700/50'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40 border border-transparent'
            }`}
          >
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-zinc-400 mr-2.5"></span>
              All Categories
            </span>
            <span className="text-[10px] text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800/60">
              {tutorials.length}
            </span>
          </button>

          {categories.map((cat) => {
            const count = tutorials.filter(t => t.category === cat.id).length;
            const colors = COLOR_MAP[cat.color] || COLOR_MAP.indigo;

            return (
              <div 
                key={cat.id} 
                className="group/cat flex items-center justify-between"
              >
                <button
                  onClick={() => setActiveCategoryFilter(cat.id)}
                  className={`flex-1 flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all text-left ${
                    activeCategoryFilter === cat.id
                      ? 'bg-zinc-800/60 text-white border border-zinc-700/50'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40 border border-transparent'
                  }`}
                >
                  <span className="flex items-center truncate">
                    <span className={`w-2 h-2 rounded-full mr-2.5 ${colors.dot}`}></span>
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800/60 group-hover/cat:hidden">
                    {count}
                  </span>
                </button>

                {/* Exclude basic predefined categories from deleting to avoid errors, or allow all with fallback */}
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete category "${cat.name}"? Tutorials within it will remain.`)) {
                      onDeleteCategory(cat.id);
                      if (activeCategoryFilter === cat.id) setActiveCategoryFilter(null);
                    }
                  }}
                  className="w-0 opacity-0 group-hover/cat:w-6 group-hover/cat:opacity-100 text-zinc-600 hover:text-rose-400 p-1.5 rounded transition-all duration-150 mr-1"
                  title="Delete category"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tutorials List */}
      <div className="flex-1 flex flex-col min-h-0 bg-zinc-950/20">
        <div className="p-4 flex items-center justify-between bg-zinc-950/50">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center">
            <FileText className="w-3.5 h-3.5 mr-1.5" /> Tutorials
          </span>
          <button
            onClick={() => {
              if (categories.length === 0) {
                alert('Please create at least one category/folder first!');
                return;
              }
              setNewTutCatId(categories[0]?.id || '');
              setShowTutModal(true);
            }}
            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-md shadow-violet-600/10 hover:shadow-violet-600/25 transition-all duration-150"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
          {filteredTutorials.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <FileJson className="w-8 h-8 text-zinc-700 mb-2.5" />
              <p className="text-zinc-500 text-xs font-medium">No tutorials found</p>
              <p className="text-[10px] text-zinc-600 mt-1 max-w-[180px]">
                Create a new tutorial or adjust filter/search query.
              </p>
            </div>
          ) : (
            filteredTutorials.map((tut) => {
              const cat = categories.find(c => c.id === tut.category);
              const catColors = cat ? (COLOR_MAP[cat.color] || COLOR_MAP.indigo) : COLOR_MAP.indigo;
              const isActive = tut.id === activeTutorialId;

              return (
                <div
                  key={tut.id}
                  onClick={() => onSelectTutorial(tut.id)}
                  className={`group relative p-3.5 rounded-xl border cursor-pointer flex flex-col transition-all duration-200 ${
                    isActive
                      ? 'bg-zinc-900 border-zinc-700 shadow-lg ring-1 ring-violet-500/20'
                      : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <h3 className={`font-bold text-xs leading-snug line-clamp-1 flex-1 pr-2 ${isActive ? 'text-violet-400' : 'text-zinc-200 group-hover:text-white'}`}>
                      {tut.title}
                    </h3>
                    
                    {tut.isDraft && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 border border-zinc-700/50 font-bold tracking-wider uppercase select-none">
                        Draft
                      </span>
                    )}
                  </div>

                  <p className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed mb-3">
                    {tut.description || 'No description provided.'}
                  </p>

                  <div className="flex items-center justify-between mt-auto">
                    {/* Category tag */}
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold border ${catColors.bg} ${catColors.text} ${catColors.border} truncate max-w-[130px]`}>
                      {cat ? cat.name : 'Uncategorized'}
                    </span>

                    {/* Meta Action Buttons */}
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Duplicate tutorial "${tut.title}"?`)) {
                            onDuplicateTutorial(tut.id);
                          }
                        }}
                        className="p-1 rounded bg-zinc-800 border border-zinc-700/40 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Are you sure you want to delete "${tut.title}"? This cannot be undone.`)) {
                            onDeleteTutorial(tut.id);
                          }
                        }}
                        className="p-1 rounded bg-zinc-800 border border-zinc-700/40 text-zinc-400 hover:text-rose-400 hover:bg-zinc-700 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Category Creation Modal */}
      {showCatModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950/40">
              <h3 className="font-bold text-sm text-white flex items-center">
                <FolderPlus className="w-4.5 h-4.5 mr-2 text-violet-500" /> Create Folder
              </h3>
              <button 
                onClick={() => setShowCatModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreateCategory} className="p-4 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Folder Name</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Docker Guides"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Accent Color</label>
                <div className="grid grid-cols-6 gap-2">
                  {COLOR_OPTIONS.map((color) => {
                    const activeClass = newCatColor === color ? 'ring-2 ring-violet-500 scale-105' : 'opacity-70 hover:opacity-100';
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewCatColor(color)}
                        className={`h-7 rounded-lg border border-zinc-800/80 flex items-center justify-center ${COLOR_MAP[color].bg} ${COLOR_MAP[color].text} ${activeClass} transition-all`}
                        title={color}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${COLOR_MAP[color].dot}`}></span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCatModal(false)}
                  className="flex-1 py-2 text-xs font-semibold bg-zinc-850 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-semibold bg-violet-650 hover:bg-violet-600 text-white rounded-lg shadow-lg shadow-violet-500/10 transition-colors"
                >
                  Save Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tutorial Creation Modal */}
      {showTutModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950/40">
              <h3 className="font-bold text-sm text-white flex items-center">
                <Plus className="w-4.5 h-4.5 mr-2 text-violet-500" /> New Tutorial
              </h3>
              <button 
                onClick={() => setShowTutModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleCreateTutorial} className="p-4 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Title</label>
                <input
                  type="text"
                  required
                  value={newTutTitle}
                  onChange={(e) => setNewTutTitle(e.target.value)}
                  placeholder="e.g. Next.js Static Export Guide"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Description</label>
                <textarea
                  value={newTutDesc}
                  onChange={(e) => setNewTutDesc(e.target.value)}
                  placeholder="Summarize the core topics covered..."
                  rows={3}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-violet-500 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Select Folder</label>
                <select
                  value={newTutCatId}
                  onChange={(e) => setNewTutCatId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTutModal(false)}
                  className="flex-1 py-2 text-xs font-semibold bg-zinc-850 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-semibold bg-violet-650 hover:bg-violet-600 text-white rounded-lg shadow-lg shadow-violet-500/10 transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
