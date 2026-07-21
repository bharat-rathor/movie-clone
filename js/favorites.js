import { watchlist } from './watchlist.js';

export const favorites = {
  init() {
    watchlist.renderGrid('sf_favorites', 'favorites-grid');
  }
};
