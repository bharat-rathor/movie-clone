import { api } from './api.js';
import { ui } from './ui.js';

export const search = {
  init() {
    const searchInput = document.getElementById('search-input');
    const resultsGrid = document.getElementById('results-grid');
    const defaultState = document.getElementById('default-state');
    const resultsState = document.getElementById('results-state');
    const resultsCount = document.getElementById('results-count');
    const queryDisplay = document.getElementById('search-query-display');

    if (!searchInput) return;

    // Trending pills
    window.triggerSearch = (query) => {
      searchInput.value = query;
      this.performSearch(query, resultsGrid, defaultState, resultsState, resultsCount, queryDisplay);
    };

    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      const query = e.target.value.trim();
      
      if (query.length < 2) {
        defaultState.style.display = 'block';
        resultsState.style.display = 'none';
        return;
      }

      debounceTimer = setTimeout(() => {
        this.performSearch(query, resultsGrid, defaultState, resultsState, resultsCount, queryDisplay);
      }, 500);
    });
    
    // Load default recommended
    this.loadRecommended();
  },

  async loadRecommended() {
    const grid = document.getElementById('recommended-grid');
    if(!grid) return;
    const res = await api.getTrending('week');
    if(res && res.results) {
        grid.innerHTML = res.results.slice(0, 12).map(item => ui.getCardHTML(item, item.media_type || 'movie')).join('');
    }
  },

  async performSearch(query, grid, defaultState, resultsState, resultsCount, queryDisplay) {
    grid.innerHTML = '<div style="width:100%; text-align:center; padding:50px;"><i class="fas fa-spinner fa-spin fa-2x text-primary"></i></div>';
    defaultState.style.display = 'none';
    resultsState.style.display = 'block';
    queryDisplay.textContent = query;

    const res = await api.search(query);
    
    if (res && res.results && res.results.length > 0) {
      // Filter out people, keep movies/tv
      const filtered = res.results.filter(r => r.media_type !== 'person');
      resultsCount.textContent = `${filtered.length} items found`;
      grid.innerHTML = filtered.map(item => ui.getCardHTML(item, item.media_type || 'movie')).join('');
    } else {
      resultsCount.textContent = '0 items found';
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
            <i class="fas fa-search empty-icon"></i>
            <h4>No Results Found</h4>
            <p>We couldn't find any matches for "${query}". Try checking your spelling or using less specific keywords.</p>
        </div>
      `;
    }
  }
};
