// Completed test ids, saved in localStorage. Storage can be missing or blocked
// (private windows, disabled site data), so every access is wrapped.

const KEY = 'sharkovsky-escape-room:completed';

export function loadProgress(validIds) {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids.filter((id) => validIds.includes(id)) : [];
  } catch {
    return [];
  }
}

export function saveProgress(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Not fatal: the game still works, progress just won't survive a reload.
  }
}
