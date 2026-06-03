'use client';

import React, { useState, useEffect } from 'react';
import { 
  Tutorial, 
  TutorialSection, 
  TutorialBlock, 
  BlockType, 
  NoteType, 
  Category 
} from '@/types';
import { 
  Plus, 
  Trash2, 
  Copy, 
  ChevronDown, 
  ChevronUp, 
  GripVertical, 
  Code, 
  Terminal, 
  FileText, 
  AlertCircle, 
  Save, 
  Eye, 
  Download, 
  Folder,
  ArrowRight,
  Info,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Code2
} from 'lucide-react';
import { exportToJSON, exportToMarkdown, exportToHTML } from '@/utils/exporter';
import { COLOR_MAP } from './Sidebar';
import confetti from 'canvas-confetti';

interface BuilderProps {
  categories: Category[];
  tutorial: Tutorial | null;
  onUpdateTutorial: (updated: Tutorial) => void;
  onTogglePreview: () => void;
}

export default function Builder({
  categories,
  tutorial,
  onUpdateTutorial,
  onTogglePreview,
}: BuilderProps) {
  const [draggedBlock, setDraggedBlock] = useState<{ blockId: string; sourceSectionId: string } | null>(null);
  const [activeDropZone, setActiveDropZone] = useState<{ sectionId: string; index: number } | null>(null);
  const [savingStatus, setSavingStatus] = useState<'saved' | 'saving'>('saved');

  // Debounced auto-save feedback
  useEffect(() => {
    setSavingStatus('saved');
  }, [tutorial?.updatedAt]);

  if (!tutorial) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 mb-4 animate-bounce">
          <Code2 className="w-8 h-8" />
        </div>
        <h2 className="font-extrabold text-zinc-300 text-lg">No Tutorial Loaded</h2>
        <p className="text-zinc-500 text-xs max-w-sm mt-1 leading-relaxed">
          Select an existing tutorial from the sidebar, import a JSON project backup, or create a brand new one to get started!
        </p>
      </div>
    );
  }

  const triggerSave = (updated: Tutorial) => {
    setSavingStatus('saving');
    onUpdateTutorial({
      ...updated,
      updatedAt: Date.now()
    });
  };

  // Metadata updates
  const handleMetaChange = (key: keyof Tutorial, value: any) => {
    triggerSave({
      ...tutorial,
      [key]: value
    });
  };

  // Section Management
  const addSection = () => {
    const newSection: TutorialSection = {
      id: `sec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'New Section',
      blocks: []
    };
    triggerSave({
      ...tutorial,
      sections: [...tutorial.sections, newSection]
    });
  };

  const renameSection = (sectionId: string, title: string) => {
    const sections = tutorial.sections.map(sec => 
      sec.id === sectionId ? { ...sec, title } : sec
    );
    triggerSave({ ...tutorial, sections });
  };

  const deleteSection = (sectionId: string) => {
    if (confirm('Are you sure you want to delete this section and all its blocks?')) {
      const sections = tutorial.sections.filter(sec => sec.id !== sectionId);
      triggerSave({ ...tutorial, sections });
    }
  };

  // Block Management
  const addBlock = (sectionId: string, type: BlockType) => {
    let newBlock: TutorialBlock;
    const base = {
      id: `blk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      isCollapsed: false
    };

    switch (type) {
      case 'text':
        newBlock = { ...base, type: 'text', content: 'Write some **markdown** contents here...' };
        break;
      case 'note':
        newBlock = { ...base, type: 'note', noteType: 'info', title: 'Note', content: 'Important details go here.' };
        break;
      case 'code':
        newBlock = { ...base, type: 'code', language: 'javascript', code: '// Start coding here\nconsole.log("Hello Forge!");', showLineNumbers: true };
        break;
      case 'terminal':
        newBlock = { ...base, type: 'terminal', command: 'npm run dev', output: '✓ Ready in 1.2s' };
        break;
    }

    const sections = tutorial.sections.map(sec => {
      if (sec.id === sectionId) {
        return { ...sec, blocks: [...sec.blocks, newBlock] };
      }
      return sec;
    });

    triggerSave({ ...tutorial, sections });
  };

  const updateBlock = (sectionId: string, blockId: string, data: Partial<TutorialBlock>) => {
    const sections = tutorial.sections.map(sec => {
      if (sec.id === sectionId) {
        const blocks = sec.blocks.map(blk => 
          blk.id === blockId ? ({ ...blk, ...data } as TutorialBlock) : blk
        );
        return { ...sec, blocks };
      }
      return sec;
    });
    triggerSave({ ...tutorial, sections });
  };

  const deleteBlock = (sectionId: string, blockId: string) => {
    const sections = tutorial.sections.map(sec => {
      if (sec.id === sectionId) {
        return { ...sec, blocks: sec.blocks.filter(blk => blk.id !== blockId) };
      }
      return sec;
    });
    triggerSave({ ...tutorial, sections });
  };

  const duplicateBlock = (sectionId: string, block: TutorialBlock) => {
    const clonedBlock = {
      ...block,
      id: `blk-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    
    const sections = tutorial.sections.map(sec => {
      if (sec.id === sectionId) {
        const idx = sec.blocks.findIndex(b => b.id === block.id);
        const newBlocks = [...sec.blocks];
        newBlocks.splice(idx + 1, 0, clonedBlock);
        return { ...sec, blocks: newBlocks };
      }
      return sec;
    });
    triggerSave({ ...tutorial, sections });
  };

  // Drag and Drop implementation
  const handleDragStart = (e: React.DragEvent, blockId: string, sourceSectionId: string) => {
    setDraggedBlock({ blockId, sourceSectionId });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify({ blockId, sourceSectionId }));
  };

  const handleDragEnd = () => {
    setDraggedBlock(null);
    setActiveDropZone(null);
  };

  const handleDragOver = (e: React.DragEvent, sectionId: string, index: number) => {
    e.preventDefault();
    if (!draggedBlock) return;
    setActiveDropZone({ sectionId, index });
  };

  const handleDrop = (e: React.DragEvent, targetSectionId: string, targetIndex: number) => {
    e.preventDefault();
    if (!draggedBlock) return;

    const { blockId, sourceSectionId } = draggedBlock;

    // Find block
    let blockToMove: TutorialBlock | null = null;
    let newSections = tutorial.sections.map(sec => {
      if (sec.id === sourceSectionId) {
        const blk = sec.blocks.find(b => b.id === blockId);
        if (blk) blockToMove = blk;
        return { ...sec, blocks: sec.blocks.filter(b => b.id !== blockId) };
      }
      return sec;
    });

    if (!blockToMove) return;

    // Insert block into destination
    newSections = newSections.map(sec => {
      if (sec.id === targetSectionId) {
        const blocks = [...sec.blocks];
        blocks.splice(targetIndex, 0, blockToMove!);
        return { ...sec, blocks };
      }
      return sec;
    });

    triggerSave({ ...tutorial, sections: newSections });
    handleDragEnd();
  };

  // Trigger downloads and celebrations
  const downloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Celebration!
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.8 }
    });
  };

  const handleExportJSON = () => {
    const json = exportToJSON(tutorial);
    downloadFile(`${tutorial.title.toLowerCase().replace(/\s+/g, '_')}_project.json`, json, 'application/json');
  };

  const handleExportMarkdown = () => {
    const md = exportToMarkdown(tutorial);
    downloadFile(`${tutorial.title.toLowerCase().replace(/\s+/g, '_')}.md`, md, 'text/markdown');
  };

  const handleExportHTML = () => {
    const html = exportToHTML(tutorial);
    downloadFile(`${tutorial.title.toLowerCase().replace(/\s+/g, '_')}.html`, html, 'text/html');
  };

  const activeCategory = categories.find(c => c.id === tutorial.category);
  const catColor = activeCategory ? (COLOR_MAP[activeCategory.color] || COLOR_MAP.indigo) : COLOR_MAP.indigo;

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-zinc-950/20 select-text">
      
      {/* Workspace Header Panel */}
      <div className="p-5 border-b border-zinc-800/80 bg-zinc-900/40 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4 select-none shrink-0 z-10">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2.5 mb-1.5">
            <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold border uppercase tracking-wider ${catColor.bg} ${catColor.text} ${catColor.border}`}>
              {activeCategory ? activeCategory.name : 'No Folder'}
            </span>
            {savingStatus === 'saving' ? (
              <span className="text-[10px] text-zinc-500 flex items-center space-x-1 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500"></span>
                <span>Saving...</span>
              </span>
            ) : (
              <span className="text-[10px] text-zinc-500 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Saved draft</span>
              </span>
            )}
          </div>
          
          <input
            type="text"
            value={tutorial.title}
            onChange={(e) => handleMetaChange('title', e.target.value)}
            placeholder="Tutorial Title..."
            className="w-full bg-transparent border-0 font-extrabold text-lg text-white p-0 focus:outline-none focus:ring-0 placeholder-zinc-600 truncate"
          />
        </div>

        {/* Action controls */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* Live Preview toggle */}
          <button
            onClick={onTogglePreview}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold transition-colors"
          >
            <Eye className="w-4 h-4 text-violet-400" />
            <span>Live Preview</span>
          </button>

          {/* Export Toggles dropdown */}
          <div className="relative group/export">
            <button className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-xs font-bold shadow-lg shadow-violet-600/10 transition-all">
              <Download className="w-4 h-4" />
              <span>Export Site</span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl invisible opacity-0 group-hover/export:visible group-hover/export:opacity-100 transition-all duration-150 z-50">
              <button 
                onClick={handleExportHTML}
                className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs text-left text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                <Code2 className="w-4 h-4 text-emerald-400" />
                <div className="flex-1">
                  <p className="font-semibold">HTML Website</p>
                  <p className="text-[9px] text-zinc-500">Self-contained SPA</p>
                </div>
              </button>
              <button 
                onClick={handleExportMarkdown}
                className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs text-left text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors border-t border-zinc-800/60"
              >
                <FileText className="w-4 h-4 text-amber-400" />
                <div className="flex-1">
                  <p className="font-semibold">Markdown Document</p>
                  <p className="text-[9px] text-zinc-500">Standard README/Docs</p>
                </div>
              </button>
              <button 
                onClick={handleExportJSON}
                className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-xs text-left text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors border-t border-zinc-800/60"
              >
                <FileText className="w-4 h-4 text-violet-400" />
                <div className="flex-1">
                  <p className="font-semibold">JSON Project Backup</p>
                  <p className="text-[9px] text-zinc-500">Restore or edit later</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Description Edit Bar */}
      <div className="px-6 py-3 border-b border-zinc-900/60 bg-zinc-950/45 select-none shrink-0 flex items-center space-x-3">
        <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider shrink-0">Summary</span>
        <input 
          type="text" 
          value={tutorial.description}
          onChange={(e) => handleMetaChange('description', e.target.value)}
          placeholder="e.g. A comprehensive guide mapping React server state optimizations..."
          className="w-full bg-transparent border-0 p-0 text-xs text-zinc-400 placeholder-zinc-700 focus:outline-none focus:ring-0"
        />
        <div className="flex items-center space-x-2">
          <span className="text-[9px] text-zinc-500 font-semibold shrink-0">Draft Mode</span>
          <input 
            type="checkbox" 
            checked={tutorial.isDraft}
            onChange={(e) => handleMetaChange('isDraft', e.target.checked)}
            className="w-3.5 h-3.5 text-violet-600 bg-zinc-950 border-zinc-800 rounded focus:ring-violet-500 focus:ring-offset-zinc-950 focus:ring-1"
          />
        </div>
      </div>

      {/* Main Workspace Scroller */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin">
        {tutorial.sections.length === 0 ? (
          <div className="border-2 border-dashed border-zinc-800/80 rounded-2xl p-10 text-center flex flex-col items-center justify-center py-16">
            <Plus className="w-8 h-8 text-zinc-700 mb-3" />
            <h3 className="font-bold text-zinc-400 text-sm">Add your first Section</h3>
            <p className="text-[10px] text-zinc-500 max-w-xs mt-1 leading-relaxed mb-4">
              Tutorials are structured into sections (like chapters or pages). Create one to add content blocks!
            </p>
            <button
              onClick={addSection}
              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-white font-semibold transition-colors"
            >
              Add Section
            </button>
          </div>
        ) : (
          tutorial.sections.map((section) => (
            <div 
              key={section.id} 
              className="bg-zinc-900/30 border border-zinc-850 rounded-2xl overflow-hidden shadow-sm"
            >
              {/* Section Header */}
              <div className="px-4 py-3 bg-zinc-900/50 border-b border-zinc-850 flex items-center justify-between select-none">
                <div className="flex items-center space-x-2.5 flex-1 min-w-0">
                  <span className="text-zinc-600 font-bold text-sm leading-none shrink-0">#</span>
                  <input
                    type="text"
                    value={section.title}
                    onChange={(e) => renameSection(section.id, e.target.value)}
                    placeholder="Section Title..."
                    className="w-full bg-transparent border-0 font-bold text-sm text-zinc-200 p-0 focus:outline-none focus:ring-0 placeholder-zinc-600"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  {/* Block Add Triggers */}
                  <div className="flex items-center bg-zinc-950/60 rounded-lg p-0.5 border border-zinc-850">
                    <button
                      onClick={() => addBlock(section.id, 'text')}
                      className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors text-[10px] font-semibold flex items-center space-x-1"
                      title="Add text block"
                    >
                      <FileText className="w-3.5 h-3.5 text-violet-400" />
                      <span className="hidden sm:inline">Text</span>
                    </button>
                    <button
                      onClick={() => addBlock(section.id, 'note')}
                      className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors text-[10px] font-semibold flex items-center space-x-1"
                      title="Add note callout"
                    >
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                      <span className="hidden sm:inline">Callout</span>
                    </button>
                    <button
                      onClick={() => addBlock(section.id, 'code')}
                      className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors text-[10px] font-semibold flex items-center space-x-1"
                      title="Add code block"
                    >
                      <Code className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="hidden sm:inline">Code</span>
                    </button>
                    <button
                      onClick={() => addBlock(section.id, 'terminal')}
                      className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors text-[10px] font-semibold flex items-center space-x-1"
                      title="Add terminal block"
                    >
                      <Terminal className="w-3.5 h-3.5 text-sky-400" />
                      <span className="hidden sm:inline">Terminal</span>
                    </button>
                  </div>

                  <button
                    onClick={() => deleteSection(section.id)}
                    className="p-1.5 hover:bg-rose-950/30 text-zinc-500 hover:text-rose-400 rounded-lg transition-colors border border-transparent hover:border-rose-900/30"
                    title="Delete section"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Section blocks container */}
              <div className="p-4 space-y-4 min-h-[50px] relative">
                
                {/* Drag-over drop target at the top of the section */}
                <div
                  onDragOver={(e) => handleDragOver(e, section.id, 0)}
                  onDrop={(e) => handleDrop(e, section.id, 0)}
                  className={`h-2 rounded transition-all ${
                    activeDropZone?.sectionId === section.id && activeDropZone?.index === 0
                      ? 'bg-violet-500/40 border border-dashed border-violet-500 my-4 h-12 flex items-center justify-center text-xs text-violet-400 select-none'
                      : 'opacity-0 h-1 my-0'
                  }`}
                >
                  {activeDropZone?.sectionId === section.id && activeDropZone?.index === 0 && 'Drop block here'}
                </div>

                {section.blocks.length === 0 ? (
                  <div className="py-6 text-center select-none text-[10px] text-zinc-600 font-medium">
                    This section is empty. Click one of the buttons in the header to add blocks!
                  </div>
                ) : (
                  section.blocks.map((block, index) => {
                    const isCollapsed = block.isCollapsed;

                    return (
                      <div key={block.id} className="space-y-4">
                        {/* Core Block Wrapper */}
                        <div
                          draggable
                          onDragStart={(e) => handleDragStart(e, block.id, section.id)}
                          onDragEnd={handleDragEnd}
                          className={`relative border rounded-xl overflow-hidden transition-all bg-zinc-900/60 shadow-sm ${
                            draggedBlock?.blockId === block.id 
                              ? 'border-violet-500 border-dashed opacity-45' 
                              : 'border-zinc-800/80 hover:border-zinc-750'
                          }`}
                        >
                          {/* Block Header */}
                          <div className="px-3.5 py-2 bg-zinc-900/40 border-b border-zinc-800/50 flex items-center justify-between select-none">
                            <div className="flex items-center space-x-3">
                              {/* Grab Handle */}
                              <div className="cursor-grab active:cursor-grabbing text-zinc-600 hover:text-zinc-400 transition-colors p-0.5">
                                <GripVertical className="w-3.5 h-3.5" />
                              </div>
                              
                              {/* Block Badge Title */}
                              <div className="flex items-center space-x-1.5">
                                {block.type === 'text' && <FileText className="w-3.5 h-3.5 text-violet-400" />}
                                {block.type === 'note' && <AlertCircle className="w-3.5 h-3.5 text-amber-400" />}
                                {block.type === 'code' && <Code className="w-3.5 h-3.5 text-emerald-400" />}
                                {block.type === 'terminal' && <Terminal className="w-3.5 h-3.5 text-sky-400" />}
                                
                                <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                                  {block.type === 'note' ? `${block.noteType} callout` : `${block.type} block`}
                                </span>
                              </div>
                              
                              {/* Inline preview if collapsed */}
                              {isCollapsed && (
                                <span className="text-[10px] text-zinc-500 font-medium italic truncate max-w-[200px] sm:max-w-[400px]">
                                  - "{block.type === 'text' ? block.content : block.type === 'note' ? block.title || block.content : block.type === 'code' ? block.code : block.command}"
                                </span>
                              )}
                            </div>

                            {/* Block Controls */}
                            <div className="flex items-center space-x-1">
                              {/* Expand / Collapse */}
                              <button
                                onClick={() => updateBlock(section.id, block.id, { isCollapsed: !isCollapsed })}
                                className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 rounded"
                                title={isCollapsed ? 'Expand' : 'Collapse'}
                              >
                                {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                              </button>
                              
                              {/* Duplicate */}
                              <button
                                onClick={() => duplicateBlock(section.id, block)}
                                className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 rounded"
                                title="Duplicate block"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => deleteBlock(section.id, block.id)}
                                className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-rose-400 rounded"
                                title="Delete block"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Block Body Editors */}
                          {!isCollapsed && (
                            <div className="p-4 bg-zinc-950/20">
                              
                              {/* Text Block Editor */}
                              {block.type === 'text' && (
                                <div className="space-y-2">
                                  <textarea
                                    value={block.content}
                                    onChange={(e) => updateBlock(section.id, block.id, { content: e.target.value })}
                                    placeholder="Write rich tutorial contents here using Markdown or standard HTML tags..."
                                    rows={4}
                                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-300 focus:outline-none focus:border-violet-500 font-mono resize-y"
                                  />
                                  <p className="text-[10px] text-zinc-500">Supports headers (`##`), bold (`**text**`), links (`[text](url)`), lists (`- item`), or custom HTML tags.</p>
                                </div>
                              )}

                              {/* Note Block Editor */}
                              {block.type === 'note' && (
                                <div className="space-y-4">
                                  {/* Note type cards */}
                                  <div className="grid grid-cols-5 gap-2">
                                    {(['info', 'warning', 'success', 'error', 'tip'] as NoteType[]).map((type) => {
                                      const colorMap = {
                                        info: 'border-blue-500/20 hover:border-blue-500/50 bg-blue-500/5 text-blue-400',
                                        warning: 'border-amber-500/20 hover:border-amber-500/50 bg-amber-500/5 text-amber-400',
                                        success: 'border-emerald-500/20 hover:border-emerald-500/50 bg-emerald-500/5 text-emerald-400',
                                        error: 'border-rose-500/20 hover:border-rose-500/50 bg-rose-500/5 text-rose-400',
                                        tip: 'border-violet-500/20 hover:border-violet-500/50 bg-violet-500/5 text-violet-400'
                                      };
                                      
                                      const isActive = block.noteType === type;

                                      return (
                                        <button
                                          key={type}
                                          type="button"
                                          onClick={() => updateBlock(section.id, block.id, { noteType: type })}
                                          className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                                            isActive 
                                              ? `${colorMap[type].split(' ')[0].replace('/20', '')} border-current ${colorMap[type].split(' ')[2]} text-white ring-1 ring-zinc-700`
                                              : colorMap[type]
                                          }`}
                                        >
                                          {type}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                    <div className="sm:col-span-1 space-y-1">
                                      <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Badge Title</label>
                                      <input
                                        type="text"
                                        value={block.title}
                                        onChange={(e) => updateBlock(section.id, block.id, { title: e.target.value })}
                                        placeholder="e.g. IMPORTANT"
                                        className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-violet-500"
                                      />
                                    </div>
                                    <div className="sm:col-span-3 space-y-1">
                                      <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Callout Message</label>
                                      <textarea
                                        value={block.content}
                                        onChange={(e) => updateBlock(section.id, block.id, { content: e.target.value })}
                                        placeholder="Specify instructions or tips..."
                                        rows={2}
                                        className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-violet-500 resize-none"
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Code Block Editor */}
                              {block.type === 'code' && (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                      <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Language</span>
                                      <select
                                        value={block.language}
                                        onChange={(e) => updateBlock(section.id, block.id, { language: e.target.value })}
                                        className="bg-zinc-950 border border-zinc-800 text-zinc-300 rounded px-2 py-1 text-xs focus:outline-none"
                                      >
                                        {['javascript', 'typescript', 'python', 'html', 'css', 'bash', 'go', 'java', 'cpp', 'sql'].map(lang => (
                                          <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Line Numbers</span>
                                      <input
                                        type="checkbox"
                                        checked={block.showLineNumbers}
                                        onChange={(e) => updateBlock(section.id, block.id, { showLineNumbers: e.target.checked })}
                                        className="text-violet-600 bg-zinc-950 border-zinc-800 rounded focus:ring-violet-500 focus:ring-offset-zinc-950"
                                      />
                                    </div>
                                  </div>

                                  <textarea
                                    value={block.code}
                                    onChange={(e) => updateBlock(section.id, block.id, { code: e.target.value })}
                                    placeholder="// Code block snippet..."
                                    rows={5}
                                    className="w-full bg-zinc-950 border border-zinc-850 rounded-lg p-3 text-xs text-zinc-100 font-mono focus:outline-none focus:border-violet-500 resize-y"
                                  />
                                </div>
                              )}

                              {/* Terminal Block Editor */}
                              {block.type === 'terminal' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Terminal Command</label>
                                    <input
                                      type="text"
                                      value={block.command}
                                      onChange={(e) => updateBlock(section.id, block.id, { command: e.target.value })}
                                      placeholder="e.g. git commit -m 'Initial setup'"
                                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 font-mono focus:outline-none focus:border-violet-500"
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Command Output</label>
                                    <textarea
                                      value={block.output}
                                      onChange={(e) => updateBlock(section.id, block.id, { output: e.target.value })}
                                      placeholder="e.g. [main 3dfa2f] Initial setup..."
                                      rows={2}
                                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 font-mono focus:outline-none focus:border-violet-500 resize-none"
                                    />
                                  </div>
                                </div>
                              )}

                            </div>
                          )}
                        </div>

                        {/* Drop zone divider after this block */}
                        <div
                          onDragOver={(e) => handleDragOver(e, section.id, index + 1)}
                          onDrop={(e) => handleDrop(e, section.id, index + 1)}
                          className={`h-2 rounded transition-all ${
                            activeDropZone?.sectionId === section.id && activeDropZone?.index === index + 1
                              ? 'bg-violet-500/40 border border-dashed border-violet-500 my-4 h-12 flex items-center justify-center text-xs text-violet-400 select-none'
                              : 'opacity-0 h-1 my-0'
                          }`}
                        >
                          {activeDropZone?.sectionId === section.id && activeDropZone?.index === index + 1 && 'Drop block here'}
                        </div>
                      </div>
                    );
                  })
                )}

              </div>
            </div>
          ))
        )}

        {/* Add new section trigger */}
        <div className="flex justify-center select-none pt-4 pb-12">
          <button
            onClick={addSection}
            className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/80 text-zinc-300 hover:text-white text-xs font-bold transition-all shadow-md"
          >
            <Plus className="w-4 h-4 text-violet-400" />
            <span>Add Section / Chapter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
