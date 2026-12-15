import { esc, icon } from '../utils.js';

export default {
  title: 'Страница не найдена — ARTVERSE',
  render({ path }) {
    if (path === '/') {
      return `
        <section class="notfound">
          <div class="container">
            <div class="notfound__code">ARTVERSE</div>
            <p>Интерактивный музей искусства готовится к открытию. Залы появятся совсем скоро.</p>
          </div>
        </section>`;
    }
    return `
      <section class="notfound">
        <div class="container">
          <div class="notfound__code">404</div>
          <h1 class="visually-hidden">Страница не найдена</h1>
          <p>Зал «${esc(path)}» не найден. Возможно, экспонат переехал или ссылка устарела.</p>
          <a class="btn btn--gold" href="#/">${icon('arrow-left')} На главную</a>
        </div>
      </section>`;
  },
};
