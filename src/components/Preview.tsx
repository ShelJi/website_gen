'use client';

import React, { useState, useMemo } from 'react';
import { Tutorial, TutorialBlock, NoteType } from '@/types';
import { 
  Laptop, 
  Smartphone, 
  Tablet as TabletIcon, 
  Moon, 
  Sun, 
  X, 
  Search,
  Copy,
  Check,
  FileText
} from 'lucide-react';

interface PreviewProps {
  tutorial: Tutorial;
  onClose: () => void;
}

export default function Preview({ tutorial, onClose }: PreviewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null);

  // Viewport width styling
  const viewportWidth = {
    desktop: 'w-full h-full',
    tablet: 'max-w-[768px] w-full h-[90%] border-x border-t border-zinc-800/80 rounded-t-2xl shadow-2xl shadow-black/50',
    mobile: 'max-w-[375px] w-full h-[85%] border-x border-t border-zinc-800/80 rounded-t-2xl shadow-2xl shadow-black/50'
  }[viewport];

  // Helper to handle copying code/commands
  const handleCopy = (text: string, blockId: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedBlockId(blockId);
      setTimeout(() => setCopiedBlockId(null), 2000);
    });
  };

  // Simple Markdown inline formatting for preview text
  const renderTextContent = (text: string) => {
    const lines = text.split('\n\n');
    return lines.map((p, idx) => {
      let trimmed = p.trim();
      if (!trimmed) return null;

      // Inline Bold
      trimmed = trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      trimmed = trimmed.replace(/\*(.*?)\*/g, '<em>$1</em>');
      // Inline Links
      trimmed = trimmed.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" class="text-violet-500 dark:text-violet-400 hover:underline">$1</a>');

      if (trimmed.startsWith('### ')) {
        return <h4 key={idx} className="text-base font-bold text-zinc-900 dark:text-white mt-4 mb-2" dangerouslySetInnerHTML={{ __html: trimmed.slice(4) }} />;
      }
      if (trimmed.startsWith('## ')) {
        return <h3 key={idx} className="text-lg font-extrabold text-zinc-900 dark:text-white mt-5 mb-2.5" dangerouslySetInnerHTML={{ __html: trimmed.slice(3) }} />;
      }
      
      // List parsing
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const listItems = trimmed.split(/\n[-*]\s/).map((item, i) => {
          const itemText = item.replace(/^[-*]\s/, '');
          return <li key={i} className="text-zinc-700 dark:text-zinc-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: itemText }} />;
        });
        return <ul key={idx} className="list-disc pl-5 my-2.5 space-y-1">{listItems}</ul>;
      }

      return <p key={idx} className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed my-2.5" dangerouslySetInnerHTML={{ __html: trimmed }} />;
    });
  };

  // Filter sections in sidebar search
  const filteredSections = useMemo(() => {
    return tutorial.sections.filter(sec => 
      sec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sec.blocks.some(blk => 
        blk.type === 'text' && blk.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [tutorial.sections, searchQuery]);

  const handleLinkClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const element = document.getElementById(`preview-sec-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/95 z-40 flex flex-col select-none">
      
      {/* Top Navbar */}
      <div className="p-4 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center font-extrabold text-white text-xs">TF</div>
          <div>
            <h2 className="font-extrabold text-xs text-white leading-none">Live Documentation Preview</h2>
            <span className="text-[9px] text-zinc-500 font-semibold">{tutorial.title}</span>
          </div>
        </div>

        {/* Responsive viewport controllers */}
        <div className="hidden sm:flex items-center bg-zinc-900/60 p-0.5 rounded-lg border border-zinc-800">
          <button
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded-md transition-colors ${
              viewport === 'desktop' ? 'bg-zinc-850 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Desktop View"
          >
            <Laptop className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded-md transition-colors ${
              viewport === 'tablet' ? 'bg-zinc-850 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Tablet View"
          >
            <TabletIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded-md transition-colors ${
              viewport === 'mobile' ? 'bg-zinc-850 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title="Mobile View"
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Theme and exit control */}
        <div className="flex items-center space-x-2">
          {/* Preview dark/light mode toggle */}
          <button
            onClick={() => setPreviewTheme(t => t === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Toggle theme in preview"
          >
            {previewTheme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-400" />}
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 text-zinc-400 hover:text-white transition-colors"
            title="Close Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Preview Container with Viewport centering */}
      <div className="flex-1 flex items-center justify-center p-4 bg-zinc-950/40 overflow-hidden">
        
        {/* The mock site structure */}
        <div className={`transition-all duration-300 ${viewportWidth} flex flex-col md:flex-row bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 overflow-hidden ${previewTheme === 'dark' ? 'dark' : ''}`}>
          
          {/* Site Sidebar (Collapsible in mobile, sidebar in tablet/desktop) */}
          <aside className="w-full md:w-60 bg-zinc-100 dark:bg-zinc-900/40 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-900 shrink-0 flex flex-col h-full md:max-h-none max-h-[150px]">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-900 flex items-center justify-between">
              <span className="font-extrabold text-xs tracking-wider text-violet-500 uppercase">Index</span>
            </div>
            
            {/* Search filter */}
            <div className="p-3 border-b border-zinc-200 dark:border-zinc-900/60">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Filter content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-zinc-200/50 dark:bg-zinc-950/60 border border-zinc-300 dark:border-zinc-850 rounded-lg px-2.5 py-1.5 pl-8 text-xs focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-zinc-200"
                />
              </div>
            </div>

            {/* Navigation Scroller */}
            <nav className="flex-1 overflow-y-auto p-3.5">
              <ul className="space-y-1">
                {filteredSections.map((sec) => (
                  <li key={sec.id}>
                    <a
                      href={`#sec-${sec.id}`}
                      onClick={(e) => handleLinkClick(e, sec.id)}
                      className="block px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-900 hover:text-zinc-950 dark:hover:text-white transition-all select-none truncate"
                    >
                      {sec.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Main Site Content Scroller */}
          <main className="flex-1 overflow-y-auto px-6 py-8 md:px-10 select-text bg-white dark:bg-zinc-950">
            <header className="mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-900">
              <span className="text-[10px] font-bold tracking-wider text-violet-500 uppercase">Tutorial Workspace</span>
              <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-white mt-1.5 mb-3">{tutorial.title}</h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-2xl">{tutorial.description || 'No description provided.'}</p>
            </header>

            <article className="space-y-6">
              {tutorial.sections.length === 0 ? (
                <div className="text-center py-12 select-none text-xs text-zinc-400">
                  Add sections and blocks in the editor to see them here!
                </div>
              ) : (
                tutorial.sections.map((section) => (
                  <section 
                    key={section.id}
                    id={`preview-sec-${section.id}`}
                    className="py-6 border-b border-zinc-200 dark:border-zinc-900/60 last:border-0 scroll-mt-6"
                  >
                    <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white mb-3.5 flex items-center">
                      <span className="text-zinc-300 dark:text-zinc-700 mr-2 select-none">#</span>
                      {section.title}
                    </h2>
                    
                    <div className="space-y-4">
                      {section.blocks.map((block) => {
                        switch (block.type) {
                          
                          // Text Block
                          case 'text':
                            return (
                              <div key={block.id} className="prose dark:prose-invert max-w-none">
                                {renderTextContent(block.content)}
                              </div>
                            );

                          // Note Callout Block
                          case 'note': {
                            const config = {
                              info: {
                                border: 'border-l-4 border-blue-500 bg-blue-500/5 dark:bg-blue-500/5',
                                textColor: 'text-blue-900 dark:text-blue-300',
                                badgeColor: 'text-blue-600 dark:text-blue-400',
                                label: 'Info'
                              },
                              warning: {
                                border: 'border-l-4 border-amber-500 bg-amber-500/5 dark:bg-amber-500/5',
                                textColor: 'text-amber-900 dark:text-amber-300',
                                badgeColor: 'text-amber-600 dark:text-amber-400',
                                label: 'Warning'
                              },
                              success: {
                                border: 'border-l-4 border-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/5',
                                textColor: 'text-emerald-900 dark:text-emerald-300',
                                badgeColor: 'text-emerald-600 dark:text-emerald-400',
                                label: 'Success'
                              },
                              error: {
                                border: 'border-l-4 border-rose-500 bg-rose-500/5 dark:bg-rose-500/5',
                                textColor: 'text-rose-900 dark:text-rose-300',
                                badgeColor: 'text-rose-600 dark:text-rose-400',
                                label: 'Error'
                              },
                              tip: {
                                border: 'border-l-4 border-violet-500 bg-violet-500/5 dark:bg-violet-500/5',
                                textColor: 'text-violet-900 dark:text-violet-300',
                                badgeColor: 'text-violet-600 dark:text-violet-400',
                                label: 'Tip'
                              }
                            }[block.noteType];

                            return (
                              <div key={block.id} className={`p-4 rounded-r-xl ${config.border} my-4`}>
                                <div className="flex items-center space-x-2 mb-1.5">
                                  <span className={`text-[10px] font-bold uppercase tracking-wider ${config.badgeColor}`}>
                                    {block.title || config.label}
                                  </span>
                                </div>
                                <p className={`text-xs leading-relaxed ${config.textColor} whitespace-pre-wrap`}>
                                  {block.content}
                                </p>
                              </div>
                            );
                          }

                          // Code Snippet Block
                          case 'code':
                            return (
                              <div key={block.id} className="relative rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-zinc-100 font-mono text-xs overflow-hidden shadow-sm my-4">
                                <div className="flex items-center justify-between px-3.5 py-1.5 bg-zinc-900/60 border-b border-zinc-800 select-none">
                                  <span className="text-[10px] font-bold text-zinc-500 uppercase">{block.language}</span>
                                  <button
                                    onClick={() => handleCopy(block.code, block.id)}
                                    className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors"
                                  >
                                    {copiedBlockId === block.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                                <pre className="p-3.5 overflow-x-auto"><code>{block.code}</code></pre>
                              </div>
                            );

                          // Terminal Prompt Block
                          case 'terminal':
                            return (
                              <div key={block.id} className="rounded-xl border border-zinc-300 dark:border-zinc-850 bg-black font-mono text-xs overflow-hidden shadow-md my-4">
                                <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900 border-b border-zinc-800 dark:border-zinc-900 select-none">
                                  <div className="flex space-x-1.5">
                                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 block"></span>
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block"></span>
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
                                  </div>
                                  <span className="text-[10px] text-zinc-500 font-bold">Console</span>
                                  <button
                                    onClick={() => handleCopy(block.command, block.id)}
                                    className="p-1 hover:bg-zinc-800 text-zinc-500 hover:text-white rounded transition-colors"
                                  >
                                    {copiedBlockId === block.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                                <div className="p-3.5 space-y-1.5">
                                  <div className="flex items-start space-x-2">
                                    <span className="text-violet-500 font-bold select-none">$</span>
                                    <span className="text-zinc-100 flex-1">{block.command}</span>
                                  </div>
                                  {block.output && (
                                    <pre className="text-zinc-400 pl-4 whitespace-pre-wrap leading-relaxed select-text">{block.output}</pre>
                                  )}
                                </div>
                              </div>
                            );
                          
                          default:
                            return null;
                        }
                      })}
                    </div>
                  </section>
                ))
              )}
            </article>

            <footer className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-900 text-center text-[10px] text-zinc-400 select-none pb-8">
              Generated with TutorialForge. Static standalone HTML.
            </footer>
          </main>

        </div>
      </div>
    </div>
  );
}
