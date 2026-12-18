import { $, $$, esc, icon, imgTag, normalize, plural, debounce, refreshIcons, toast } from '../utils.js';
import { allArtworks, getArtwork, artistName } from '../data/index.js';
import {
  getCollection, addToCollection, removeFromCollection, moveInCollection, reorderCollection,
  setCollectionTitle, markCreated, clearCollection, isInCollection,
} from '../services/collection.js';

const HALLS = [
  { id: 'all', label: 'Все залы' },
  { id: 'painting', label: 'Живопись' },
  { id: 'digital', label: 'Цифровое' },
];

const countLabel = (n) => `${n} ${plural(n, ['произведение', 'произведения', 'произведений'])}`;

export function wallMarkup(state) {
  const works = state.items.map(getArtwork).filter(Boolean);
  if (!works.length) return '';
  const date = new Date(state.updatedAt || Date.now()).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  return `
    <div class="wall__plaque">
      <span class="eyebrow">Выставка посетителя ARTVERSE</span>
      <h2>${esc(state.title || 'Моя выставка')}</h2>
      <p class="muted">${countLabel(works.length)} · обновлено ${esc(date)}</p>
    </div>
    <div class="wall__room">
      ${works.map((w, i) => `
        <a class="wall__item" href="#/artwork/${w.id}" style="--i:${i}">
          <span class="wall__light" aria-hidden="true"></span>
          <span class="wall__frame media">${imgTag(w.img, { alt: w.title, size: 500 })}</span>
          <span class="wall__label"><strong>${esc(w.title)}</strong><span>${esc(artistName(w.artistId))}, ${esc(w.year)}</span></span>
        </a>`).join('')}
    </div>`;
}

