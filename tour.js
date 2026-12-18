// Аудиоэкскурсия: показывает работы из «Моей выставки» (или избранные) по очереди
// и читает о каждой аудиогидом, затем сама переходит к следующей.
import { $, esc, icon, imgTag, refreshIcons } from '../utils.js';
import { allArtworks, getArtwork, artistName } from '../data/index.js';
import { getCollection } from '../services/collection.js';
import { createAudioGuide, isSpeechSupported, stopAudioGuide } from '../services/audio-guide.js';

function tourWorks() {
  const mine = getCollection().items.map(getArtwork).filter(Boolean);
  if (mine.length) return { works: mine, source: getCollection().title || 'Моя выставка' };
  return { works: allArtworks.filter((a) => a.featured), source: 'Шедевры ARTVERSE' };
}

const speechText = (a) => `${a.title}. ${artistName(a.artistId)}, ${a.year}. ${a.short} ${a.history || ''}`;

export default {
  title: 'Аудиоэкскурсия · ARTVERSE',
  render() {
    const { source } = tourWorks();
    return `
      <section class="tour container">
        <div class="tour__head">
          <span class="eyebrow">Аудиоэкскурсия</span>
          <h1>${esc(source)}</h1>
          ${isSpeechSupported() ? '' : '<p class="muted">Ваш браузер не поддерживает озвучку — листайте работы кнопками.</p>'}
        </div>
        <div class="tour__stage" id="tour-stage"></div>
        <div class="tour__controls">
          <button type="button" class="icon-btn" data-tour="prev" aria-label="Предыдущая работа">${icon('skip-back')}</button>
          <button type="button" class="btn btn--gold" data-tour="play" id="tour-play">${icon('play')} Начать</button>
          <button type="button" class="icon-btn" data-tour="next" aria-label="Следующая работа">${icon('skip-forward')}</button>
        </div>
        <div class="quiz__bar"><span id="tour-progress"></span></div>
      </section>`;
  },
  mount(root) {
    const { works } = tourWorks();
    const stage = $('#tour-stage', root);
    const playBtn = $('#tour-play', root);
    const progress = $('#tour-progress', root);
    let i = 0;
    let guide = null;
    let autoplay = false;

    function setPlayLabel(playing) {
      playBtn.innerHTML = playing ? `${icon('pause')} Пауза` : `${icon('play')} ${autoplay ? 'Продолжить' : 'Начать'}`;
      refreshIcons();
    }

    function show(n) {
      if (guide) guide.stop();
      i = (n + works.length) % works.length;
      const a = works[i];
      stage.innerHTML = `
        <a class="tour__img media" href="#/artwork/${a.id}">${imgTag(a.img, { alt: a.title, size: 1280, eager: true })}</a>
        <div class="tour__label">
          <span class="muted">${i + 1} / ${works.length}</span>
          <h2>${esc(a.title)}</h2>
          <p>${esc(artistName(a.artistId))}, ${esc(a.year)}</p>
          <p class="muted">${esc(a.short)}</p>
        </div>`;
      progress.style.width = `${((i + 1) / works.length) * 100}%`;
      if (!isSpeechSupported()) return;
      guide = createAudioGuide(speechText(a), ({ status }) => {
        setPlayLabel(status === 'playing');
        if (status === 'ended' && autoplay && i < works.length - 1) setTimeout(() => show(i + 1), 1200);
      });
      if (autoplay) guide.play();
    }

    const onClick = (e) => {
      const btn = e.target.closest('[data-tour]');
      if (!btn) return;
      const action = btn.dataset.tour;
      if (action === 'prev') show(i - 1);
      if (action === 'next') show(i + 1);
      if (action === 'play' && guide) {
        if (guide.status === 'playing') { guide.pause(); autoplay = false; setPlayLabel(false); }
        else { autoplay = true; guide.play(); }
      }
    };

    root.addEventListener('click', onClick);
    show(0);
    return () => { root.removeEventListener('click', onClick); stopAudioGuide(); };
  },
};
