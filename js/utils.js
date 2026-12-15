// Small DOM / formatting helpers shared by every page.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESC[ch]);

export const icon = (name, cls = '') => `<i data-lucide="${name}"${cls ? ` class="${cls}"` : ''} aria-hidden="true"></i>`;

/** Replace <i data-lucide> placeholders with SVG icons (Lucide). */
export function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons({ attrs: { 'stroke-width': 1.7 } });
  }
}

/* ---------- Images ----------
   Artwork images come from Wikimedia Commons (public domain works) or from
   the local assets folder (original digital works made for ARTVERSE).
   `img.wm` is the Commons path "<h>/<hh>/<File_name.jpg>", `img.w` the original width. */
const WM_BASE = 'https://upload.wikimedia.org/wikipedia/commons/';
const STANDARD_WIDTHS = [330, 500, 960, 1280, 1920];

export function imageUrl(img, wanted = 960) {
  if (!img) return '';
  if (img.local) return img.local;
  const [h1, h2, ...rest] = img.wm.split('/');
  const file = rest.join('/');
  const enc = encodeURIComponent(file);
  const width = STANDARD_WIDTHS.filter((w) => w < (img.w || Infinity)).reduce((best, w) => (w <= wanted ? w : best), STANDARD_WIDTHS[0]);
  if (img.w && img.w <= wanted && img.w <= 2000) return `${WM_BASE}${h1}/${h2}/${enc}`;
  return `${WM_BASE}thumb/${h1}/${h2}/${enc}/${width}px-${enc}`;
}

/** Fallback used when the direct thumbnail fails: Commons resolves the file itself. */
export function imageFallback(img, wanted = 960) {
  if (!img || img.local) return '';
  const file = img.wm.split('/').slice(2).join('/');
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${wanted}`;
}

/** <img> markup with lazy loading and an automatic fallback chain. */
export function imgTag(img, { alt = '', size = 960, cls = '', eager = false } = {}) {
  const fb = imageFallback(img, size);
  return `<img src="${esc(imageUrl(img, size))}"${fb ? ` data-fb="${esc(fb)}"` : ''} alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`;
}

/** Wire the global image error handler once: try fallback, then show a styled placeholder. */
export function installImageFallback() {
  document.addEventListener('error', (event) => {
    const el = event.target;
    if (!(el instanceof HTMLImageElement)) return;
    if (el.dataset.fb && !el.dataset.fbUsed) {
      el.dataset.fbUsed = '1';
      el.src = el.dataset.fb;
      return;
    }
    const media = el.closest('.media');
    if (media) {
      media.dataset.alt = el.alt || 'Изображение недоступно';
      media.classList.add('media--failed');
    }
  }, true);
}

/* ---------- Text helpers ---------- */
export function plural(n, forms) {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

export const normalize = (s) => String(s ?? '').toLowerCase().replace(/ё/g, 'е').trim();

export function debounce(fn, ms = 200) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

/* ---------- Reveal-on-scroll ---------- */
let revealObserver;
export function observeReveal(root = document) {
  const items = $$('.reveal:not(.is-visible)', root);
  if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-visible')); return; }
  revealObserver ??= new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach((el) => revealObserver.observe(el));
}

/* ---------- Toasts ---------- */
export function toast(message, iconName = 'check') {
  const root = $('#toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${icon(iconName)}<span>${esc(message)}</span>`;
  root.append(el);
  refreshIcons();
  setTimeout(() => { el.classList.add('is-leaving'); el.addEventListener('animationend', () => el.remove(), { once: true }); }, 2600);
  while (root.children.length > 3) root.firstElementChild.remove();
}
