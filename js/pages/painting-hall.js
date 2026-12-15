import { paintings, getArtist } from '../data/index.js';
import { hallRender, hallMount } from '../components/hall.js';

const artistIds = [...new Set(paintings.map((p) => p.artistId))];

const config = {
  works: paintings,
  filterKey: 'artist',
  filterLabel: 'Художник',
  filters: artistIds.map((id) => ({ id, label: getArtist(id)?.name || id })),
  getFilterValue: (w) => w.artistId,
  searchPlaceholder: 'Название, художник, год…',
  hero: {
    crumb: 'Зал №1 — Живопись',
    eyebrow: 'Виртуальный зал №1',
    title: 'Классическая <em class="serif">живопись</em>',
    lead: 'Шедевры от Возрождения до американского реализма XX века. Ищите по названию или имени, фильтруйте по художнику и открывайте любую картину, чтобы рассмотреть её вблизи и послушать аудиогид.',
  },
};

export default {
  title: 'Зал №1 — Живопись · ARTVERSE',
  render: (ctx) => hallRender(config, ctx),
  mount: (root, ctx) => hallMount(config, root, ctx),
};
