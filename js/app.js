// ARTVERSE — application entry point.
import { createRouter } from './router.js';
import { routes, notFound } from './routes.js';
import { $, refreshIcons, observeReveal, installImageFallback } from './utils.js';

const app = $('#app');

installImageFallback();

const router = createRouter(routes, {
  notFound,
  async onRender(page, ctx, { samePath }) {
    document.body.classList.remove('nav-open');
    app.innerHTML = page.render(ctx);
    app.classList.remove('page-enter');
    void app.offsetWidth; // restart the enter animation
    app.classList.add('page-enter');
    document.title = (typeof page.title === 'function' ? page.title(ctx) : page.title) || 'ARTVERSE — Interactive Art Museum';
    if (!samePath) window.scrollTo({ top: 0, behavior: 'instant' });
    refreshIcons();
    const cleanup = page.mount ? page.mount(app, ctx) : null;
    observeReveal(app);
    refreshIcons();
    return cleanup;
  },
});

router.resolve();
