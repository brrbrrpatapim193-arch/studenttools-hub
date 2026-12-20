/** Safe, explicit browser-storage helpers. Never throws on blocked storage. */

export function storageGet(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function storageSet(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function storageRemove(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function storageHas(key) {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}
