import { esc, icon, imgTag } from '../utils.js';
import { artistName } from '../data/index.js';
import { CATEGORY_RU } from '../data/index.js';

export function artCard(art, { index = 0, eager = false } = {}) {
  return `
    <article class="art-card reveal" style="--d:${Math.min(index, 8) * 0.06}s" data-id="${esc(art.id)}">
      <div class="art-card__media media">
        ${imgTag(art.img, { alt: `${art.title} — ${artistName(art.artistId)}`, size: 960, eager })}
        <span class="art-card__hover-label">${icon('eye')} Смотреть экспонат</span>
      </div>
      <div class="art-card__body">
        <div class="art-card__meta">
          <span>${esc(art.year)}</span>
          ${art.category ? `<span class="tag" title="${esc(CATEGORY_RU[art.category] || '')}">${esc(art.category)}</span>` : `<span class="tag">Живопись</span>`}
        </div>
        <h3 class="art-card__title">${esc(art.title)}</h3>
        <a class="art-card__artist" href="#/artist/${esc(art.artistId)}">${esc(artistName(art.artistId))}</a>
        <p class="art-card__desc">${esc(art.short)}</p>
        <div class="art-card__actions">
          <a class="btn btn--sm art-card__link" href="#/artwork/${esc(art.id)}" aria-label="Подробнее: ${esc(art.title)}">Подробнее ${icon('arrow-right')}</a>
        </div>
      </div>
    </article>`;
}
