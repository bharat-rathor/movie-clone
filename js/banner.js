import { config } from './config.js';
import { helper } from './helper.js';
import { api } from './api.js';

export const banner = {
  movies: [],
  
  render(moviesArray, type = 'movie') {
    const wrapper = document.getElementById('hero-wrapper');
    if (!wrapper) return;
    
    // Ensure we are working with an array (handle legacy calls)
    this.movies = Array.isArray(moviesArray) ? moviesArray.slice(0, 5) : [moviesArray];
    
    let html = '';
    
    this.movies.forEach((movie, index) => {
        const backdrop = movie.backdrop_path ? `${config.IMG_BASE}${movie.backdrop_path}` : '';
        const title = movie.title || movie.name || 'Unknown';
        const overview = helper.truncateText(movie.overview, 180);
        const rating = helper.formatRating(movie.vote_average);
        const year = helper.getYear(movie.release_date || movie.first_air_date);
        
        const detailUrl = window.location.pathname.includes('pages/') 
          ? `../movies/movie-details.html?id=${movie.id}&type=${movie.media_type || type}`
          : `pages/movies/movie-details.html?id=${movie.id}&type=${movie.media_type || type}`;

        html += `
          <div class="swiper-slide" data-index="${index}" data-id="${movie.id}" data-type="${movie.media_type || type}" style="background-color: #000; overflow: hidden; position: relative;">
            
            <!-- Trailer Container -->
            <div class="hero-trailer-container" id="trailer-container-${index}" style="position: absolute; inset: 0; z-index: 0; opacity: 0; transition: opacity 1s ease;"></div>
            
            <!-- Backdrop Fallback -->
            <div class="hero-backdrop" id="backdrop-${index}" style="position: absolute; inset: 0; background-image: url('${backdrop}'); background-size: cover; background-position: center; z-index: 1; transition: opacity 1s ease;"></div>
            
            <!-- Gradient Overlay -->
            <div style="position: absolute; inset: 0; background: linear-gradient(90deg, rgba(7,8,13,0.95) 0%, rgba(7,8,13,0.5) 45%, rgba(7,8,13,0) 100%); z-index: 2; pointer-events: none;"></div>
            <div style="position: absolute; inset: 0; background: linear-gradient(0deg, rgba(7,8,13,0.9) 0%, transparent 40%); z-index: 2; pointer-events: none;"></div>

            <div class="hero-slide" style="position: relative; z-index: 3; height: 100%; display: flex; align-items: center;">
              <div class="hero-content w-100 d-flex align-items-center" style="gap:40px;">
                <div style="display:none;" class="d-none d-lg-block">
                    <img src="${movie.poster_path ? config.IMG_BASE_W500 + movie.poster_path : ''}" style="width:280px; border-radius:12px; box-shadow:0 15px 40px rgba(0,0,0,0.8);" alt="${title} Poster">
                </div>
                <div style="max-width: 800px;">
                  <h1 class="hero-title" style="font-size: clamp(2.5rem, 6vw, 4.5rem); font-family: var(--font-heading); font-weight: 800; line-height: 1.1; margin-bottom: 20px; text-shadow:0 4px 10px rgba(0,0,0,0.8);">${title}</h1>
                  <div class="hero-meta" style="margin-bottom:20px; font-size: 1.1rem; display: flex; gap: 15px; align-items: center;">
                    <span class="rating" style="color: var(--accent-gold, #f5a623); font-weight: bold;"><i class="fas fa-star"></i> ${rating}</span>
                    <span style="font-weight:bold;">${year}</span>
                    <span class="badge" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(5px); border: 1px solid rgba(255,255,255,0.2);">${(movie.media_type || type) === 'tv' ? 'TV Series' : 'Movie'}</span>
                    ${movie.genre_ids ? `<span class="badge bg-transparent border border-secondary">${movie.genre_ids.length > 0 ? 'HD' : ''}</span>` : ''}
                  </div>
                  <p class="hero-desc" style="font-size:1.15rem; line-height:1.6; color: #ddd; margin-bottom:30px; text-shadow: 0 2px 4px rgba(0,0,0,0.8);">${overview}</p>
                  <div class="hero-actions action-group d-flex gap-3 align-items-center">
                    <a href="${detailUrl}" class="btn-play btn btn-primary" style="padding:14px 36px; border-radius:50px; font-weight:bold; background: linear-gradient(135deg, var(--accent-gold, #f5a623), #ffc107); color: #000; border:none; box-shadow: 0 10px 20px rgba(245, 166, 35, 0.3);"><i class="fas fa-play"></i> Play Trailer</a>
                    <a href="${detailUrl}" class="btn-info btn btn-outline-light" style="padding:14px 36px; border-radius:50px; font-weight:bold; background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); border:1px solid rgba(255,255,255,0.3);"><i class="fas fa-info-circle me-2"></i> More Info</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
    });

    wrapper.innerHTML = html;
  },

  async loadTrailerForSlide(index) {
    if (!this.movies[index]) return;
    
    // Clear other iframes to save memory/bandwidth
    document.querySelectorAll('.hero-trailer-container').forEach(c => c.innerHTML = '');
    document.querySelectorAll('.hero-backdrop').forEach(b => b.style.opacity = '1');

    const movie = this.movies[index];
    const type = movie.media_type || 'movie';
    const container = document.getElementById(`trailer-container-${index}`);
    const backdrop = document.getElementById(`backdrop-${index}`);
    
    if (!container) return;

    try {
        const details = type === 'tv' ? await api.getTVDetails(movie.id) : await api.getMovieDetails(movie.id);
        const videos = details?.videos?.results || [];
        const officialTrailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') || videos.find(v => v.site === 'YouTube');

        if (officialTrailer) {
            // Embed iframe ensuring 16:9 aspect ratio coverage
            container.innerHTML = `
                <iframe 
                    src="https://www.youtube.com/embed/${officialTrailer.key}?autoplay=1&mute=1&controls=0&modestbranding=1&loop=1&playlist=${officialTrailer.key}&playsinline=1&rel=0&iv_load_policy=3" 
                    frameborder="0" 
                    allow="autoplay; encrypted-media" 
                    style="position:absolute; top:50%; left:50%; width:100vw; height:56.25vw; min-height:100vh; min-width:177.77vh; transform:translate(-50%, -50%); pointer-events:none;">
                </iframe>
            `;
            
            // Wait for iframe to load visually before fading out backdrop
            setTimeout(() => {
                container.style.opacity = '1';
                setTimeout(() => {
                    if (backdrop) backdrop.style.opacity = '0';
                }, 500);
            }, 1500);
        }
    } catch (err) {
        console.error('[Banner] Failed to load trailer:', err);
    }
  }
};
