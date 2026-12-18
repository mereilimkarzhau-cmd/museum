// Викторина «Угадай художника»: 10 вопросов по залу живописи, рекорд хранится в localStorage.
import { $, esc, icon, imgTag, refreshIcons } from '../utils.js';
import { paintings, artistName } from '../data/index.js';

const ROUNDS = 10;
const BEST_KEY = 'artverse-quiz-best';

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

function readBest() { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } }
function saveBest(n) { try { localStorage.setItem(BEST_KEY, String(n)); } catch { /* ignore */ } }

function makeQuestions() {
  const artistIds = [...new Set(paintings.map((p) => p.artistId))];
  return shuffle(paintings).slice(0, Math.min(ROUNDS, paintings.length)).map((art) => {
    const wrong = shuffle(artistIds.filter((id) => id !== art.artistId)).slice(0, 3);
    return { art, options: shuffle([art.artistId, ...wrong]) };
  });
}

export default {
  title: 'Викторина «Угадай художника» · ARTVERSE',
  render() {
    return `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Навигация"><a href="#/">Главная</a>${icon('chevron-right')}<span>Викторина</span></nav>
          <span class="eyebrow" style="margin-top:1.4rem">Проверьте себя</span>
          <h1>Угадай <em class="serif">художника</em></h1>
          <p class="lead">${ROUNDS} картин из зала живописи. Выберите автора — после ответа появится короткий факт о работе.</p>
        </div>
      </section>
      <section class="container quiz" id="quiz" aria-live="polite"></section>`;
  },
  mount(root) {
    const box = $('#quiz', root);
    let questions = makeQuestions();
    let step = 0;
    let score = 0;
    let answered = false;

    function drawQuestion() {
      answered = false;
      const { art, options } = questions[step];
      box.innerHTML = `
        <div class="quiz__bar"><span style="width:${(step / questions.length) * 100}%"></span></div>
        <p class="muted quiz__meta">Вопрос ${step + 1} из ${questions.length} · Очки: ${score}</p>
        <div class="quiz__card">
          <div class="quiz__img media">${imgTag(art.img, { alt: 'Картина для вопроса', size: 960, eager: true })}</div>
          <div class="quiz__side">
            <h2>Кто написал эту картину?</h2>
            <div class="quiz__options">
              ${options.map((id) => `<button type="button" class="btn quiz__opt" data-answer="${id}">${esc(artistName(id))}</button>`).join('')}
            </div>
            <div class="quiz__feedback" id="quiz-feedback"></div>
          </div>
        </div>`;
      refreshIcons();
    }

    function drawResult() {
      const best = Math.max(readBest(), score);
      saveBest(best);
      box.innerHTML = `
        <div class="quiz__result">
          <div class="notfound__code">${score} / ${questions.length}</div>
          <p class="lead">${score >= 8 ? 'Настоящий искусствовед!' : score >= 5 ? 'Хороший результат!' : 'Загляните в залы музея и попробуйте ещё раз.'}</p>
          <p class="muted">Ваш рекорд: ${best}</p>
          <div class="expo-actions">
            <button type="button" class="btn btn--gold" data-restart>${icon('rotate-ccw')} Ещё раз</button>
            <a class="btn" href="#/hall/painting">${icon('landmark')} В зал живописи</a>
          </div>
        </div>`;
      refreshIcons();
    }

    const onClick = (e) => {
      const opt = e.target.closest('[data-answer]');
      if (opt && !answered) {
        answered = true;
        const { art } = questions[step];
        const ok = opt.dataset.answer === art.artistId;
        if (ok) score++;
        box.querySelectorAll('[data-answer]').forEach((b) => {
          b.disabled = true;
          if (b.dataset.answer === art.artistId) b.classList.add('is-right');
          else if (b === opt) b.classList.add('is-wrong');
        });
        $('#quiz-feedback', box).innerHTML = `
          <p><strong>${ok ? 'Верно!' : 'Не угадали.'}</strong> «${esc(art.title)}», ${esc(art.year)}.</p>
          <p class="muted">${esc(art.facts?.[0] || art.short)}</p>
          <div class="expo-actions">
            <button type="button" class="btn btn--gold" data-next>${step + 1 < questions.length ? 'Дальше' : 'Результат'} ${icon('arrow-right')}</button>
            <a class="btn" href="#/artwork/${art.id}">${icon('info')} О картине</a>
          </div>`;
        refreshIcons();
        return;
      }
      if (e.target.closest('[data-next]')) {
        step++;
        if (step < questions.length) drawQuestion(); else drawResult();
        return;
      }
      if (e.target.closest('[data-restart]')) {
        questions = makeQuestions(); step = 0; score = 0;
        drawQuestion();
      }
    };

    box.addEventListener('click', onClick);
    drawQuestion();
    return () => box.removeEventListener('click', onClick);
  },
};
