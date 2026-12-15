import { $, $$, esc, icon, imgTag, plural } from '../utils.js';
import { allArtworks, artists, getArtwork, getArtist, worksByArtist } from '../data/index.js';
import { artCard } from '../components/card.js';
import { portraitMarkup } from '../components/portrait.js';

const EXHIBITIONS = [
  {
    title: 'Свет Возрождения',
    dates: '12 сентября 2026 — 15 марта 2027',
    text: 'Леонардо и Боттичелли: как флорентийские мастера научили живопись дышать светом и воздухом.',
    cover: 'birth-of-venus',
    href: '#/hall/painting?artist=botticelli',
    hall: 'Зал №1',
  },
  {
    title: 'Золото модерна',
    dates: '1 ноября 2026 — 28 февраля 2027',
    text: 'Густав Климт и венский сецессион: орнамент, сусальное золото и символизм на рубеже веков.',
    cover: 'the-kiss',
    href: '#/artist/klimt',
    hall: 'Зал №1',
  },
  {
    title: 'Волны и вершины',
    dates: '20 октября 2026 — 20 января 2027',
    text: 'Японская гравюра Хокусая и её путь в Европу — от Эдо до Парижа импрессионистов.',
    cover: 'great-wave',
    href: '#/hall/painting?artist=hokusai',
    hall: 'Зал №1',
  },
  {
    title: 'Алгоритмы мечты',
    dates: 'Постоянная экспозиция',
    text: 'Генеративное искусство резидентов ARTVERSE Lab: частицы, рекурсия и цифровой сюрреализм.',
    cover: 'flow-field',
    href: '#/hall/digital?cat=Generative%20Art',
    hall: 'Зал №2',
  },
];

const POPULAR = [
  'mona-lisa', 'starry-night', 'pearl-earring', 'the-kiss', 'great-wave', 'the-scream',
  'crystal-spheres',
  'neon-tide',
];

const ARTISTS_OF_MONTH = ['van-gogh', 'vermeer', 'klimt', 'hokusai'];

const hero = () => {
  const bg = getArtwork('starry-night');
  return `
  <section class="hero" id="hero">
    <div class="hero__bg media" aria-hidden="true">${imgTag(bg.img, { alt: '', size: 1920, eager: true })}</div>
    <div class="hero__shade" aria-hidden="true"></div>
    <div class="container hero__content">
      <span class="eyebrow hero__eyebrow">Виртуальный музей ARTVERSE</span>
      <h1 class="hero__title"><span>Искусство,</span> <span>которое <em class="serif">оживает</em></span></h1>
      <p class="lead hero__lead">Пройдите по залам классической живописи и цифрового искусства, рассмотрите мазки вблизи, послушайте аудиогид и соберите собственную выставку — прямо в браузере, в любое время.</p>
      <div class="hero__actions">
        <a class="btn btn--gold" href="#/hall/painting">${icon('landmark')} Посетить музей</a>
        <a class="btn" href="#/" data-scroll-to="exhibitions">${icon('calendar')} Текущие выставки</a>
      </div>
    </div>
    <a class="hero__caption" href="#/artwork/${bg.id}">
      <span class="muted">На фоне</span>
      <span>Винсент ван Гог — «${esc(bg.title)}», ${esc(bg.year)}</span>
    </a>
    <button class="hero__scroll" type="button" data-scroll-to="marquee" aria-label="Прокрутить вниз">${icon('chevron-down')}</button>
  </section>`;
};

const marquee = () => {
  const names = artists.filter((a) => !a.virtual).map((a) => a.name);
  const line = names.map((n) => `<span>${esc(n)}</span><i class="marquee__dot"></i>`).join('');
  return `<div class="marquee" id="marquee" aria-hidden="true"><div class="marquee__track">${line}${line}</div></div>`;
};

const exhibitions = () => `
  <section class="section" id="exhibitions">
    <div class="container">
      <div class="section-head reveal">
        <div><span class="eyebrow">Сейчас в музее</span><h2>Текущие выставки</h2></div>
        <p class="muted section-head__note">Тематические маршруты по коллекции. Выберите выставку — и экспонаты отфильтруются автоматически.</p>
      </div>
      <div class="expo-grid">
        ${EXHIBITIONS.map((ex, i) => {
          const art = getArtwork(ex.cover);
          return `
          <a class="expo-card reveal" style="--d:${i * 0.08}s" href="${ex.href}">
            <div class="expo-card__media media">${imgTag(art.img, { alt: ex.title, size: 960 })}</div>
            <div class="expo-card__body">
              <span class="expo-card__hall">${esc(ex.hall)}</span>
              <h3>${esc(ex.title)}</h3>
              <p>${esc(ex.text)}</p>
              <span class="expo-card__dates">${icon('calendar')} ${esc(ex.dates)}</span>
            </div>
            <span class="expo-card__arrow">${icon('arrow-up-right')}</span>
          </a>`;
        }).join('')}
      </div>
    </div>
  </section>`;

