const STORAGE_PREFIX = "taskflowspa";

const buildKey = (key) => `${STORAGE_PREFIX}:${key}`;

export function getStoredItem(key, fallback = null) {
  try {
    const rawValue = window.localStorage.getItem(buildKey(key));

    if (!rawValue) {
      return fallback;
    }

    return JSON.parse(rawValue);
  } catch (error) {
    console.warn(`No se pudo leer ${key} desde localStorage`, error);
    return fallback;
  }
}

export function setStoredItem(key, value) {
  window.localStorage.setItem(buildKey(key), JSON.stringify(value));
}

export function removeStoredItem(key) {
  window.localStorage.removeItem(buildKey(key));
}
