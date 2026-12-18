// Read-only view of an exhibition shared by link: #/expo?t=Название&w=mona-lisa,starry-night
import { $, icon, toast } from '../utils.js';
import { getArtwork } from '../data/index.js';
import { wallMarkup } from './builder.js';
import { addToCollection, setCollectionTitle, markCreated } from '../services/collection.js';

function readShared(query) {
  const title = (query.get('t') || 'Выставка').slice(0, 80);
  const items = (query.get('w') || '').split(',').filter((id, i, arr) => getArtwork(id) && arr.indexOf(id) === i);
  return { title, items, updatedAt: null };
}

export default {
  title: ({ query }) => `${readShared(query).title} — ARTVERSE`,
  render({ query }) {
    const shared = readShared(query);
    if (!shared.items.length) {
      return `
        <section class="notfound"><div class="container">
          <div class="notfound__code">Пусто</div>
          <p>В ссылке нет произведений — возможно, она обрезана.</p>
          <a class="btn btn--gold" href="#/builder">${icon('frame')} Собрать свою выставку</a>
        </div></section>`;
    }
    return `
      <section class="wall">
        <div class="container">
          ${wallMarkup(shared)}
          <div class="expo-actions">
            <button type="button" class="btn btn--gold" id="copy-expo">${icon('copy-plus')} Сохранить себе</button>
            <a class="btn" href="#/builder">${icon('frame')} Собрать свою</a>
          </div>
        </div>
      </section>`;
  },
  mount(root, { query }) {
    const btn = $('#copy-expo', root);
    if (!btn) return null;
    const onClick = () => {
      const shared = readShared(query);
      shared.items.forEach(addToCollection);
      setCollectionTitle(shared.title);
      markCreated(true);
      toast('Выставка добавлена в «Мою выставку»', 'sparkles');
      location.hash = '#/builder';
    };
    btn.addEventListener('click', onClick);
    return () => btn.removeEventListener('click', onClick);
  },
};
