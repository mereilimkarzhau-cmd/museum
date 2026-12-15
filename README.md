# ARTVERSE — Interactive Art Museum

Интерактивный онлайн-музей искусства и виртуальных художественных выставок. Интерфейс на русском языке.

## Технологии

- HTML5, CSS3, JavaScript (ES6+ модули), без сборщика — сайт работает прямо из репозитория
- Hash-маршрутизация (`#/hall/painting`, `#/artwork/mona-lisa`) — корректно работает на GitHub Pages
- [Lucide Icons](https://lucide.dev) (UMD-сборка в `assets/vendor`)
- CSS-анимации и IntersectionObserver для появления элементов
- localStorage — тема оформления и пользовательская коллекция
- Web Speech API — аудиогид

## Структура

```
index.html            точка входа
css/                  стили: base, layout, home, gallery, detail, builder, responsive
js/app.js             запуск приложения и роутера
js/router.js          hash-роутер
js/pages/             страницы музея
js/components/        шапка, подвал, карточки, зум, залы
js/services/          тема, коллекция, аудиогид
js/data/              экспонаты и художники
assets/               иконка, цифровые работы, Lucide
```

## Изображения и авторские права

- Классические произведения — общественное достояние; изображения загружаются с [Wikimedia Commons](https://commons.wikimedia.org/) (при ошибке используется резервный адрес `Special:FilePath`).
- Цифровые работы в `assets/digital/` — оригинальные, сгенерированы скриптом `tools/generate-digital-art.py` специально для проекта. Их «авторы» — виртуальные резиденты ARTVERSE Lab.
- Иконки Lucide распространяются по лицензии ISC (`assets/vendor/lucide.LICENSE`).

## Локальный запуск

```bash
python3 -m http.server 8000
# открыть http://localhost:8000
```

