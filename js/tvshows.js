import { api } from './api.js';
import { ui } from './ui.js';
import { banner } from './banner.js';
import { slider } from './slider.js';

export const tvShows = {
  async init() {
    this.injectRowContainers();

    this.loadHeroAndTrending();
    this.loadCategory('Popular TV Shows', 'row-popular-tv', () => api.getPopularTV(), 'tv');
    this.loadCategory('Top Rated TV Shows', 'row-toprated-tv', () => api.getTopRatedTV(), 'tv');
    this.loadCategory('On Air', 'row-onair', () => api.getOnTheAirTV(), 'tv');
    this.loadCategory('Airing Today', 'row-airing', () => api.getAiringTodayTV(), 'tv');
  },

  async loadHeroAndTrending() {
    try {
      const trending = await api.getTrendingTV('week');
      if (trending && trending.results && trending.results.length > 0) {
        const randomFeatured = trending.results[Math.floor(Math.random() * trending.results.length)];
        banner.render(randomFeatured, 'tv');
        slider.initHeroSlider();
        
        ui.renderRow('row-trending-tv', 'Trending TV Shows', trending.results, 'tv');
        slider.initRowSliders();
      }
    } catch (err) {
      console.error('[TV Shows] Failed to load hero/trending', err);
    }
  },

  async loadCategory(title, containerId, fetchFunc, type = 'tv') {
    try {
      const response = await fetchFunc();
      if (response && response.results && response.results.length > 0) {
        ui.renderRow(containerId, title, response.results, type);
        slider.initRowSliders();
      } else {
        document.getElementById(containerId).style.display = 'none';
      }
    } catch (err) {
      console.error(`[TV Shows] Failed to load ${title}`, err);
      document.getElementById(containerId).style.display = 'none';
    }
  },

  injectRowContainers() {
    const container = document.getElementById('content-rows-container') || document.getElementById('series-grid');
    if (!container) return;
    
    const isGrid = container.id === 'series-grid';
    const rows = ['row-trending-tv', 'row-popular-tv', 'row-toprated-tv', 'row-onair', 'row-airing'];

    const html = rows.map(id => `
      <div id="${id}" class="content-row">
        <div class="skeleton-row" style="display:flex; gap:20px; overflow:hidden; padding: 20px;">
          ${ui.getRowSkeletonHTML()}
        </div>
      </div>
    `).join('');
    
    if (isGrid) {
      container.parentElement.innerHTML += html;
    } else {
      container.innerHTML += html;
    }
  }
};
