// Route table: pattern → page module. Each page exports { title, render(ctx), mount(root, ctx) }.
import home from './pages/home.js';
import paintingHall from './pages/painting-hall.js';
import digitalHall from './pages/digital-hall.js';
import artwork from './pages/artwork.js';
import artist from './pages/artist.js';
import builder from './pages/builder.js';
import expo from './pages/expo.js';
import quiz from './pages/quiz.js';
import tour from './pages/tour.js';
import notFound from './pages/not-found.js';

export const routes = [
  { pattern: /^\/$/, page: home },
  { pattern: /^\/hall\/painting$/, page: paintingHall },
  { pattern: /^\/hall\/digital$/, page: digitalHall },
  { pattern: /^\/artwork\/([\w-]+)$/, keys: ['id'], page: artwork },
  { pattern: /^\/artists$/, page: artist },
  { pattern: /^\/artist\/([\w-]+)$/, keys: ['id'], page: artist },
  { pattern: /^\/builder$/, page: builder },
  { pattern: /^\/expo$/, page: expo },
  { pattern: /^\/quiz$/, page: quiz },
  { pattern: /^\/tour$/, page: tour },
];

export { notFound };
