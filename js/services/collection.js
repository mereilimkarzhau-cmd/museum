// "Моя выставка" — the visitor's personal collection, persisted in localStorage.
import { getArtwork } from '../data/index.js';

const KEY = 'artverse-collection';
const DEFAULT_TITLE = 'Моя выставка';

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.items)) {
      return {
        title: typeof raw.title === 'string' ? raw.title : DEFAULT_TITLE,
        items: raw.items.filter((id, i, arr) => getArtwork(id) && arr.indexOf(id) === i),
        created: Boolean(raw.created),
        updatedAt: raw.updatedAt || null,
      };
    }
  } catch { /* corrupted or unavailable storage */ }
  return { title: DEFAULT_TITLE, items: [], created: false, updatedAt: null };
}

let state = read();

function write(patch = {}) {
  state = { ...state, ...patch, updatedAt: new Date().toISOString() };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore quota errors */ }
  window.dispatchEvent(new CustomEvent('collection:change', { detail: state }));
  return state;
}

export const getCollection = () => state;
export const isInCollection = (id) => state.items.includes(id);

export function addToCollection(id) {
  if (!getArtwork(id) || isInCollection(id)) return false;
  write({ items: [...state.items, id] });
  return true;
}

export function removeFromCollection(id) {
  if (!isInCollection(id)) return false;
  const items = state.items.filter((x) => x !== id);
  write({ items, created: state.created && items.length > 0 });
  return true;
}

export function toggleInCollection(id) {
  return isInCollection(id) ? (removeFromCollection(id), false) : (addToCollection(id), true);
}

export function moveInCollection(id, delta) {
  const items = [...state.items];
  const from = items.indexOf(id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= items.length) return;
  items.splice(to, 0, items.splice(from, 1)[0]);
  write({ items });
}

export function reorderCollection(ids) {
  const valid = ids.filter((id) => state.items.includes(id));
  if (valid.length === state.items.length) write({ items: valid });
}

export function setCollectionTitle(title) {
  write({ title: String(title).slice(0, 80) });
}

export function markCreated(flag = true) {
  write({ created: flag });
}

export function clearCollection() {
  write({ items: [], created: false });
}

// Keep several tabs in sync.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = read();
    window.dispatchEvent(new CustomEvent('collection:change', { detail: state }));
  }
});