export default {
  title: 'Моя выставка — конструктор · ARTVERSE',
  render() {
    const state = getCollection();
    return `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Навигация"><a href="#/">Главная</a>${icon('chevron-right')}<span>Моя выставка</span></nav>
          <span class="eyebrow" style="margin-top:1.4rem">Конструктор мини-выставки</span>
          <h1>Станьте <em class="serif">куратором</em></h1>
          <p class="lead">Выберите произведения из обоих залов, расставьте их в нужном порядке, дайте выставке название и нажмите «Создать мою выставку». Всё сохраняется в браузере и восстановится после перезагрузки.</p>
        </div>
      </section>

      <section class="builder container">
        <div class="panel panel--catalog">
          <div class="panel__head">
            <h2>${icon('library')} Доступные экспонаты</h2>
            <span class="muted" id="catalog-count"></span>
          </div>
          <div class="panel__tools">
            <label class="search search--sm">
              ${icon('search')}<span class="visually-hidden">Поиск экспонатов</span>
              <input type="search" id="catalog-search" placeholder="Найти произведение…" autocomplete="off">
            </label>
            <div class="seg" role="group" aria-label="Зал">
              ${HALLS.map((h, i) => `<button type="button" class="seg__btn${i === 0 ? ' is-active' : ''}" data-hall="${h.id}" aria-pressed="${i === 0}">${h.label}</button>`).join('')}
            </div>
          </div>
          <ul class="catalog" id="catalog"></ul>
        </div>

        <div class="panel panel--mine">
          <div class="panel__head">
            <h2>${icon('frame')} Моя выставка</h2>
            <span class="counter" id="mine-count" aria-live="polite">${countLabel(state.items.length)}</span>
          </div>
          <label class="field">
            <span>Название выставки</span>
            <input type="text" id="expo-title" maxlength="80" value="${esc(state.title)}" placeholder="Например: «Свет и тень»">
          </label>
          <p class="panel__hint">${icon('grip-vertical')} Перетаскивайте карточки или используйте стрелки, чтобы изменить порядок.</p>
          <ol class="mine" id="mine"></ol>
          <div class="panel__actions">
            <button type="button" class="btn btn--gold" id="create-expo">${icon('wand-sparkles')} Создать мою выставку</button>
            <button type="button" class="btn" id="share-expo">${icon('share-2')} Поделиться</button>
            <a class="btn" id="tour-expo" href="#/tour">${icon('headphones')} Экскурсия</a>
            <button type="button" class="btn" id="clear-expo">${icon('trash-2')} Очистить</button>
          </div>
        </div>
      </section>

      <section class="wall" id="wall" aria-live="polite"${state.created && state.items.length ? '' : ' hidden'}>
        <div class="container" id="wall-inner">${state.created ? wallMarkup(state) : ''}</div>
      </section>`;
  },

  mount(root) {
    const catalog = $('#catalog', root);
    const mine = $('#mine', root);
    const search = $('#catalog-search', root);
    const titleInput = $('#expo-title', root);
    const wall = $('#wall', root);
    const wallInner = $('#wall-inner', root);
    let hall = 'all';
    let dragId = null;
    let confirmTimer = null;

    function drawCatalog() {
      const needle = normalize(search.value);
      const list = allArtworks.filter((a) => (hall === 'all' || a.hall === hall)
        && (!needle || normalize(`${a.title} ${artistName(a.artistId)} ${a.year} ${a.category || ''}`).includes(needle)));
      $('#catalog-count', root).textContent = countLabel(list.length);
      catalog.innerHTML = list.length ? list.map((a) => {
        const added = isInCollection(a.id);
        return `
          <li class="mini${added ? ' is-added' : ''}">
            <span class="mini__thumb media">${imgTag(a.img, { alt: '', size: 330 })}</span>
            <span class="mini__text"><strong>${esc(a.title)}</strong><span>${esc(artistName(a.artistId))} · ${esc(a.year)}</span></span>
            <button type="button" class="mini__btn" data-toggle="${a.id}" aria-label="${added ? 'Убрать' : 'Добавить'}: ${esc(a.title)}" title="${added ? 'Убрать из выставки' : 'Добавить в выставку'}">${icon(added ? 'check' : 'plus')}</button>
          </li>`;
      }).join('') : `<li class="catalog__empty">Ничего не найдено</li>`;
    }

    function drawMine() {
      const state = getCollection();
      $('#mine-count', root).textContent = countLabel(state.items.length);
      $('#create-expo', root).disabled = state.items.length === 0;
      $('#share-expo', root).disabled = state.items.length === 0;
      const clearBtn = $('#clear-expo', root);
      clearBtn.disabled = state.items.length === 0;
      clearBtn.dataset.confirm = '';
      clearBtn.classList.remove('is-confirm');
      clearBtn.innerHTML = `${icon('trash-2')} Очистить`;
      mine.innerHTML = state.items.length ? state.items.map((id, i) => {
        const a = getArtwork(id);
        return `
          <li class="mine__item" draggable="true" data-id="${id}">
            <span class="mine__grip" aria-hidden="true">${icon('grip-vertical')}</span>
            <span class="mine__num">${String(i + 1).padStart(2, '0')}</span>
            <span class="mini__thumb media">${imgTag(a.img, { alt: '', size: 330 })}</span>
            <span class="mini__text"><a href="#/artwork/${a.id}"><strong>${esc(a.title)}</strong></a><span>${esc(artistName(a.artistId))}</span></span>
            <span class="mine__ctrl">
              <button type="button" data-move="-1" data-id="${id}" aria-label="Переместить выше"${i === 0 ? ' disabled' : ''}>${icon('arrow-up')}</button>
              <button type="button" data-move="1" data-id="${id}" aria-label="Переместить ниже"${i === state.items.length - 1 ? ' disabled' : ''}>${icon('arrow-down')}</button>
              <button type="button" data-remove="${id}" aria-label="Удалить из выставки">${icon('x')}</button>
            </span>
          </li>`;
      }).join('') : `<li class="mine__empty">${icon('image-plus')}<p>Пока здесь пусто. Добавьте произведения из списка слева или нажмите сердечко на любой карточке в залах музея.</p></li>`;
    }

    function drawWall() {
      const state = getCollection();
      const show = state.created && state.items.length > 0;
      wall.hidden = !show;
      wallInner.innerHTML = show ? wallMarkup(state) : '';
    }

    function drawAll() { drawCatalog(); drawMine(); drawWall(); refreshIcons(); }

    const onClick = (e) => {
      const t = e.target;
      const toggle = t.closest('[data-toggle]');
      if (toggle) {
        const id = toggle.dataset.toggle;
        if (isInCollection(id)) removeFromCollection(id); else addToCollection(id);
        return;
      }
      const move = t.closest('[data-move]');
      if (move) { moveInCollection(move.dataset.id, Number(move.dataset.move)); return; }
      const rem = t.closest('[data-remove]');
      if (rem) {
        const a = getArtwork(rem.dataset.remove);
        removeFromCollection(rem.dataset.remove);
        toast(`«${a.title}» удалена из выставки`, 'trash-2');
        return;
      }
      const seg = t.closest('[data-hall]');
      if (seg) {
        hall = seg.dataset.hall;
        $$('[data-hall]', root).forEach((b) => { const on = b === seg; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
        drawCatalog(); refreshIcons();
        return;
      }
      if (t.closest('#create-expo')) {
        setCollectionTitle(titleInput.value.trim() || 'Моя выставка');
        markCreated(true);
        toast('Выставка создана и сохранена', 'sparkles');
        requestAnimationFrame(() => wall.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        return;
      }
      if (t.closest('#share-expo')) {
        const state = getCollection();
        const q = new URLSearchParams({ t: state.title || 'Моя выставка', w: state.items.join(',') });
        const url = `${location.origin}${location.pathname}#/expo?${q}`;
        if (navigator.share) {
          navigator.share({ title: state.title, url }).catch(() => {});
        } else {
          navigator.clipboard.writeText(url)
            .then(() => toast('Ссылка на выставку скопирована', 'link'))
            .catch(() => prompt('Скопируйте ссылку:', url));
        }
        return;
      }
      const clearBtn = t.closest('#clear-expo');
      if (clearBtn) {
        if (clearBtn.dataset.confirm === '1') {
          clearTimeout(confirmTimer);
          clearCollection();
          toast('Выставка очищена', 'trash-2');
          return;
        }
        clearBtn.dataset.confirm = '1';
        clearBtn.classList.add('is-confirm');
        clearBtn.innerHTML = `${icon('triangle-alert')} Точно очистить?`;
        refreshIcons();
        confirmTimer = setTimeout(() => {
          clearBtn.dataset.confirm = '';
          clearBtn.classList.remove('is-confirm');
          clearBtn.innerHTML = `${icon('trash-2')} Очистить`;
          refreshIcons();
        }, 3000);
      }
    };

    // Drag & drop reordering.
    const onDragStart = (e) => {
      const li = e.target.closest('.mine__item');
      if (!li) return;
      dragId = li.dataset.id;
      li.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', dragId);
    };
    const onDragOver = (e) => {
      if (!dragId) return;
      e.preventDefault();
      const over = e.target.closest('.mine__item');
      const dragging = $('.mine__item.is-dragging', mine);
      if (!over || !dragging || over === dragging) return;
      const r = over.getBoundingClientRect();
      const after = e.clientY > r.top + r.height / 2;
      over.parentNode.insertBefore(dragging, after ? over.nextSibling : over);
    };
    const onDragEnd = () => {
      if (!dragId) return;
      dragId = null;
      reorderCollection($$('.mine__item', mine).map((li) => li.dataset.id));
    };

    const onTitle = debounce(() => setCollectionTitle(titleInput.value.trim() || 'Моя выставка'), 400);
    titleInput.addEventListener('input', onTitle);
    search.addEventListener('input', debounce(() => { drawCatalog(); refreshIcons(); }, 150));
    root.addEventListener('click', onClick);
    mine.addEventListener('dragstart', onDragStart);
    mine.addEventListener('dragover', onDragOver);
    mine.addEventListener('dragend', onDragEnd);
    mine.addEventListener('drop', (e) => e.preventDefault());
    window.addEventListener('collection:change', drawAll);

    drawAll();

    return () => {
      clearTimeout(confirmTimer);
      root.removeEventListener('click', onClick);
      window.removeEventListener('collection:change', drawAll);
    };
  },
};
