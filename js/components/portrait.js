import { esc, imgTag } from '../utils.js';

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/** Artist portrait from Wikimedia Commons or a gold monogram when no reliable portrait exists. */
export function portraitMarkup(artist, cls = '', size = 500) {
  if (artist.portrait) {
    return `<div class="${cls} portrait media">${imgTag(artist.portrait, { alt: `Портрет: ${artist.name}`, size })}</div>`;
  }
  return `<div class="${cls} portrait portrait--mono${artist.virtual ? ' portrait--virtual' : ''}" role="img" aria-label="${esc(artist.name)}"><span>${esc(initials(artist.name))}</span></div>`;
}
