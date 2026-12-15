import { esc, icon, plural } from '../utils.js';
import { artists, getArtist, worksByArtist } from '../data/index.js';
import { artCard } from '../components/card.js';
import { portraitMarkup } from '../components/portrait.js';
import notFound from './not-found.js';

function tile(a, i) {
  const n = worksByArtist(a.id).length;
  return `
    <a class="artist-tile reveal" style="--d:${(i % 4) * 0.07}s" href="#/artist/${a.id}">
      ${portraitMarkup(a, 'artist-tile__portrait')}
      <div class="artist-tile__body">
        <span class="artist-tile__years">${esc(a.years)}</span>
        <h3>${esc(a.name)}</h3>
        <p class="muted">${esc(a.style)}</p>
        <span class="artist-tile__count">${n} ${plural(n, ['работа', 'работы', 'работ'])} в коллекции</span>
      </div>
    </a>`;
}

function renderIndex() {
  const masters = artists.filter((a) => !a.virtual);
  const residents = artists.filter((a) => a.virtual);
  return `
    <section class="page-hero">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Навигация"><a href="#/">Главная</a>${icon('chevron-right')}<span>Художники</span></nav>
        <span class="eyebrow" style="margin-top:1.4rem">Авторы коллекции</span>
        <h1>Художники <em class="serif">ARTVERSE</em></h1>
        <p class="lead">Биографии, стиль, достижения и все работы каждого автора, представленные в музее.</p>
      </div>
    </section>
    <section class="section section--tight">
      <div class="container">
        <div class="section-head reveal"><div><span class="eyebrow">Зал №1</span><h2>Мастера живописи</h2></div></div>
        <div class="artist-grid">${masters.map(tile).join('')}</div>
      </div>
    </section>
    ${residents.length ? `
    <section class="section section--tight">
      <div class="container">
        <div class="section-head reveal"><div><span class="eyebrow">Зал №2</span><h2>Резиденты ARTVERSE Lab</h2></div>
        <p class="muted section-head__note">Виртуальные авторы, под чьими именами музей публикует оригинальные алгоритмические работы.</p></div>
        <div class="artist-grid">${residents.map(tile).join('')}</div>
      </div>
    </section>` : ''}`;
}

function renderProfile(a) {
  const works = worksByArtist(a.id);
  const others = artists.filter((x) => x.id !== a.id && Boolean(x.virtual) === Boolean(a.virtual)).slice(0, 4);
  const facts = [
    ['Годы жизни', a.virtual ? a.years : `${a.years}`],
    ['Родился', a.born],
    ['Умер', a.died],
    ['Страна', a.country],
    ['Художественный стиль', a.style],
  ].filter(([, v]) => v);

  return `
    <article class="artist-page">
      <section class="artist-hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Навигация"><a href="#/">Главная</a>${icon('chevron-right')}<a href="#/artists">Художники</a>${icon('chevron-right')}<span>${esc(a.name)}</span></nav>
          <div class="artist-hero__grid">
            <figure class="artist-hero__portrait">
              ${portraitMarkup(a, 'artist-hero__img', 960)}
              ${a.portraitNote ? `<figcaption>${esc(a.portraitNote)}</figcaption>` : ''}
            </figure>
            <div class="artist-hero__info">
              <span class="eyebrow">${a.virtual ? 'Виртуальный резидент' : 'Художник'}</span>
              <h1>${esc(a.name)}</h1>
              <p class="artwork__original">${esc(a.original)}</p>
              <dl class="meta-list">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
              ${a.quote ? `<blockquote class="quote">«${esc(a.quote)}»<cite>— ${esc(a.name)}</cite></blockquote>` : ''}
              <a class="btn btn--gold" href="#works">${icon('image')} ${works.length} ${plural(works.length, ['работа', 'работы', 'работ'])} в музее</a>
            </div>
          </div>
        </div>
      </section>

      <div class="container artist-body">
        <section class="story-block reveal">
          <span class="story-block__num">01</span>
          <h2>Биография</h2>
          ${a.bio.map((p) => `<p>${esc(p)}</p>`).join('')}
          ${a.virtual ? `<p class="virtual-note">${icon('info')} Это виртуальный персонаж: работы созданы алгоритмически специально для ARTVERSE и не принадлежат реальному художнику.</p>` : ''}
        </section>
        <div class="artist-body__side">
          <section class="story-block reveal">
            <span class="story-block__num">02</span>
            <h2>Основные достижения</h2>
            <ul class="facts">${a.achievements.map((f) => `<li>${icon('award')}<span>${esc(f)}</span></li>`).join('')}</ul>
          </section>
          <section class="story-block reveal">
            <span class="story-block__num">03</span>
            <h2>Интересные факты</h2>
            <ul class="facts">${a.facts.map((f) => `<li>${icon('sparkles')}<span>${esc(f)}</span></li>`).join('')}</ul>
          </section>
        </div>
      </div>

      <section class="section section--tight" id="works">
        <div class="container">
          <div class="section-head reveal"><div><span class="eyebrow">Галерея</span><h2>Произведения в коллекции</h2></div></div>
          <div class="card-grid">${works.map((w, i) => artCard(w, { index: i })).join('')}</div>
        </div>
      </section>

      ${others.length ? `
      <section class="section section--tight">
        <div class="container">
          <div class="section-head reveal"><div><span class="eyebrow">Ещё в музее</span><h2>Другие художники</h2></div><a class="link-arrow" href="#/artists">Все художники ${icon('arrow-right')}</a></div>
          <div class="artist-grid">${others.map(tile).join('')}</div>
        </div>
      </section>` : ''}
    </article>`;
}

export default {
  title({ params }) {
    if (!params.id) return 'Художники — ARTVERSE';
    const a = getArtist(params.id);
    return a ? `${a.name} — ARTVERSE` : 'Художник не найден — ARTVERSE';
  },
  render(ctx) {
    if (!ctx.params.id) return renderIndex();
    const a = getArtist(ctx.params.id);
    return a ? renderProfile(a) : notFound.render(ctx);
  },
  mount(root) {
    // "N works" button scrolls to the gallery instead of changing the route.
    const onClick = (e) => {
      const link = e.target.closest('a[href="#works"]');
      if (!link) return;
      e.preventDefault();
      document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  },
};
