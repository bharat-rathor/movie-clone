import { home } from './home.js';
import { storage } from './storage.js';
import { tvShows } from './tvShows.js';
import { movieDetails } from './movieDetails.js';
import { search } from './search.js';
import { genres } from './genres.js';
import { watchlist } from './watchlist.js';
import { continueWatching } from './continueWatching.js';
import { favorites } from './favorites.js';
import { api } from './api.js';
import { ui } from './ui.js';
import { banner } from './banner.js';
import { slider } from './slider.js';

class App {
  constructor() {
    this.init();
    window.app = this; 
  }

  init() {
    ui.renderNavbarAndSidebar();
    const path = window.location.pathname;

    if (path.includes('home.html')) {
      home.init();
      continueWatching.init();
    } else if (path.includes('movies.html') && !path.includes('movie-details')) {
      this.initGridPage((page) => api.getPopularMovies(page), 'movies-grid', 'movie');
    } else if (path.includes('series.html') && !path.includes('series-details')) {
      this.initGridPage((page) => api.getPopularTV(page), 'series-grid', 'tv');
    } else if (path.includes('detail.html') || path.includes('movie-details.html') || path.includes('series-details.html')) {
      movieDetails.init();
    } else if (path.includes('search.html')) {
      search.init();
    } else if (path.includes('genre.html')) {
      genres.init();
    } else if (path.includes('watchlist.html')) {
      watchlist.init();
    } else if (path.includes('favorites.html')) {
      favorites.init();
    } else if (path.includes('trending.html')) {
      this.initGridPage((page) => api.getTrending('day', page), 'trending-grid', 'movie');
    } else if (path.includes('history.html')) {
      this.initLocalGridPage('history-grid', 'history');
    } else if (path.includes('downloads.html')) {
      this.initLocalGridPage('downloads-grid', 'downloads');
    } else if (path.includes('anime.html')) {
      this.initGridPage((page) => api.discoverMovies({ page, with_genres: '16', with_original_language: 'ja' }), 'anime-grid', 'movie');
    } else if (path.includes('kids.html')) {
      this.initGridPage((page) => api.discoverMovies({ page, with_genres: '10751,16' }), 'kids-grid', 'movie');
    }
  }

  async initLocalGridPage(gridId, type) {
    const container = document.getElementById(gridId);
    if (!container) return;
    const resultsCount = document.getElementById('results-count');
    
    // Simulate empty state for history and downloads
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 5rem 0; color: var(--text-muted);">
        <i class="fas fa-box-open" style="font-size: 4rem; color: var(--accent-gold); margin-bottom: 1rem; opacity: 0.5;"></i>
        <h3>Nothing here yet</h3>
        <p>Your ${type} list is currently empty. Start exploring to add items!</p>
        <a href="../../pages/movies/movies.html" class="btn-sf btn-primary px-4 py-2 mt-3 rounded-pill">Explore Movies</a>
      </div>
    `;
    if (resultsCount) resultsCount.textContent = "0 items found";
  }

  async initGridPage(fetchFunc, gridId, type) {
    try {
      const container = document.getElementById(gridId);
      const btnLoadMore = document.getElementById('btn-load-more');
      if (!container) return;
      
      // Hide old load more button
      if (btnLoadMore) btnLoadMore.style.display = 'none';
      
      let paginationContainer = document.getElementById('sf-pagination-container');
      if (!paginationContainer) {
          paginationContainer = document.createElement('div');
          paginationContainer.id = 'sf-pagination-container';
          paginationContainer.className = 'w-100 d-flex justify-content-center mt-5 mb-5';
          container.after(paginationContainer);
      }
      
      const filterGenre = document.getElementById('filter-genre');
      const filterLang = document.getElementById('filter-lang');
      const filterYear = document.getElementById('filter-year');
      const sortBy = document.getElementById('sort-by');
      const filterStatus = document.getElementById('filter-status');

      // Populate Genres dynamically
      if (filterGenre && filterGenre.options.length <= 1) {
          api.getGenres(type).then(data => {
              if (data && data.genres) {
                  data.genres.forEach(g => {
                      const opt = document.createElement('option');
                      opt.value = g.id;
                      opt.textContent = g.name;
                      filterGenre.appendChild(opt);
                  });
              }
          });
      }

      // Populate Languages statically
      if (filterLang && filterLang.options.length <= 1) {
          const langs = [
              {v:'en', n:'English'}, {v:'hi', n:'Hindi'}, {v:'es', n:'Spanish'}, 
              {v:'ko', n:'Korean'}, {v:'ja', n:'Japanese'}, {v:'fr', n:'French'},
              {v:'te', n:'Telugu'}, {v:'ta', n:'Tamil'}
          ];
          langs.forEach(l => {
              const opt = document.createElement('option');
              opt.value = l.v;
              opt.textContent = l.n;
              filterLang.appendChild(opt);
          });
      }
      
      const urlParams = new URLSearchParams(window.location.search);
      let currentPage = parseInt(urlParams.get('page')) || 1;
      let isFetching = false;
      
      const renderPagination = (current, total) => {
        const maxPagesToShow = 5;
        let startPage = Math.max(1, current - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(total, startPage + maxPagesToShow - 1);
        
        if (endPage - startPage + 1 < maxPagesToShow) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }

        let html = `<nav aria-label="Page navigation"><ul class="pagination justify-content-center" style="gap: 5px;">`;
        
        html += `<li class="page-item ${current === 1 ? 'disabled' : ''}">
                   <a class="page-link sf-page-link" href="#" data-page="${current - 1}"><i class="fas fa-chevron-left"></i></a>
                 </li>`;
        
        if (startPage > 1) {
            html += `<li class="page-item"><a class="page-link sf-page-link" href="#" data-page="1">1</a></li>`;
            if (startPage > 2) html += `<li class="page-item disabled"><span class="page-link sf-page-link border-0 bg-transparent text-muted" style="pointer-events: none;">...</span></li>`;
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<li class="page-item ${i === current ? 'active' : ''}">
                       <a class="page-link sf-page-link" href="#" data-page="${i}">${i}</a>
                     </li>`;
        }
        
