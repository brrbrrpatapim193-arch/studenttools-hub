/**
 * Node 26 exposes an experimental global `localStorage` getter that can make
 * Vitest's jsdom environment report `window.localStorage` as undefined.
 * Provide a standards-compatible in-memory Storage for tests when that happens.
 */
class MemoryStorage {
  constructor() {
    this.store = new Map();
  }
  get length() {
    return this.store.size;
  }
  key(index) {
    return Array.from(this.store.keys())[index] ?? null;
  }
  getItem(key) {
    return this.store.has(String(key)) ? this.store.get(String(key)) : null;
  }
  setItem(key, value) {
    this.store.set(String(key), String(value));
  }
  removeItem(key) {
    this.store.delete(String(key));
  }
  clear() {
    this.store.clear();
  }
}

if (typeof window !== 'undefined' && !window.localStorage) {
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    get() {
      if (!this.__memoryStorage) this.__memoryStorage = new MemoryStorage();
      return this.__memoryStorage;
    },
  });
}