const popular = () => `
  <section class="section section--alt" id="popular">
    <div class="container">
      <div class="section-head reveal">
        <div><span class="eyebrow">Выбор посетителей</span><h2>Популярные экспонаты</h2></div>
        <a class="link-arrow" href="#/hall/painting">Все экспонаты ${icon('arrow-right')}</a>
      </div>
      <div class="card-grid">
        ${POPULAR.map(getArtwork).filter(Boolean).map((art, i) => artCard(art, { index: i })).join('')}
      </div>
    </div>
  </section>`;

const artistsMonth = () => `
  <section class="section" id="artists-month">
    <div class="container">
      <div class="section-head reveal">
        <div><span class="eyebrow">Декабрь</span><h2>Художники месяца</h2></div>
        <a class="link-arrow" href="#/artists">Все художники ${icon('arrow-right')}</a>
      </div>
      <div class="artist-grid">
        ${ARTISTS_OF_MONTH.map(getArtist).map((a, i) => {
          const n = worksByArtist(a.id).length;
          return `
          <a class="artist-tile reveal" style="--d:${i * 0.08}s" href="#/artist/${a.id}">
            ${portraitMarkup(a, 'artist-tile__portrait')}
            <div class="artist-tile__body">
              <span class="artist-tile__years">${esc(a.years)}</span>
              <h3>${esc(a.name)}</h3>
              <p class="muted">${esc(a.style)}</p>
              <span class="artist-tile__count">${n} ${plural(n, ['работа', 'работы', 'работ'])} в коллекции</span>
            </div>
          </a>`;
        }).join('')}
      </div>
    </div>
  </section>`;

const about = () => {
  const halls = new Set(allArtworks.map((a) => a.hall)).size;
  return `
  <section class="section section--alt" id="about">
    <div class="container about">
      <div class="about__text reveal">
        <span class="eyebrow">О музее</span>
        <h2>Музей без стен и очередей</h2>
        <p class="lead">ARTVERSE — цифровой музей, где шедевры мировой живописи соседствуют с оригинальными работами цифровых художников. Мы собрали произведения, находящиеся в общественном достоянии, в высоком разрешении и дополнили их историями, фактами и аудиогидом.</p>
        <ul class="about__features">
          <li>${icon('zoom-in')}<div><strong>Рассматривайте детали</strong><span>Увеличение до 500% и панорамирование изображения.</span></div></li>
          <li>${icon('headphones')}<div><strong>Слушайте аудиогид</strong><span>Рассказ о каждом экспонате озвучивает браузер.</span></div></li>
          <li>${icon('layout-grid')}<div><strong>Собирайте выставку</strong><span>Составьте свою мини-галерею и вернитесь к ней позже.</span></div></li>
          <li>${icon('sun-moon')}<div><strong>Выбирайте атмосферу</strong><span>Тёмный и светлый режимы с сохранением выбора.</span></div></li>
        </ul>
      </div>
      <div class="about__stats reveal" style="--d:.1s">
        <div class="stat"><span class="stat__num" data-count-to="${allArtworks.length}">0</span><span class="stat__label">экспонатов</span></div>
        <div class="stat"><span class="stat__num" data-count-to="${artists.length}">0</span><span class="stat__label">художников</span></div>
        <div class="stat"><span class="stat__num" data-count-to="${halls}">0</span><span class="stat__label">${plural(halls, ['виртуальный зал', 'виртуальных зала', 'виртуальных залов'])}</span></div>
        <div class="stat"><span class="stat__num">24/7</span><span class="stat__label">открыто всегда</span></div>
      </div>
    </div>
  </section>`;
};

const builderCta = () => `
  <section class="section">
    <div class="container">
      <div class="cta reveal">
        <div class="cta__media media">${imgTag(getArtwork('red-fuji').img, { alt: '', size: 1280 })}</div>
        <div class="cta__body">
          <span class="eyebrow">Конструктор</span>
          <h2>Станьте куратором собственной выставки</h2>
          <p class="lead">Отмечайте понравившиеся экспонаты сердечком, расставляйте их в нужном порядке и дайте выставке имя. Коллекция сохранится в вашем браузере.</p>
          <a class="btn btn--gold" href="#/builder">${icon('wand-sparkles')} Создать мою выставку</a>
        </div>
      </div>
    </div>
  </section>`;

export default {
  title: 'ARTVERSE — Interactive Art Museum',
  render() {
    return [
      hero(),
      marquee(),
      exhibitions(),
      popular(),
      artistsMonth(),
      about(),
      builderCta(),
    ].join('');
  },
  mount(root) {
    const heroEl = $('#hero', root);
    const onMove = (e) => {
      const r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      heroEl.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    const onScroll = () => heroEl.style.setProperty('--sy', Math.min(window.scrollY, 900));
    heroEl.addEventListener('pointermove', onMove);
    window.addEventListener('scroll', onScroll, { passive: true });

    // In-page scroll buttons.
    const onClick = (e) => {
      const t = e.target.closest('[data-scroll-to]');
      if (!t || !root.contains(t)) return;
      e.preventDefault();
      document.getElementById(t.dataset.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    root.addEventListener('click', onClick);

    // Count-up statistics.
    const counters = $$('[data-count-to]', root);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.countTo);
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / 1400);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));

    return () => {
      window.removeEventListener('scroll', onScroll);
      root.removeEventListener('click', onClick);
      io.disconnect();
    };
  },
};
