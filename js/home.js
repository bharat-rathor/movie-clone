import { api } from './api.js';
import { ui } from './ui.js';
import { banner } from './banner.js';
import { slider } from './slider.js';

export const home = {
  async init() {
    this.injectRowContainers();

    // Fire requests independently so one failure doesn't break the page
    this.loadHeroAndTrending();
    this.loadCategory('Popular Movies', 'row-popular', () => api.getPopularMovies());
    this.loadCategory('Top Rated Movies', 'row-toprated', () => api.getTopRatedMovies());
    this.loadCategory('Upcoming Movies', 'row-upcoming', () => api.getUpcomingMovies());
    this.loadCategory('Now Playing', 'row-nowplaying', () => api.getNowPlaying());
    
    this.loadCategory('Trending TV Shows', 'row-trending-tv', () => api.getTrendingTV('week'), 'tv');
    this.loadCategory('Popular TV Shows', 'row-popular-tv', () => api.getPopularTV(), 'tv');

    const genres = [
      { name: 'Action', id: '28', row: 'row-action' },
      { name: 'Adventure', id: '12', row: 'row-adventure' },
      { name: 'Comedy', id: '35', row: 'row-comedy' },
      { name: 'Crime', id: '80', row: 'row-crime' },
      { name: 'Documentary', id: '99', row: 'row-documentary' },
      { name: 'Drama', id: '18', row: 'row-drama' },
      { name: 'Family', id: '10751', row: 'row-family' },
      { name: 'Fantasy', id: '14', row: 'row-fantasy' },
      { name: 'Horror', id: '27', row: 'row-horror' },
      { name: 'Mystery', id: '9648', row: 'row-mystery' },
      { name: 'Romance', id: '10749', row: 'row-romance' },
      { name: 'Science Fiction', id: '878', row: 'row-scifi' },
      { name: 'Thriller', id: '53', row: 'row-thriller' },
      { name: 'Animation', id: '16', row: 'row-animation' }
    ];

    genres.forEach(g => {
      this.loadCategory(g.name, g.row, () => api.discoverMovies({ with_genres: g.id }));
    });
  },

  async loadHeroAndTrending() {
    try {
      const trending = await api.getTrending('week');
      if (trending && trending.results && trending.results.length > 0) {
        
        // Use top 5 trending movies for the Hero Slider
        const heroMovies = trending.results.slice(0, 5);
        banner.render(heroMovies, 'movie');
        
        const heroSwiper = slider.initHeroSlider();
        
        if (heroSwiper) {
            // Load trailer for the very first slide immediately
            setTimeout(() => {
                banner.loadTrailerForSlide(heroSwiper.realIndex);
            }, 1000); // slight delay to allow smooth initial UI render
            
            // Load trailers dynamically when slide changes
            heroSwiper.on('slideChangeTransitionEnd', () => {
                banner.loadTrailerForSlide(heroSwiper.realIndex);
            });
        }
        
        ui.renderRow('row-trending', 'Trending Movies', trending.results);
        slider.initRowSliders();
      }
    } catch (err) {
      console.error('[Home] Failed to load hero/trending', err);
    }
  },

  async loadCategory(title, containerId, fetchFunc, type = 'movie') {
    try {
      // Skeletons are already in the DOM via injectRowContainers
      const response = await fetchFunc();
      if (response && response.results && response.results.length > 0) {
        ui.renderRow(containerId, title, response.results, type);
        slider.initRowSliders();
      } else {
        document.getElementById(containerId).style.display = 'none';
      }
    } catch (err) {
      console.error(`[Home] Failed to load ${title}`, err);
      document.getElementById(containerId).style.display = 'none';
    }
  },

  injectRowContainers() {
    const container = document.getElementById('content-rows-container');
    if (!container) return;
    
    const rows = [
      'row-trending', 'row-popular', 'row-toprated', 'row-upcoming', 'row-nowplaying',
      'row-trending-tv', 'row-popular-tv',
      'row-action', 'row-adventure', 'row-comedy', 'row-crime', 'row-documentary',
      'row-drama', 'row-family', 'row-fantasy', 'row-horror', 'row-mystery',
      'row-romance', 'row-scifi', 'row-thriller', 'row-animation'
    ];

    const html = rows.map(id => `
      <div id="${id}" class="content-row">
        <div class="skeleton-row" style="display:flex; gap:20px; overflow:hidden; padding: 20px;">
          ${ui.getRowSkeletonHTML()}
        </div>
      </div>
    `).join('');
    
    container.innerHTML += html;
  }
};
