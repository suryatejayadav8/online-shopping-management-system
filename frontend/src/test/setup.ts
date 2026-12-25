import '@testing-library/jest-dom';
import { vi } from 'vitest';

const storageMap = new Map<string, string>();
const memoryStorage: Storage = {
  get length() {
    return storageMap.size;
  },
  clear() {
    storageMap.clear();
  },
  getItem(key: string) {
    return storageMap.get(key) ?? null;
  },
  key(index: number) {
    return Array.from(storageMap.keys())[index] ?? null;
  },
  removeItem(key: string) {
    storageMap.delete(key);
  },
  setItem(key: string, value: string) {
    storageMap.set(key, String(value));
  },
};

Object.defineProperty(globalThis, 'localStorage', { value: memoryStorage, writable: true });
Object.defineProperty(window, 'localStorage', { value: memoryStorage, writable: true });
Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true });
