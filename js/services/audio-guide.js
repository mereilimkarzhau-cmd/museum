// Audio guide built on the Web Speech API (speechSynthesis).
// Text is spoken sentence by sentence: this avoids Chrome cutting long utterances
// and lets the UI show progress.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let session = null;

export const isSpeechSupported = () => Boolean(synth && window.SpeechSynthesisUtterance);

function pickVoice() {
  const voices = synth ? synth.getVoices() : [];
  return voices.find((v) => /^ru(-|_|$)/i.test(v.lang) && /google|microsoft|milena|yuri|katya/i.test(v.name))
    || voices.find((v) => /^ru(-|_|$)/i.test(v.lang))
    || null;
}

export function hasRussianVoice() {
  return Boolean(pickVoice());
}

function splitText(text) {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?…])\s+/)
    .reduce((chunks, sentence) => {
      const last = chunks[chunks.length - 1];
      if (last && (last + ' ' + sentence).length < 220) chunks[chunks.length - 1] = `${last} ${sentence}`;
      else if (sentence.trim()) chunks.push(sentence.trim());
      return chunks;
    }, []);
}

/**
 * Create a controller for one text. onState receives
 * { status: 'idle' | 'playing' | 'paused' | 'ended' | 'error', index, total }.
 */
export function createAudioGuide(text, onState = () => {}) {
  const chunks = splitText(text);
  let index = 0;
  let status = 'idle';
  let token = 0;

  const emit = () => onState({ status, index, total: chunks.length });

  function speakFrom(i) {
    const myToken = ++token;
    index = i;
    if (index >= chunks.length) { status = 'ended'; index = chunks.length; emit(); return; }
    const u = new SpeechSynthesisUtterance(chunks[index]);
    u.lang = 'ru-RU';
    const voice = pickVoice();
    if (voice) u.voice = voice;
    u.rate = 0.98;
    u.pitch = 1;
    u.onend = () => { if (myToken === token && status === 'playing') speakFrom(index + 1); };
    u.onerror = (e) => {
      if (myToken !== token) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      status = 'error'; index = 0; emit();
    };
    synth.speak(u);
    emit();
  }

  const controller = {
    play() {
      if (!isSpeechSupported()) return;
      if (session && session !== controller) session.stop();
      session = controller;
      if (status === 'paused') {
        status = 'playing';
        synth.resume();
        // Some engines drop the queue on resume — restart the current sentence if nothing is speaking.
        setTimeout(() => { if (status === 'playing' && !synth.speaking) { synth.cancel(); speakFrom(index); } }, 250);
        emit();
        return;
      }
      const start = status === 'ended' || index >= chunks.length ? 0 : index;
      token++;
      synth.cancel();
      status = 'playing';
      speakFrom(start);
    },
    pause() {
      if (status !== 'playing') return;
      status = 'paused';
      synth.pause();
      emit();
    },
    stop() {
      token++;
      if (synth) synth.cancel();
      status = 'idle';
      index = 0;
      emit();
    },
    get status() { return status; },
    get total() { return chunks.length; },
  };
  return controller;
}

export function stopAudioGuide() {
  if (session) { session.stop(); session = null; }
  else if (synth && (synth.speaking || synth.pending)) synth.cancel();
}

// Voices load asynchronously in Chrome.
if (synth && typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', () => {});
