import { api } from './api.js';

export class UI {
  /**
   * Generates HTML for a standard movie card
   */
  static createMovieCard(movie) {
    const title = movie.title || movie.name;
    const releaseDate = movie.release_date || movie.first_air_date || '';
    const year = releaseDate ? releaseDate.split('-')[0] : 'N/A';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'NR';
    const posterUrl = api.getImageUrl(movie.poster_path);
    
    // Fallback image handling handled in API, but double check
    return `
      <div class="swiper-slide w-40 sm:w-48">
        <a href="pages/movie-detail.html?id=${movie.id}" class="block group relative movie-card rounded-lg overflow-hidden bg-gray-800 border border-gray-700/50 aspect-[2/3]">
          
          <img src="${posterUrl}" alt="${title}" loading="lazy" class="w-full h-full object-cover">
          
          <!-- Rating Badge -->
          <div class="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-yellow-500 text-xs font-bold px-2 py-1 rounded flex items-center gap-1 border border-white/10 z-20">
            <i class="fa-solid fa-star text-[10px]"></i> ${rating}
          </div>
          
          <!-- Hover Overlay -->
          <div class="overlay absolute inset-0 flex flex-col justify-end p-4 z-10">
            <h3 class="text-white font-bold text-sm leading-tight mb-1 truncate">${title}</h3>
            <div class="flex items-center text-gray-300 text-xs gap-2">
              <span>${year}</span>
              <span class="w-1 h-1 bg-gray-500 rounded-full"></span>
              <span class="uppercase">${movie.original_language || 'EN'}</span>
            </div>
            
            <div class="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
              <button class="bg-brand hover:bg-brand-hover text-white rounded-full w-8 h-8 flex items-center justify-center transition-colors">
                <i class="fa-solid fa-play text-xs pl-0.5"></i>
              </button>
              <button class="bg-white/20 hover:bg-white/30 text-white rounded-full w-8 h-8 flex items-center justify-center backdrop-blur-sm border border-white/20 transition-colors">
                <i class="fa-solid fa-plus text-xs"></i>
              </button>
            </div>
          </div>
        </a>
      </div>
    `;
  }

  /**
   * Renders skeletons for loading states
   */
  static renderSkeletons(containerId, count = 10) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="swiper-slide w-40 sm:w-48">
          <div class="animate-pulse flex space-x-4">
            <div class="rounded-lg bg-gray-800 h-[240px] sm:h-[288px] w-full border border-gray-700"></div>
          </div>
        </div>
      `;
    }
    container.innerHTML = html;
  }

  /**
   * Update the Hero Banner
   */
  static renderHero(movie) {
    if (!movie) return;
    
    const title = movie.title || movie.name;
    const releaseDate = movie.release_date || movie.first_air_date || '';
    const year = releaseDate ? releaseDate.split('-')[0] : '';
    const backdropUrl = api.getImageUrl(movie.backdrop_path, 'original');
    
    const imgEl = document.getElementById('hero-image');
    if (imgEl) {
      imgEl.src = backdropUrl;
      imgEl.classList.remove('opacity-50');
      imgEl.classList.add('opacity-100');
    }
    
    const titleEl = document.getElementById('hero-title');
    if (titleEl) titleEl.textContent = title;
    
    const descEl = document.getElementById('hero-overview');
    if (descEl) descEl.textContent = movie.overview || 'No overview available.';
    
    const yearEl = document.getElementById('hero-year');
    if (yearEl) yearEl.textContent = year;
    
    const badgeEl = document.getElementById('hero-badge');
    if (badgeEl) badgeEl.classList.remove('hidden');

    const playBtn = document.getElementById('hero-play-btn');
    const infoBtn = document.getElementById('hero-info-btn');
    if (playBtn) playBtn.href = `pages/movie-detail.html?id=${movie.id}&play=true`;
    if (infoBtn) infoBtn.href = `pages/movie-detail.html?id=${movie.id}`;
  }

  /**
   * Render a list of movies into a container
   */
  static renderMovieGrid(containerId, movies) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!movies || movies.length === 0) {
      container.innerHTML = `<div class="p-4 text-gray-400">No movies found.</div>`;
      return;
    }
    
    const html = movies.map(movie => this.createMovieCard(movie)).join('');
    container.innerHTML = html;
  }
}