        if (endPage < total) {
            if (endPage < total - 1) html += `<li class="page-item disabled"><span class="page-link sf-page-link border-0 bg-transparent text-muted" style="pointer-events: none;">...</span></li>`;
            html += `<li class="page-item"><a class="page-link sf-page-link" href="#" data-page="${total}">${total}</a></li>`;
        }

        html += `<li class="page-item ${current === total ? 'disabled' : ''}">
                   <a class="page-link sf-page-link" href="#" data-page="${current + 1}"><i class="fas fa-chevron-right"></i></a>
                 </li>`;
                 
        html += `</ul></nav>`;
        return html;
      };
      
      const loadData = async (page) => {
        if (isFetching) return;
        isFetching = true;
        
        container.innerHTML = '<div style="display:flex; flex-wrap:wrap; gap:20px; padding: 20px; width: 100%;">' + ui.getRowSkeletonHTML() + ui.getRowSkeletonHTML() + '</div>';
        
        let response;
        const hasFilters = filterGenre || filterLang || filterYear || sortBy || filterStatus;
        
        if (hasFilters && typeof api.fetch === 'function') {
            let params = { page };
            if (sortBy) params.sort_by = sortBy.value === 'popular' ? 'popularity.desc' : sortBy.value === 'latest' ? 'primary_release_date.desc' : sortBy.value === 'rating' ? 'vote_average.desc' : 'popularity.desc';
            
            if (params.sort_by === 'vote_average.desc') params['vote_count.gte'] = 200;
            if (filterGenre && filterGenre.value !== 'all') params.with_genres = filterGenre.value;
            if (filterLang && filterLang.value !== 'all') params.with_original_language = filterLang.value;
            
            if (filterYear) {
                if (filterYear.value === 'older') {
                   params[type === 'tv' ? 'first_air_date.lte' : 'primary_release_date.lte'] = '2019-12-31';
                } else if (filterYear.value === '2020-2022') {
                   params[type === 'tv' ? 'first_air_date.gte' : 'primary_release_date.gte'] = '2020-01-01';
                   params[type === 'tv' ? 'first_air_date.lte' : 'primary_release_date.lte'] = '2022-12-31';
                } else if (filterYear.value !== 'all') {
                   params[type === 'tv' ? 'first_air_date_year' : 'primary_release_year'] = filterYear.value;
                }
            }
            
            if (filterStatus && filterStatus.value !== 'all') {
                params.with_status = filterStatus.value === 'returning' ? 1 : filterStatus.value === 'ended' ? 3 : 0;
            }
            
            response = await api.fetch(`/discover/${type}`, params);
        } else {
            response = await fetchFunc(page);
        }
        
        // Populate Hero Slider on first load if it exists
        if (page === 1 && response && response.results && response.results.length > 0) {
            const heroWrapper = document.getElementById('hero-wrapper');
            if (heroWrapper) {
                // Use top 5 results for the Hero Slider
                const heroMovies = response.results.slice(0, 5);
                banner.render(heroMovies, type);
                
                const heroSwiper = slider.initHeroSlider();
                
                if (heroSwiper) {
                    setTimeout(() => {
                        banner.loadTrailerForSlide(heroSwiper.realIndex);
                    }, 1000);
                    
                    heroSwiper.on('slideChangeTransitionEnd', () => {
                        banner.loadTrailerForSlide(heroSwiper.realIndex);
                    });
                }
            } else {
                // Fallback for legacy static hero
                const featuredHero = document.getElementById('featured-hero');
                if (featuredHero) {
                    const randomFeatured = response.results[Math.floor(Math.random() * response.results.length)];
                    const backdrop = randomFeatured.backdrop_path ? `https://image.tmdb.org/t/p/original${randomFeatured.backdrop_path}` : '';
                    const title = randomFeatured.title || randomFeatured.name;
                    const rating = randomFeatured.vote_average ? randomFeatured.vote_average.toFixed(1) : 'N/A';
                    const year = (randomFeatured.release_date || randomFeatured.first_air_date || '').substring(0, 4);
                    
                    featuredHero.style.backgroundImage = `url('${backdrop}')`;
                    
                    const heroTitle = featuredHero.querySelector('.hero-title');
                    if (heroTitle) heroTitle.textContent = title;
                    
                    const heroRating = featuredHero.querySelector('.rating');
                    if (heroRating) heroRating.innerHTML = `<i class="ri-star-fill"></i> ${rating}`;
                    
                    const heroYear = featuredHero.querySelector('.year');
                    if (heroYear) heroYear.textContent = year;
                }
            }
        }

        if (response && response.results) {
          const resultsCount = document.getElementById('results-count');
          if (resultsCount) {
              resultsCount.textContent = `Showing page ${page} of ${response.total_pages}`;
          }
          const newHtml = response.results.map(item => ui.getCardHTML(item, type)).join('');
          
          container.innerHTML = newHtml;
          container.style.display = 'grid';
          container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
          container.style.gap = '20px';
          
          // Render numeric pagination (TMDB max page is 500)
          paginationContainer.innerHTML = renderPagination(page, Math.min(500, response.total_pages));
          
          // Attach events to new pagination
          const links = paginationContainer.querySelectorAll('.sf-page-link[data-page]');
          links.forEach(link => {
              link.addEventListener('click', (e) => {
                  e.preventDefault();
                  const targetPage = parseInt(e.currentTarget.getAttribute('data-page'));
                  if (targetPage && targetPage !== page) {
                      currentPage = targetPage;
                      
                      // Update URL for stateful dynamic pagination
                      const newUrl = new URL(window.location.href);
                      newUrl.searchParams.set('page', currentPage);
                      window.history.pushState({ path: newUrl.href }, '', newUrl.href);
                      
                      loadData(currentPage);
                      window.scrollTo({ top: container.offsetTop - 100, behavior: 'smooth' });
                  }
              });
          });
        }
        isFetching = false;
      };

      // Initialize Custom UI Selects
      if (typeof ui.initCustomSelects === 'function') {
          ui.initCustomSelects();
      }

      // Add Event Listeners for filters
      const filters = [filterGenre, filterLang, filterYear, sortBy, filterStatus];
      filters.forEach(f => {
          if (f) {
              f.addEventListener('change', () => {
                  currentPage = 1;
                  loadData(currentPage);
              });
          }
      });

      await loadData(currentPage);
      
    } catch(err) {
      console.error(err);
    }
  }

  toggleWatchlist(btn, movie) {
    const added = storage.toggleWatchlist(movie);
    if (added) {
      btn.classList.add('active');
      btn.innerHTML = '<i class="ri-check-line"></i>';
    } else {
      btn.classList.remove('active');
      btn.innerHTML = '<i class="ri-add-line"></i>';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
