import { $, esc, icon, imgTag, toast, refreshIcons } from '../utils.js';
import { getArtwork, getArtist, worksByArtist, allArtworks } from '../data/index.js';
import { CATEGORY_RU } from '../data/index.js';
import { artCard } from '../components/card.js';
import { portraitMarkup } from '../components/portrait.js';
import { mountZoom } from '../components/zoom.js';
import { createAudioGuide, isSpeechSupported, hasRussianVoice } from '../services/audio-guide.js';
import { isInCollection, toggleInCollection } from '../services/collection.js';
import notFound from './not-found.js';

const HALL = {
  painting: { label: 'Зал №1 — Живопись', href: '#/hall/painting' },
  digital: { label: 'Зал №2 — Цифровое искусство', href: '#/hall/digital' },
};

function guideText(art, artist) {
  return [
    `${art.title}.`,
    `${artist ? artist.name : ''}, ${art.year}.`,
    art.short,
    'История создания.', art.history,
    'Интересные факты.', ...art.facts,
    'Исторический контекст.', art.context,
  ].join(' ');
}

function addButton(added) {
  return added
    ? `${icon('check')} <span>В моей выставке</span>`
    : `${icon('plus')} <span>Добавить в мою выставку</span>`;
}

export default {
  title({ params }) {
    const art = getArtwork(params.id);
    return art ? `${art.title} — ${getArtist(art.artistId)?.name || ''} · ARTVERSE` : 'Экспонат не найден — ARTVERSE';
  },

  render(ctx) {
    const art = getArtwork(ctx.params.id);
    if (!art) return notFound.render(ctx);
    const artist = getArtist(art.artistId);
    const hall = HALL[art.hall];
    const siblings = allArtworks.filter((a) => a.hall === art.hall);
    const idx = siblings.indexOf(art);
    const prev = siblings[(idx - 1 + siblings.length) % siblings.length];
    const next = siblings[(idx + 1) % siblings.length];
    const more = [
      ...worksByArtist(art.artistId).filter((a) => a.id !== art.id),
      ...siblings.filter((a) => a.artistId !== art.artistId && a.id !== art.id),
    ].slice(0, 4);
    const added = isInCollection(art.id);

    const meta = [
      ['Художник', artist ? `<a href="#/artist/${artist.id}">${esc(artist.name)}</a>` : '—'],
      ['Год создания', esc(art.year)],
      ['Категория', art.category ? `${esc(art.category)} <span class="muted">· ${esc(CATEGORY_RU[art.category] || '')}</span>` : ''],
      ['Материал и техника', esc(art.technique)],
      ['Размер', esc(art.size)],
      ['Где находится', esc(art.location)],
    ].filter(([, v]) => v);

    return `
      <article class="artwork" data-artwork="${esc(art.id)}">
        <div class="container artwork__top">
          <nav class="breadcrumbs" aria-label="Навигация">
            <a href="#/">Главная</a>${icon('chevron-right')}<a href="${hall.href}">${hall.label}</a>${icon('chevron-right')}<span>${esc(art.title)}</span>
          </nav>
        </div>

        <div class="container artwork__layout">
          <div class="artwork__viewer">
            <div class="zoom" id="zoom" tabindex="0" aria-label="Просмотр изображения с увеличением">
              <div class="zoom__stage media" data-zoom-stage>
                ${imgTag(art.img, { alt: `${art.title} — ${artist?.name || ''}`, size: 1920, eager: true })}
              </div>
              <div class="zoom__controls" role="toolbar" aria-label="Управление масштабом">
                <button class="icon-btn" type="button" data-zoom-action="out" aria-label="Уменьшить">${icon('zoom-out')}</button>
                <span class="zoom__level" data-zoom-level>100%</span>
                <button class="icon-btn" type="button" data-zoom-action="in" aria-label="Увеличить">${icon('zoom-in')}</button>
                <button class="icon-btn" type="button" data-zoom-action="reset" aria-label="Сбросить масштаб">${icon('rotate-ccw')}</button>
                <button class="icon-btn" type="button" data-zoom-action="fullscreen" aria-label="Во весь экран">${icon('maximize')}</button>
              </div>
              <p class="zoom__hint">${icon('mouse-pointer-2')} Колесо мыши или кнопки — масштаб, перетаскивание — перемещение, двойной клик — быстрый зум</p>
            </div>
          </div>

          <div class="artwork__info">
            <span class="eyebrow">${esc(hall.label)}</span>
            <h1 class="artwork__title">${esc(art.title)}</h1>
            ${art.original ? `<p class="artwork__original">${esc(art.original)}</p>` : ''}
            <p class="lead artwork__lead">${esc(art.short)}</p>

            <dl class="meta-list">
              ${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
            </dl>

            <div class="artwork__actions">
              <button type="button" class="btn btn--gold" id="guide-start">${icon('headphones')} Прослушать аудиогид</button>
              <button type="button" class="btn${added ? ' is-added' : ''}" id="collect-btn" aria-pressed="${added}">${addButton(added)}</button>
            </div>

            <div class="guide" id="guide" data-status="idle">
              <div class="guide__head">
                <span class="guide__icon">${icon('audio-lines')}</span>
                <div>
                  <p class="guide__title">Аудиогид</p>
                  <p class="guide__status" id="guide-status">Нажмите «Play», чтобы прослушать рассказ</p>
                </div>
              </div>
              <div class="guide__progress" aria-hidden="true"><span id="guide-bar"></span></div>
              <div class="guide__controls">
                <button type="button" class="guide__btn" data-guide="play" aria-label="Воспроизвести">${icon('play')}<span>Play</span></button>
                <button type="button" class="guide__btn" data-guide="pause" aria-label="Пауза">${icon('pause')}<span>Pause</span></button>
                <button type="button" class="guide__btn" data-guide="stop" aria-label="Остановить">${icon('square')}<span>Stop</span></button>
              </div>
              <p class="guide__note" id="guide-note" hidden></p>
            </div>

            ${artist ? `<a class="artist-link" href="#/artist/${artist.id}">
              ${portraitMarkup(artist, 'artist-link__img', 330)}
              <span><span class="muted">Страница художника</span><strong>${esc(artist.name)}</strong><span class="muted">${esc(artist.years)}</span></span>
              ${icon('arrow-right')}
            </a>` : ''}
          </div>
        </div>

        <div class="container artwork__story">
          <section class="story-block reveal">
            <span class="story-block__num">01</span>
            <h2>История создания</h2>
            <p>${esc(art.history)}</p>
          </section>
          <section class="story-block reveal">
            <span class="story-block__num">02</span>
            <h2>Интересные факты</h2>
            <ul class="facts">${art.facts.map((f) => `<li>${icon('sparkles')}<span>${esc(f)}</span></li>`).join('')}</ul>
          </section>
          <section class="story-block reveal">
            <span class="story-block__num">03</span>
            <h2>Исторический контекст</h2>
            <p>${esc(art.context)}</p>
          </section>
        </div>

        <div class="container artwork__pager">
          <a class="pager-link" href="#/artwork/${prev.id}">${icon('arrow-left')}<span><span class="muted">Предыдущий экспонат</span><strong>${esc(prev.title)}</strong></span></a>
          <a class="pager-link pager-link--next" href="#/artwork/${next.id}"><span><span class="muted">Следующий экспонат</span><strong>${esc(next.title)}</strong></span>${icon('arrow-right')}</a>
        </div>

        ${more.length ? `
        <section class="section section--tight">
          <div class="container">
            <div class="section-head reveal"><div><span class="eyebrow">Продолжить осмотр</span><h2>Смотрите также</h2></div></div>
            <div class="card-grid">${more.map((a, i) => artCard(a, { index: i })).join('')}</div>
          </div>
        </section>` : ''}
      </article>`;
  },

  mount(root, ctx) {
    const art = getArtwork(ctx.params.id);
    if (!art) return null;
    const artist = getArtist(art.artistId);
    const cleanupZoom = mountZoom($('#zoom', root));

    // --- Audio guide (Web Speech API) ---
    const guideEl = $('#guide', root);
    const statusEl = $('#guide-status', root);
    const bar = $('#guide-bar', root);
    const note = $('#guide-note', root);
    const STATUS = {
      idle: 'Остановлен. Нажмите «Play», чтобы начать сначала',
      playing: 'Воспроизведение…',
      paused: 'Пауза. Нажмите «Play», чтобы продолжить',
      ended: 'Рассказ завершён. Нажмите «Play», чтобы послушать ещё раз',
      error: 'Браузер не смог озвучить текст: проверьте, что в системе установлен голос для синтеза речи',
    };
    let guide = null;
    if (isSpeechSupported()) {
      guide = createAudioGuide(guideText(art, artist), ({ status, index, total }) => {
        guideEl.dataset.status = status;
        statusEl.textContent = status === 'playing' ? `Воспроизведение… фрагмент ${Math.min(index + 1, total)} из ${total}` : STATUS[status];
        bar.style.width = `${total ? (Math.min(index + (status === 'ended' ? 0 : 0.5), total) / total) * 100 : 0}%`;
        if (status === 'ended') bar.style.width = '100%';
        if (status === 'idle' || status === 'error') bar.style.width = '0%';
      });
      const checkVoice = () => {
        if (!hasRussianVoice()) {
          note.hidden = false;
          note.textContent = 'В вашем браузере не найден русский голос — текст будет прочитан голосом по умолчанию. Установите русский голос в настройках системы для лучшего звучания.';
        } else note.hidden = true;
      };
      setTimeout(checkVoice, 600);
    } else {
      guideEl.classList.add('is-unsupported');
      statusEl.textContent = 'Ваш браузер не поддерживает синтез речи (Web Speech API). Попробуйте Chrome, Edge или Safari.';
      root.querySelectorAll('[data-guide], #guide-start').forEach((b) => { b.disabled = true; });
    }

    // --- Add to "My exhibition" ---
    const collectBtn = $('#collect-btn', root);
    const syncCollect = () => {
      const added = isInCollection(art.id);
      collectBtn.classList.toggle('is-added', added);
      collectBtn.setAttribute('aria-pressed', String(added));
      collectBtn.innerHTML = addButton(added);
      refreshIcons();
    };

    const onClick = (e) => {
      const g = e.target.closest('[data-guide]');
      if (g && guide) {
        guide[g.dataset.guide]();
        return;
      }
      if (e.target.closest('#guide-start') && guide) {
        guide.play();
        guideEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      if (e.target.closest('#collect-btn')) {
        const added = toggleInCollection(art.id);
        syncCollect();
        toast(added ? `«${art.title}» добавлена в вашу выставку` : `«${art.title}» удалена из выставки`, added ? 'heart' : 'trash-2');
      }
    };
    root.addEventListener('click', onClick);
    window.addEventListener('collection:change', syncCollect);

    return () => {
      root.removeEventListener('click', onClick);
      window.removeEventListener('collection:change', syncCollect);
      cleanupZoom();
      guide?.stop();
    };
  },
};
