'use client';

import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import Builder from '@/components/Builder';
import Preview from '@/components/Preview';
import { Category, Tutorial, TutorialMetadata, TutorialSection } from '@/types';
import { 
  getCategories, 
  saveCategories, 
  getTutorialsList, 
  saveTutorialsList, 
  getTutorialContent, 
  saveTutorialContent, 
  deleteTutorialContent 
} from '@/utils/db';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tutorials, setTutorials] = useState<TutorialMetadata[]>([]);
  const [activeTutorialId, setActiveTutorialId] = useState<string | null>(null);
  const [activeTutorial, setActiveTutorial] = useState<Tutorial | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(true);

  // Auto-save debouncer reference
  const saveTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});

  // Client-side hydration safety
  useEffect(() => {
    setMounted(true);
    
    // Load categories and metadata list
    const loadedCategories = getCategories();
    const loadedMetadata = getTutorialsList();
    
    setCategories(loadedCategories);
    setTutorials(loadedMetadata);
    
    // If no tutorials exist, seed the Getting Started guide!
    if (loadedMetadata.length === 0 && loadedCategories.length > 0) {
      seedWelcomeTutorial(loadedCategories[0].id);
    } else {
      setLoading(false);
      // Auto-select first tutorial if available
      if (loadedMetadata.length > 0) {
        handleSelectTutorial(loadedMetadata[0].id);
      }
    }
  }, []);

  // Cleanup auto-save timers
  useEffect(() => {
    return () => {
      // Clear all active save timeouts on unmount
      Object.values(saveTimeoutRef.current).forEach(clearTimeout);
    };
  }, []);

  // Seed default welcome tutorial
  const seedWelcomeTutorial = async (defaultCatId: string) => {
    const welcomeId = 'welcome-guide';
    const metadata: TutorialMetadata = {
      id: welcomeId,
      title: 'Getting Started with TutorialForge',
      description: 'A comprehensive welcome guide showing you how to build rich documentation, callout notes, copyable code snippets, and terminal prompts.',
      category: defaultCatId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isDraft: true
    };

    const sections: TutorialSection[] = [
      {
        id: 'sec-intro',
        title: 'Introduction to TutorialForge',
        blocks: [
          {
            id: 'blk-welcome-text',
            type: 'text',
            content: 'Welcome to **TutorialForge**! This is an offline-first visual editor designed to let you construct beautifully styled programming guides, manuals, and documentation websites.\n\nEverything you create is saved automatically in your browser\'s local storage and IndexedDB. You can build tutorials offline, rearrange chapters, and export them as production-ready single-file static HTML websites, raw Markdown files, or JSON project backups.'
          },
          {
            id: 'blk-welcome-note-1',
            type: 'note',
            noteType: 'success',
            title: 'NO SERVER DEPENDENCY',
            content: 'TutorialForge operates 100% in the client! There are no backend database servers, no login forms, and no cloud trackers. Your content never leaves your device unless you export it.'
          }
        ]
      },
      {
        id: 'sec-markdown-callouts',
        title: 'Formatting and Custom Callouts',
        blocks: [
          {
            id: 'blk-formatting-text',
            type: 'text',
            content: 'You can write standard HTML tags or basic Markdown formatting inside **Text Blocks**:\n\n- Write double asterisks for **bold text**\n- Use hyphens for bullet lists\n- Use anchors like `[Google](https://google.com)` for links\n\nFor warnings, suggestions, tips, or errors, use **Note Blocks**:'
          },
          {
            id: 'blk-note-tip',
            type: 'note',
            noteType: 'tip',
            title: 'PRO TIP: RESPONSIVE CHECKING',
            content: 'Try clicking the "Live Preview" button in the header toolbar! It will open an interactive viewport simulator where you can view how your generated website renders on Mobile, Tablet, or Desktop screens, complete with simulated dark and light theme toggles.'
          },
          {
            id: 'blk-note-warning',
            type: 'note',
            noteType: 'warning',
            title: 'STORAGE CLEARANCE WARNING',
            content: 'Because TutorialForge saves drafts inside browser IndexedDB storage, clearing your browser cookies/site data will delete your local drafts. Export your projects as JSON backup files to keep long-term copy archives on your drive.'
          }
        ]
      },
      {
        id: 'sec-code-terminal',
        title: 'Code Snippets and Terminal Consoles',
        blocks: [
          {
            id: 'blk-code-intro',
            type: 'text',
            content: 'TutorialForge makes code sharing elegant. Use **Code Blocks** to select syntax highlighting (JavaScript, Python, SQL, C++, etc.) with automatic copy-to-clipboard functionality, and **Terminal Blocks** to represent mock CLI logs:'
          },
          {
            id: 'blk-code-sample',
            type: 'code',
            language: 'typescript',
            code: 'import { exportToHTML } from \'@/utils/exporter\';\n\nfunction compileAndDeploy(tutorial: Tutorial) {\n  const htmlString = exportToHTML(tutorial);\n  console.log("Successfully generated standalone HTML website!");\n  return htmlString;\n}',
            showLineNumbers: true
          },
          {
            id: 'blk-terminal-sample',
            type: 'terminal',
            command: 'npm run export',
            output: '✓ Compile completed successfully.\n✓ Generated build saved: ./getting_started.html (45 KB)\n✓ Standalone documentation is ready to host offline.'
          }
        ]
      }
    ];

    // Write to DB
    const list = [metadata];
    saveTutorialsList(list);
    await saveTutorialContent(welcomeId, sections);

    setTutorials(list);
    setActiveTutorialId(welcomeId);
    setActiveTutorial({ ...metadata, sections });
    setLoading(false);
  };

  // Select a tutorial
  const handleSelectTutorial = async (id: string) => {
    const meta = tutorials.find(t => t.id === id);
    if (!meta) return;

    setActiveTutorialId(id);
    const sections = await getTutorialContent(id);
    setActiveTutorial({
      ...meta,
      sections
    });
  };

  // Create new tutorial
  const handleCreateTutorial = async (title: string, desc: string, categoryId: string) => {
    const newId = `tut-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newMetadata: TutorialMetadata = {
      id: newId,
      title,
      description: desc,
      category: categoryId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isDraft: true
    };

    const initialSection: TutorialSection = {
      id: `sec-${Date.now()}`,
      title: 'First Section',
      blocks: [
        {
          id: `blk-${Date.now()}`,
          type: 'text',
          content: 'Start writing your first section...'
        }
      ]
    };

    const updatedList = [newMetadata, ...tutorials];
    saveTutorialsList(updatedList);
    await saveTutorialContent(newId, [initialSection]);

    setTutorials(updatedList);
    setActiveTutorialId(newId);
    setActiveTutorial({
      ...newMetadata,
      sections: [initialSection]
    });
  };

  // Delete tutorial
  const handleDeleteTutorial = async (id: string) => {
    const updatedList = tutorials.filter(t => t.id !== id);
    saveTutorialsList(updatedList);
    await deleteTutorialContent(id);

    setTutorials(updatedList);
    if (activeTutorialId === id) {
      setActiveTutorialId(null);
      setActiveTutorial(null);
      
      // Auto-select next available tutorial if list is not empty
      if (updatedList.length > 0) {
        handleSelectTutorial(updatedList[0].id);
      }
    }
  };

  // Duplicate tutorial
  const handleDuplicateTutorial = async (id: string) => {
    const sourceMeta = tutorials.find(t => t.id === id);
    if (!sourceMeta) return;

    const sourceSections = await getTutorialContent(id);
    
    // Deep clone blocks to generate fresh IDs
    const clonedSections: TutorialSection[] = sourceSections.map(sec => ({
      ...sec,
      id: `sec-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      blocks: sec.blocks.map(blk => ({
        ...blk,
        id: `blk-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
      }))
    }));

    const newId = `tut-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const duplicatedMeta: TutorialMetadata = {
      ...sourceMeta,
      id: newId,
      title: `${sourceMeta.title} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isDraft: true
    };

    const updatedList = [duplicatedMeta, ...tutorials];
    saveTutorialsList(updatedList);
    await saveTutorialContent(newId, clonedSections);

    setTutorials(updatedList);
    setActiveTutorialId(newId);
    setActiveTutorial({
      ...duplicatedMeta,
      sections: clonedSections
    });
  };

  // Import JSON project
  const handleImportTutorial = async (importData: any) => {
    const newId = `tut-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const importedMeta: TutorialMetadata = {
      id: newId,
      title: importData.title || 'Imported Tutorial',
      description: importData.description || '',
      category: importData.category || (categories[0]?.id || 'cat-1'),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isDraft: importData.isDraft !== undefined ? importData.isDraft : true
    };

    // Keep imported structures but refresh IDs to guarantee uniqueness
    const importedSections: TutorialSection[] = (importData.sections || []).map((sec: any) => ({
      id: sec.id || `sec-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      title: sec.title || 'Untitled Section',
      blocks: (sec.blocks || []).map((blk: any) => ({
        ...blk,
        id: blk.id || `blk-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
      }))
    }));

    const updatedList = [importedMeta, ...tutorials];
    saveTutorialsList(updatedList);
    await saveTutorialContent(newId, importedSections);

    setTutorials(updatedList);
    setActiveTutorialId(newId);
    setActiveTutorial({
      ...importedMeta,
      sections: importedSections
    });
  };

  // Save changes from Builder
  const handleUpdateTutorial = (updated: Tutorial) => {
    // 1. Immediately update React state for UI responsiveness
    setActiveTutorial(updated);

    // 2. Immediately update metadata lists
    const updatedMeta: TutorialMetadata = {
      id: updated.id,
      title: updated.title,
      description: updated.description,
      category: updated.category,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
      isDraft: updated.isDraft
    };

    const updatedList = tutorials.map(t => t.id === updated.id ? updatedMeta : t);
    setTutorials(updatedList);
    saveTutorialsList(updatedList);

    // 3. Debounce saving block contents to IndexedDB (prevent lag during keystrokes)
    if (saveTimeoutRef.current[updated.id]) {
      clearTimeout(saveTimeoutRef.current[updated.id]);
    }

    saveTimeoutRef.current[updated.id] = setTimeout(async () => {
      await saveTutorialContent(updated.id, updated.sections);
      delete saveTimeoutRef.current[updated.id];
    }, 500);
  };

  // Category Operations
  const handleCreateCategory = (name: string, color: string) => {
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name,
      color
    };
    const updated = [...categories, newCategory];
    setCategories(updated);
    saveCategories(updated);
  };

  const handleDeleteCategory = (catId: string) => {
    const updated = categories.filter(c => c.id !== catId);
    setCategories(updated);
    saveCategories(updated);
  };

  if (!mounted) {
    return null; // Prevents SSR flash
  }

  return (
    <div className="flex flex-col md:flex-row flex-1 h-screen overflow-hidden bg-zinc-950 font-sans text-zinc-100">
      {loading ? (
        <div className="flex-1 flex items-center justify-center space-x-2">
          <Loader2 className="w-6 h-6 text-violet-500 animate-spin" />
          <span className="text-sm font-semibold text-zinc-400">Loading workspace database...</span>
        </div>
      ) : (
        <>
          {/* Left Navigation Sidebar */}
          <Sidebar
            categories={categories}
            tutorials={tutorials}
            activeTutorialId={activeTutorialId}
            onSelectTutorial={handleSelectTutorial}
            onCreateTutorial={handleCreateTutorial}
            onDeleteTutorial={handleDeleteTutorial}
            onDuplicateTutorial={handleDuplicateTutorial}
            onImportTutorial={handleImportTutorial}
            onCreateCategory={handleCreateCategory}
            onDeleteCategory={handleDeleteCategory}
          />

          {/* Core Block Workspace */}
          <Builder
            categories={categories}
            tutorial={activeTutorial}
            onUpdateTutorial={handleUpdateTutorial}
            onTogglePreview={() => setShowPreview(true)}
          />

          {/* Lightbox responsive preview modal */}
          {showPreview && activeTutorial && (
            <Preview
              tutorial={activeTutorial}
              onClose={() => setShowPreview(false)}
            />
          )}
        </>
      )}
    </div>
  );
}
