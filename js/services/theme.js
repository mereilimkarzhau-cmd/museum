// Light / dark theme with persistence in localStorage.
const KEY = 'artverse-theme';

function stored() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function getTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme, { persist = true } = {}) {
  const value = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', value === 'light' ? '#f7f3ec' : '#0b0b0c');
  if (persist) { try { localStorage.setItem(KEY, value); } catch { /* storage unavailable */ } }
  window.dispatchEvent(new CustomEvent('theme:change', { detail: value }));
}

export function toggleTheme() {
  applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function initTheme() {
  const saved = stored();
  if (saved === 'light' || saved === 'dark') applyTheme(saved, { persist: false });
  else applyTheme(window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark', { persist: false });
}
