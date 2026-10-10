import { ToolItem, ToolsDataset, ToolsDatasetMetadata, FullToolsProject } from '../types';

const DB_NAME = 'tutorialforge_tools_db';
const DB_VERSION = 1;
const STORE_NAME = 'tools_dataset_contents';
const METADATA_KEY = 'toolsdb_datasets_metadata';

export const SEED_TOOLS: ToolItem[] = [
  {
    id: 'example-json-formatter',
    name: 'JSON Formatter',
    description: 'Format, validate, and inspect JSON data with readable indentation.',
    topic: 'Development',
    ranking: 8,
    tags: ['json', 'formatter', 'developer'],
    notes: 'Example record. Replace or extend this dataset using JSONDB Builder.',
    link: 'https://jsonformatter.org/',
    fields: {
      input_types: ['JSON', 'Text'],
      features: ['Format', 'Validate', 'Minify'],
      offline: false,
      pricing: 'free',
      platforms: ['web']
    }
  },
  {
    id: 'example-regex',
    name: 'Regex101',
    description: 'Test regular expressions, inspect matches, and debug pattern behavior.',
    topic: 'Development',
    ranking: 9,
    tags: ['regex', 'testing', 'developer'],
    notes: 'Useful for testing regular expression patterns.',
    link: 'https://regex101.com/',
    fields: {
      input_types: ['Text', 'Pattern'],
      features: ['Match testing', 'Explanation', 'Code generation'],
      offline: false,
      pricing: 'freemium',
      platforms: ['web']
    }
  },
  {
    id: 'example-photopea',
    name: 'Photopea',
    description: 'Browser-based image editor for raster graphics, layers, and common design formats.',
    topic: 'Design',
    ranking: 8,
    tags: ['image', 'design', 'editor'],
    notes: 'Runs in the browser and supports many common image formats.',
    link: 'https://www.photopea.com/',
    fields: {
      input_types: ['PSD', 'PNG', 'JPG', 'SVG'],
      features: ['Layers', 'Image editing', 'Export'],
      offline: false,
      pricing: 'freemium',
      platforms: ['web']
    }
  }
];

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('IndexedDB is only available in browser environments.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
}

export async function getToolsDatasetContent(id: string): Promise<ToolItem[]> {
  if (typeof window === 'undefined') return [];
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  } catch (err) {
    console.error('Failed to get tools dataset content from IndexedDB', err);
    return [];
  }
}

export async function saveToolsDatasetContent(id: string, tools: ToolItem[]): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(tools, id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (err) {
    console.error('Failed to save tools dataset content to IndexedDB', err);
  }
}

export async function deleteToolsDatasetContent(id: string): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (err) {
    console.error('Failed to delete tools dataset content from IndexedDB', err);
  }
}

export function getToolsDatasetsList(): ToolsDatasetMetadata[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(METADATA_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveToolsDatasetsList(list: ToolsDatasetMetadata[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(METADATA_KEY, JSON.stringify(list));
}
