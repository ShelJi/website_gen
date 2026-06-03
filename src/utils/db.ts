import { Category, TutorialMetadata, TutorialSection } from '../types';

const DB_NAME = 'tutorialforge_db';
const DB_VERSION = 1;
const STORE_NAME = 'tutorial_contents';
const CATEGORIES_KEY = 'tutorialforge_categories';
const TUTORIALS_KEY = 'tutorialforge_metadata';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Web Development', color: 'indigo' },
  { id: 'cat-2', name: 'Programming Languages', color: 'emerald' },
  { id: 'cat-3', name: 'DevOps & Tooling', color: 'amber' },
  { id: 'cat-4', name: 'Data Science & Databases', color: 'rose' }
];

// Open IndexedDB database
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

// Get rich tutorial sections content
export async function getTutorialContent(id: string): Promise<TutorialSection[]> {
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
    console.error('Failed to get tutorial content from IndexedDB', err);
    return [];
  }
}

// Save rich tutorial sections content
export async function saveTutorialContent(id: string, sections: TutorialSection[]): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(sections, id);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch (err) {
    console.error('Failed to save tutorial content to IndexedDB', err);
  }
}

// Delete tutorial content
export async function deleteTutorialContent(id: string): Promise<void> {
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
    console.error('Failed to delete tutorial content from IndexedDB', err);
  }
}

// LocalStorage Categories CRUD
export function getCategories(): Category[] {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  const data = localStorage.getItem(CATEGORIES_KEY);
  if (!data) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    return DEFAULT_CATEGORIES;
  }
  return JSON.parse(data);
}

export function saveCategories(categories: Category[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

// LocalStorage Tutorials list index
export function getTutorialsList(): TutorialMetadata[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(TUTORIALS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveTutorialsList(tutorials: TutorialMetadata[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TUTORIALS_KEY, JSON.stringify(tutorials));
}
