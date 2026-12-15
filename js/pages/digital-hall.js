import { digitalWorks, DIGITAL_CATEGORIES, CATEGORY_RU } from '../data/index.js';
import { hallRender, hallMount } from '../components/hall.js';

const config = {
  works: digitalWorks,
  filterKey: 'cat',
  filterLabel: 'Категория',
  filters: DIGITAL_CATEGORIES.map((c) => ({ id: c, label: c, title: CATEGORY_RU[c] })),
  getFilterValue: (w) => w.category,
  searchPlaceholder: 'Название, автор, техника…',
  hero: {
    crumb: 'Зал №2 — Цифровое искусство',
    eyebrow: 'Виртуальный зал №2',
    title: 'Цифровое <em class="serif">искусство</em>',
    lead: 'Оригинальные работы резидентов ARTVERSE Lab, созданные кодом: цифровая живопись, 3D-графика, абстракция, генеративное искусство и сюрреализм. Выберите категорию или найдите работу по технике.',
  },
};

export default {
  title: 'Зал №2 — Цифровое искусство · ARTVERSE',
  render: (ctx) => hallRender(config, ctx),
  mount: (root, ctx) => hallMount(config, root, ctx),
};
