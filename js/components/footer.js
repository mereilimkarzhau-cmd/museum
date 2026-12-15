import { icon } from '../utils.js';

const REPO_URL = 'https://github.com/mereilimkarzhau-cmd/museum';

export function renderFooter(root) {
  const year = new Date().getFullYear();
  root.innerHTML = `
    <footer class="site-footer">
      <div class="container footer-top">
        <div class="footer-about">
          <a class="logo" href="#/">ART<span class="logo__mark">VERSE</span></a>
          <p>Интерактивный онлайн-музей: шедевры мировой живописи, цифровое искусство, аудиогид и собственная выставка — в одном окне браузера.</p>
        </div>
        <div>
          <p class="footer-title">Залы</p>
          <ul class="footer-links">
            <li><a href="#/">Главная</a></li>
            <li><a href="#/hall/painting">Зал №1 — Живопись</a></li>
            <li><a href="#/hall/digital">Зал №2 — Цифровое искусство</a></li>
            <li><a href="#/artists">Художники</a></li>
            <li><a href="#/builder">Моя выставка</a></li>
          </ul>
        </div>
        <div>
          <p class="footer-title">Посетителям</p>
          <ul class="footer-links">
            <li><a href="#/" data-scroll-to="exhibitions">Текущие выставки</a></li>
            <li><a href="#/" data-scroll-to="popular">Популярные экспонаты</a></li>
            <li><a href="#/" data-scroll-to="artists-month">Художники месяца</a></li>
            <li><a href="#/" data-scroll-to="about">О музее</a></li>
          </ul>
        </div>
        <div>
          <p class="footer-title">Контакты</p>
          <ul class="footer-contacts">
            <li>${icon('globe')}<span>Онлайн — открыто для всех</span></li>
            <li>${icon('clock')}<span>Круглосуточно, без выходных</span></li>
            <li>${icon('code-xml')}<a href="${REPO_URL}" target="_blank" rel="noopener">Исходный код на GitHub</a></li>
            <li>${icon('image')}<a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Изображения: Wikimedia Commons</a></li>
          </ul>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${year} ARTVERSE — Interactive Art Museum</span>
        <span>Классические произведения — общественное достояние. Цифровые работы созданы алгоритмически для ARTVERSE.</span>
      </div>
    </footer>`;

  // Footer shortcuts to sections of the home page.
  root.addEventListener('click', (e) => {
    const link = e.target.closest('[data-scroll-to]');
    if (!link) return;
    e.preventDefault();
    const id = link.dataset.scrollTo;
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (location.hash === '#/' || location.hash === '') go();
    else { location.hash = '#/'; setTimeout(go, 350); }
  });
}
