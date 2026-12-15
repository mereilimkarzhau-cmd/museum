import { $, $$, icon, refreshIcons } from '../utils.js';

const NAV = [
  { href: '#/', label: 'Главная', match: (p) => p === '/' },
  { href: '#/hall/painting', label: 'Зал живописи', match: (p) => p === '/hall/painting' },
  { href: '#/hall/digital', label: 'Цифровое искусство', match: (p) => p === '/hall/digital' },
  { href: '#/artists', label: 'Художники', match: (p) => p.startsWith('/artist') },
];

export function renderHeader(root) {
  root.innerHTML = `
    <header class="site-header" id="site-header">
      <div class="container site-header__inner">
        <a class="logo" href="#/" aria-label="ARTVERSE — на главную">
          <span>ART<span class="logo__mark">VERSE</span></span>
          <span class="logo__sub">Interactive Art Museum</span>
        </a>
        <nav class="nav" id="main-nav" aria-label="Основная навигация">
          <ul class="nav__list">
            ${NAV.map((item, i) => `
              <li><a class="nav__link" data-nav="${i}" href="${item.href}">${item.label}${item.badge ? ' <span class="nav__badge" data-collection-count data-count="0">0</span>' : ''}</a></li>`).join('')}
          </ul>
        </nav>
        <div class="header-actions">
          <button class="icon-btn burger" id="burger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="main-nav">
            ${icon('menu')}
          </button>
        </div>
      </div>
    </header>`;

  const header = $('#site-header', root);
  const burger = $('#burger', root);

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    burger.innerHTML = icon(open ? 'x' : 'menu');
    refreshIcons();
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  $$('.nav__link', root).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 960) setMenu(false); });


}

export function updateActiveNav(path) {
  $$('.nav__link').forEach((a) => {
    const item = NAV[Number(a.dataset.nav)];
    const active = item && item.match(path);
    a.classList.toggle('is-active', Boolean(active));
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
