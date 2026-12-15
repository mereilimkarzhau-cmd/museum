// Route table: pattern → page module. Each page exports { title, render(ctx), mount(root, ctx) }.
import home from './pages/home.js';
import paintingHall from './pages/painting-hall.js';
import digitalHall from './pages/digital-hall.js';
import notFound from './pages/not-found.js';

export const routes = [
  { pattern: /^\/$/, page: home },
  { pattern: /^\/hall\/painting$/, page: paintingHall },
  { pattern: /^\/hall\/digital$/, page: digitalHall },
];

export { notFound };
