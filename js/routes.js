// Route table: pattern → page module. Each page exports { title, render(ctx), mount(root, ctx) }.
import home from './pages/home.js';
import notFound from './pages/not-found.js';

export const routes = [
  { pattern: /^\/$/, page: home },
];

export { notFound };
