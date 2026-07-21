import { storage } from './storage.js';
import { ui } from './ui.js';

export const watchlist = {
  init() {
    this.renderGrid('sf_watchlist', 'watchlist-grid');
  },
  
  renderGrid(storageKey, containerId) {
    const container = document.getElementById(containerId) || document.getElementById('results-grid') || document.querySelector('.catalog-grid');
    if (!container) return;
    
    let items = [];
    if (storageKey === 'sf_watchlist') items = storage.getWatchlist();
    else if (storageKey === 'sf_favorites') items = storage.getFavorites();
    else if (storageKey === 'sf_continue_watching') items = storage.getContinueWatching();
    
    if (items.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 100px 20px;">
            <i class="ri-movie-2-line" style="font-size: 4rem; color: #555; margin-bottom: 20px; display:block;"></i>
            <h3>Your list is empty</h3>
            <p style="color: #aaa;">Explore movies and TV shows to add them here.</p>
        </div>
      `;
      return;
    }
    
    container.style.display = 'grid';
    container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
    container.style.gap = '20px';
    container.innerHTML = items.map(item => ui.getCardHTML(item, item.media_type || 'movie')).join('');
  }
};
