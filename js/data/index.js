// Единая точка доступа к данным музея.
import { paintings } from './paintings.js';
import { artists } from './artists.js';

export { paintings, artists };

export const allArtworks = [
  ...paintings,
];

const artworkIndex = new Map(allArtworks.map((a) => [a.id, a]));
const artistIndex = new Map(artists.map((a) => [a.id, a]));

export const getArtwork = (id) => artworkIndex.get(id) || null;
export const getArtist = (id) => artistIndex.get(id) || null;
export const worksByArtist = (artistId) => allArtworks.filter((a) => a.artistId === artistId);
export const artistName = (artistId) => getArtist(artistId)?.name || 'Неизвестный автор';
