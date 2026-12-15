// Shared logic for both virtual halls: search, filter chips, sorting, URL sync.
import { $, $$, esc, icon, normalize, plural, debounce, refreshIcons, observeReveal } from '../utils.js';
import { artistName } from '../data/index.js';
import { replaceQuery } from '../router.js';
import { artCard } from './card.js';

const SORTS = [
  { id: 'default', label: 'Порядок экспозиции' },
  { id: 'year-asc', label: 'Сначала ранние' },
  { id: 'year-desc', label: 'Сначала новые' },
  { id: 'title', label: 'По названию (А–Я)' },
];

/**
 * config: {
 *   works, filterKey ('artist' | 'cat'), filterLabel, filters: [{ id, label }], getFilterValue(work),
 *   hero: { eyebrow, title, lead, crumb }, searchPlaceholder
 * }
 */
export function hallRender(config, { query }) {
  const active = query.get(config.filterKey) || 'all';
  const q = query.get('q') || '';
  const sort = query.get('sort') || 'default';
  const counts = config.works.reduce((acc, w) => { const k = config.getFilterValue(w); acc[k] = (acc[k] || 0) + 1; return acc; }, {});

  return `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Навигация"><a href="#/">Главная</a>${icon('chevron-right')}<span>${esc(config.hero.crumb)}</span></nav>
        <span class="eyebrow" style="margin-top:1.4rem">${esc(config.hero.eyebrow)}</span>
        <h1>${config.hero.title}</h1>
        <p class="lead">${esc(config.hero.lead)}</p>
      </div>
    </section>

    <section class="hall">
      <div class="hall-toolbar">
        <div class="container hall-toolbar__inner">
          <label class="search">
            ${icon('search')}
            <span class="visually-hidden">Поиск по залу</span>
            <input type="search" id="hall-search" value="${esc(q)}" placeholder="${esc(config.searchPlaceholder)}" autocomplete="off">
            <button type="button" class="search__clear" id="hall-clear" aria-label="Очистить поиск"${q ? '' : ' hidden'}>${icon('x')}</button>
          </label>
          <label class="select">
            <span class="visually-hidden">Сортировка</span>
            ${icon('arrow-up-down')}
            <select id="hall-sort">${SORTS.map((s) => `<option value="${s.id}"${s.id === sort ? ' selected' : ''}>${s.label}</option>`).join('')}</select>
          </label>
        </div>
      </div>

      <div class="container">
        <div class="filters" role="group" aria-label="${esc(config.filterLabel)}">
          <span class="filters__label">${icon('sliders-horizontal')} ${esc(config.filterLabel)}:</span>
          <button type="button" class="chip${active === 'all' ? ' is-active' : ''}" data-filter="all" aria-pressed="${active === 'all'}">Все <span class="chip__count">${config.works.length}</span></button>
          ${config.filters.filter((f) => counts[f.id]).map((f) => `
            <button type="button" class="chip${active === f.id ? ' is-active' : ''}" data-filter="${esc(f.id)}" aria-pressed="${active === f.id}">${esc(f.label)} <span class="chip__count">${counts[f.id]}</span></button>`).join('')}
        </div>
        <p class="hall__count" id="hall-count" aria-live="polite"></p>
        <div class="card-grid" id="hall-grid"></div>
      </div>
    </section>`;
}

export function hallMount(config, root, { query }) {
  const state = {
    filter: query.get(config.filterKey) || 'all',
    q: query.get('q') || '',
    sort: query.get('sort') || 'default',
  };
  if (state.filter !== 'all' && !config.filters.some((f) => f.id === state.filter)) state.filter = 'all';

  const grid = $('#hall-grid', root);
  const count = $('#hall-count', root);
  const search = $('#hall-search', root);
  const clear = $('#hall-clear', root);
  const sortSel = $('#hall-sort', root);

  function results() {
    const needle = normalize(state.q);
    let list = config.works.filter((w) => {
      if (state.filter !== 'all' && config.getFilterValue(w) !== state.filter) return false;
      if (!needle) return true;
      const hay = normalize([w.title, w.original, artistName(w.artistId), w.year, w.short, w.category, w.technique, w.location].join(' '));
      return needle.split(/\s+/).every((part) => hay.includes(part));
    });
    if (state.sort === 'year-asc') list = [...list].sort((a, b) => a.yearSort - b.yearSort);
    if (state.sort === 'year-desc') list = [...list].sort((a, b) => b.yearSort - a.yearSort);
    if (state.sort === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    return list;
  }

  function draw() {
    const list = results();
    count.innerHTML = `Найдено: <strong>${list.length}</strong> ${plural(list.length, ['произведение', 'произведения', 'произведений'])}${state.q ? ` по запросу «${esc(state.q)}»` : ''}`;
    grid.innerHTML = list.length
      ? list.map((w, i) => artCard(w, { index: i })).join('')
      : `<div class="empty" style="grid-column:1/-1">${icon('search-x')}<h3>Ничего не найдено</h3><p>Попробуйте изменить запрос или сбросить фильтры.</p><button type="button" class="btn btn--gold" id="hall-reset">${icon('rotate-ccw')} Сбросить фильтры</button></div>`;
    $$('.chip[data-filter]', root).forEach((c) => {
      const on = c.dataset.filter === state.filter;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
    clear.hidden = !state.q;
    replaceQuery({ [config.filterKey]: state.filter === 'all' ? '' : state.filter, q: state.q, sort: state.sort === 'default' ? '' : state.sort });
    refreshIcons();
    observeReveal(grid);
  }

  const onInput = debounce(() => { state.q = search.value.trim(); draw(); }, 180);
  search.addEventListener('input', onInput);
  search.addEventListener('keydown', (e) => { if (e.key === 'Escape') { search.value = ''; state.q = ''; draw(); } });
  clear.addEventListener('click', () => { search.value = ''; state.q = ''; draw(); search.focus(); });
  sortSel.addEventListener('change', () => { state.sort = sortSel.value; draw(); });
  const onClick = (e) => {
    const chip = e.target.closest('.chip[data-filter]');
    if (chip) { state.filter = chip.dataset.filter; draw(); return; }
    if (e.target.closest('#hall-reset')) {
      state.filter = 'all'; state.q = ''; state.sort = 'default';
      search.value = ''; sortSel.value = 'default';
      draw();
    }
  };
  root.addEventListener('click', onClick);

  draw();
  return () => root.removeEventListener('click', onClick);
}
