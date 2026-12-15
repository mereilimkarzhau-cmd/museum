// Heart buttons on artwork cards: add / remove from "Моя выставка" anywhere on the site.
import { $$, toast, refreshIcons } from '../utils.js';
import { getArtwork } from '../data/index.js';
import { toggleInCollection, isInCollection } from './collection.js';

function syncFavButtons() {
  $$('[data-fav]').forEach((btn) => {
    const added = isInCollection(btn.dataset.fav);
    btn.classList.toggle('is-added', added);
    btn.setAttribute('aria-pressed', String(added));
    btn.setAttribute('aria-label', added ? 'Убрать из моей выставки' : 'Добавить в мою выставку');
    btn.title = added ? 'В вашей выставке' : 'Добавить в мою выставку';
  });
}

export function initCollectionUI() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const art = getArtwork(btn.dataset.fav);
    if (!art) return;
    const added = toggleInCollection(art.id);
    btn.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 350 });
    toast(added ? `«${art.title}» — в вашей выставке` : `«${art.title}» удалена из выставки`, added ? 'heart' : 'trash-2');
  });
  window.addEventListener('collection:change', () => { syncFavButtons(); refreshIcons(); });
}
