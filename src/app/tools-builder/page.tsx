'use client';

import React, { useState, useEffect, useRef } from 'react';
import ToolsSidebar from '@/components/ToolsSidebar';
import ToolsBuilder from '@/components/ToolsBuilder';
import ToolsPreview from '@/components/ToolsPreview';
import ToolsJSONModal from '@/components/ToolsJSONModal';
import ToolsExportModal from '@/components/ToolsExportModal';
import { ToolItem, ToolsDatasetMetadata } from '@/types';
import { 
  getToolsDatasetContent, 
  saveToolsDatasetContent, 
  getToolsDatasetsList, 
  saveToolsDatasetsList, 
  SEED_TOOLS 
} from '@/utils/toolsDb';
import { validateToolsJSON } from '@/utils/toolsExporter';
import { Loader2 } from 'lucide-react';

const DATASET_ID = 'tools-default-dataset';

export default function ToolsBuilderPage() {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [schemaVersion, setSchemaVersion] = useState<number>(1);
  const [datasetTitle, setDatasetTitle] = useState('Developer & Design Tools Dataset');

  // Modals status
  const [showPreview, setShowPreview] = useState(false);
  const [showJSONModal, setShowJSONModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Auto-save debouncer reference
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);

    async function loadDataset() {
      try {
        const stored = await getToolsDatasetContent(DATASET_ID);
        if (stored && stored.length > 0) {
          setTools(stored);
          setActiveToolId(stored[0].id);
        } else {
          // Seed with exact 3 items from user request!
          setTools(SEED_TOOLS);
          setActiveToolId(SEED_TOOLS[0].id);
          await saveToolsDatasetContent(DATASET_ID, SEED_TOOLS);

          const meta: ToolsDatasetMetadata = {
            id: DATASET_ID,
            title: 'Developer & Design Tools Dataset',
            description: 'Curated developer and design utilities adhering to JSONDB schema version 1.',
            schema_version: 1,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            toolsCount: SEED_TOOLS.length
          };
          saveToolsDatasetsList([meta]);
        }
      } catch (err) {
        console.error('Failed to initialize tools dataset', err);
        setTools(SEED_TOOLS);
        setActiveToolId(SEED_TOOLS[0].id);
      } finally {
        setLoading(false);
      }
    }

    loadDataset();
  }, []);

  // Cleanup auto-save on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Trigger debounced auto-save
  const triggerAutoSave = (updatedTools: ToolItem[]) => {
    setTools(updatedTools);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      await saveToolsDatasetContent(DATASET_ID, updatedTools);
      
      const metaList = getToolsDatasetsList();
      const existing = metaList.find(m => m.id === DATASET_ID);
      const updatedMeta: ToolsDatasetMetadata = {
        id: DATASET_ID,
        title: datasetTitle,
        description: 'Curated tools dataset',
        schema_version: schemaVersion,
        createdAt: existing?.createdAt || Date.now(),
        updatedAt: Date.now(),
        toolsCount: updatedTools.length
      };

      saveToolsDatasetsList([updatedMeta]);
    }, 400);
  };

  // Select active tool
  const handleSelectTool = (id: string) => {
    setActiveToolId(id);
  };

  // Create new tool
  const handleCreateTool = () => {
    const timestamp = Date.now();
    const newTool: ToolItem = {
      id: `tool-${timestamp}`,
      name: 'New Tool',
      description: 'Describe the tool, its core functionality, and use cases.',
      topic: 'Development',
      ranking: 8,
      tags: ['utility', 'developer'],
      notes: 'Added via JSONDB Builder.',
      link: 'https://',
      fields: {
        input_types: ['Text'],
        features: ['Inspect'],
        offline: false,
        pricing: 'free',
        platforms: ['web']
      }
    };

    const updated = [newTool, ...tools];
    triggerAutoSave(updated);
    setActiveToolId(newTool.id);
  };

  // Update selected tool
  const handleUpdateTool = (updatedTool: ToolItem) => {
    const updatedList = tools.map(t => t.id === updatedTool.id ? updatedTool : t);
    triggerAutoSave(updatedList);
  };

  // Update all tools (for reordering or batch actions)
  const handleUpdateAllTools = (newTools: ToolItem[]) => {
    triggerAutoSave(newTools);
  };

  // Delete tool
  const handleDeleteTool = (id: string) => {
    const updated = tools.filter(t => t.id !== id);
    triggerAutoSave(updated);

    if (activeToolId === id) {
      if (updated.length > 0) {
        setActiveToolId(updated[0].id);
      } else {
        setActiveToolId(null);
      }
    }
  };

  // Duplicate tool
  const handleDuplicateTool = (id: string) => {
    const source = tools.find(t => t.id === id);
    if (!source) return;

    const newId = `${source.id}-copy-${Math.random().toString(36).substring(2, 6)}`;
    const cloned: ToolItem = {
      ...source,
      id: newId,
      name: `${source.name} (Copy)`,
      fields: {
        ...source.fields,
        input_types: [...source.fields.input_types],
        features: [...source.fields.features],
        platforms: [...source.fields.platforms]
      },
      tags: [...source.tags]
    };

    const updated = [cloned, ...tools];
    triggerAutoSave(updated);
    setActiveToolId(newId);
  };

  // Import JSON string directly or from file upload
  const handleImportJSON = (jsonString: string) => {
    const res = validateToolsJSON(jsonString);
    if (!res.valid || !res.data) {
      alert(`Invalid JSON format:\n${res.errors.join('\n')}`);
      return;
    }

    setSchemaVersion(res.data.schema_version);
    triggerAutoSave(res.data.tools);
    if (res.data.tools.length > 0) {
      setActiveToolId(res.data.tools[0].id);
    }
    alert(`Successfully imported ${res.data.tools.length} tool records!`);
  };

  // Modal import handler
  const handleImportFromModal = (importedTools: ToolItem[], version: number) => {
    setSchemaVersion(version);
    triggerAutoSave(importedTools);
    if (importedTools.length > 0) {
      setActiveToolId(importedTools[0].id);
    }
  };

  const selectedTool = tools.find(t => t.id === activeToolId) || (tools.length > 0 ? tools[0] : null);

  if (!mounted) {
    return null;
  }

  return (
    <div className="flex flex-col md:flex-row flex-1 h-screen overflow-hidden bg-zinc-950 font-sans text-zinc-100">
      {loading ? (
        <div className="flex-1 flex items-center justify-center space-x-2">
          <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
          <span className="text-sm font-semibold text-zinc-400">Loading tools dataset...</span>
        </div>
      ) : (
        <>
          {/* Left Navigation Sidebar */}
          <ToolsSidebar
            tools={tools}
            activeToolId={activeToolId}
            onSelectTool={handleSelectTool}
            onCreateTool={handleCreateTool}
            onDeleteTool={handleDeleteTool}
            onDuplicateTool={handleDuplicateTool}
            onImportJSON={handleImportJSON}
            datasetTitle={datasetTitle}
            schemaVersion={schemaVersion}
          />

          {/* Core Tools Schema Editor Workspace */}
          <ToolsBuilder
            tools={tools}
            selectedTool={selectedTool}
            onUpdateTool={handleUpdateTool}
            onUpdateAllTools={handleUpdateAllTools}
            onSelectTool={handleSelectTool}
            onCreateTool={handleCreateTool}
            onDeleteTool={handleDeleteTool}
            onTogglePreview={() => setShowPreview(true)}
            onToggleJSONModal={() => setShowJSONModal(true)}
            onToggleExportModal={() => setShowExportModal(true)}
            datasetTitle={datasetTitle}
            schemaVersion={schemaVersion}
          />

          {/* Live Interactive Catalog Preview Modal */}
          {showPreview && (
            <ToolsPreview
              datasetTitle={datasetTitle}
              schemaVersion={schemaVersion}
              tools={tools}
              onClose={() => setShowPreview(false)}
            />
          )}

          {/* JSON Inspector & Importer Modal */}
          {showJSONModal && (
            <ToolsJSONModal
              tools={tools}
              schemaVersion={schemaVersion}
              onImportTools={handleImportFromModal}
              onClose={() => setShowJSONModal(false)}
            />
          )}

          {/* Multi-Format Dataset Export Modal */}
          {showExportModal && (
            <ToolsExportModal
              datasetTitle={datasetTitle}
              schemaVersion={schemaVersion}
              tools={tools}
              onClose={() => setShowExportModal(false)}
            />
          )}
        </>
      )}
    </div>
  );
}
