import { api } from './api.js';
import { config } from './config.js';
import { helper } from './helper.js';
import { ui } from './ui.js';
import { slider } from './slider.js';
import { storage } from './storage.js';

export const movieDetails = {
  async init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const type = params.get('type') || 'movie';

    if (!id) {
      this.showError("Invalid Media ID");
      return;
    }

    try {
      const data = type === 'movie' ? await api.getMovieDetails(id) : await api.getTVDetails(id);
      if (!data) throw new Error("Media data not found");
      
      data.media_type = type; 
      storage.addToRecentlyViewed(data);
      storage.addToContinueWatching(data);

      this.renderFullPage(data, type);
      
    } catch (err) {
      console.error(err);
      this.showError(err.message);
    }
  },

  showError(message) {
    const container = document.getElementById('details-container') || document.body;
    container.innerHTML = `<div style="padding: 100px; text-align:center; color: white;">
      <i class="fas fa-exclamation-triangle" style="font-size: 3rem; color: #ff4444; margin-bottom: 20px;"></i>
      <h3>Oops! Something went wrong.</h3>
      <p style="color: #aaa;">${message}</p>
      <a href="javascript:history.back()" class="btn btn-outline-light mt-3 rounded-pill px-4">Go Back</a>
    </div>`;
  },

  renderFullPage(item, type) {
    const isSaved = storage.isInWatchlist(item.id);
    const isLiked = storage.getFavorites().some(f => String(f.id) === String(item.id));
    
    const title = item.title || item.name;
    const releaseYear = helper.getYear(item.release_date || item.first_air_date);
    const runtime = type === 'movie' ? (item.runtime ? `${item.runtime} min` : 'N/A') : (item.seasons ? `${item.number_of_seasons} Seasons` : 'N/A');
    const rating = helper.formatRating(item.vote_average);
    const backdrop = item.backdrop_path ? `${config.IMG_BASE}${item.backdrop_path}` : '';
    const logo = item.images?.logos?.[0]?.file_path ? `${config.IMG_BASE_W500}${item.images.logos[0].file_path}` : null;

    const genresHtml = (item.genres || []).map(g => `<span class="badge-rating text-decoration-none" style="font-weight:400; border:1px solid var(--text-muted); padding:3px 8px; border-radius:4px;">${g.name}</span>`).join('');
    
    // Crew (Director, Studio, Languages)
    const director = item.credits?.crew?.find(c => c.job === 'Director')?.name || 'N/A';
    const companies = item.production_companies?.map(c => c.name).join(', ') || 'N/A';
    const languages = item.spoken_languages?.map(l => l.english_name || l.name).join(', ') || 'N/A';
    const countries = item.production_countries?.map(c => c.name).join(', ') || 'N/A';
    
    const html = `
      <div class="hero-details" style="background-image: linear-gradient(to top, var(--bg-base) 0%, transparent 100%), url('${backdrop}'); position:relative; min-height:85vh; display:flex; align-items:flex-end; padding-bottom:50px;">
          <div class="hero-content container-fluid px-3 px-md-5">
              ${logo ? `<img src="${logo}" style="max-height:150px; max-width:100%; object-fit:contain; margin-bottom:20px;">` : `<h1 class="meta-title" style="font-weight:800; text-shadow:0 4px 10px rgba(0,0,0,0.8); color:white;">${title}</h1>`}
              
              ${item.tagline ? `<h4 style="color:var(--text-secondary); font-weight:400; font-style:italic; margin-bottom:20px; text-shadow:0 2px 5px rgba(0,0,0,0.8);">"${item.tagline}"</h4>` : ''}

              <div class="meta-badges" style="margin-bottom:25px; display:flex; gap:15px; align-items:center; flex-wrap:wrap; color:white;">
                  <span class="badge-imdb" style="background:#f5c518; color:black; font-weight:800; padding:4px 8px; border-radius:4px;"><i class="fas fa-star me-1"></i>${rating}</span>
                  <span class="badge-rating" style="border:1px solid var(--text-muted); padding:3px 8px; border-radius:4px; font-weight:600;">${item.vote_count} Votes</span>
                  <span style="font-weight:600; font-size:1.1rem;">${releaseYear}</span>
                  <span style="font-weight:600; font-size:1.1rem;">${runtime}</span>
                  <span class="ms-2 d-flex gap-2">${genresHtml}</span>
              </div>
              
              <p class="meta-desc" style="max-width:800px; font-size:1.2rem; line-height:1.6; text-shadow:0 2px 5px rgba(0,0,0,0.8); color:#ddd;">${item.overview || 'No description available for this title.'}</p>
              
              <div class="action-group mt-4 d-flex gap-3 align-items-center">
                  <button class="btn btn-primary" style="padding:15px 30px; font-size:1.2rem; font-weight:700; border-radius:8px; background:var(--accent-purple, #6c5ce7); border:none; color:white;">
                      <i class="fas fa-play me-2"></i> Watch Now
                  </button>
                  
                  <button class="btn btn-outline-light" id="btn-trailer" style="padding:15px 30px; font-size:1.2rem; font-weight:700; border-radius:8px; border:2px solid white; background:rgba(255,255,255,0.1); backdrop-filter:blur(5px); color:white;">
                      <i class="fas fa-film me-2"></i> Trailer
                  </button>
                  
                  <button class="btn-icon-circle ${isSaved ? 'active' : ''}" id="btn-watchlist" title="Watchlist" style="width:60px; height:60px; border-radius:50%; border:2px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.1); color:white; font-size:1.2rem;">
                      <i class="${isSaved ? 'fas fa-check' : 'fas fa-plus'}"></i>
                  </button>
                  <button class="btn-icon-circle ${isLiked ? 'active' : ''}" id="btn-like" title="Like" style="width:60px; height:60px; border-radius:50%; border:2px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.1); color:white; font-size:1.2rem;">
                      <i class="fas fa-heart"></i>
                  </button>
              </div>
          </div>
      </div>

      <div class="container-fluid px-3 px-md-5 pb-5 mt-5">
          <div class="row">
              <!-- Left Column: Cast & Videos/Images -->
              <div class="col-lg-8 pe-lg-5">
                  
                  <h3 class="mb-4 text-white" style="font-weight:700;"><i class="fas fa-users text-primary me-2"></i>Cast</h3>
                  <div class="swiper cast-swiper mb-5">
                      <div class="swiper-wrapper" id="cast-wrapper"></div>
                  </div>

                  <h3 class="mb-4 text-white" style="font-weight:700;"><i class="fas fa-image text-success me-2"></i>Media & Posters</h3>
                  <div class="row mb-5" id="media-wrapper"></div>
                  
                  <h3 class="mb-4 text-white" style="font-weight:700;"><i class="fas fa-video text-danger me-2"></i>Videos & Clips</h3>
                  <div class="row mb-5" id="videos-wrapper"></div>
              </div>

              <!-- Right Column: Metadata Details -->
              <div class="col-lg-4">
                  <div class="metadata-card" style="background:rgba(255,255,255,0.05); padding:30px; border-radius:12px; border:1px solid rgba(255,255,255,0.1);">
                      <h4 class="mb-4 text-white border-bottom pb-3" style="border-color:rgba(255,255,255,0.1)!important;">About This Title</h4>
                      
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">Status</span>
                          <span class="text-white fw-bold">${item.status || 'Released'}</span>
                      </div>
                      ${type === 'movie' ? `
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">Budget</span>
                          <span class="text-white fw-bold">${item.budget ? '$' + (item.budget/1000000).toFixed(1) + 'M' : 'N/A'}</span>
                      </div>
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">Revenue</span>
                          <span class="text-white fw-bold">${item.revenue ? '$' + (item.revenue/1000000).toFixed(1) + 'M' : 'N/A'}</span>
                      </div>
                      ` : `
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">First Aired</span>
                          <span class="text-white fw-bold">${item.first_air_date || 'N/A'}</span>
                      </div>
                      `}
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">Director</span>
                          <span class="text-white fw-bold">${director}</span>
                      </div>
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">Studio / Companies</span>
                          <span class="text-white fw-bold">${companies}</span>
                      </div>
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">Spoken Languages</span>
                          <span class="text-white fw-bold">${languages}</span>
                      </div>
                      <div class="meta-row mb-3">
                          <span class="text-muted d-block" style="font-size:0.85rem; text-transform:uppercase;">Country</span>
                          <span class="text-white fw-bold">${countries}</span>
                      </div>
                  </div>
              </div>
          </div>

          <div class="mt-5 pt-4 border-top" style="border-color: rgba(255,255,255,0.1) !important;">
              <h3 class="mb-4 text-white" style="font-weight:700;"><i class="fas fa-layer-group text-warning me-2"></i>More Like This</h3>
              <div class="related-grid" id="related-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:20px;"></div>
          </div>
          
          <div class="mt-5 pt-4 border-top" style="border-color: rgba(255,255,255,0.1) !important;">
              <h3 class="mb-4 text-white" style="font-weight:700;"><i class="fas fa-thumbs-up text-info me-2"></i>Recommendations</h3>
              <div class="related-grid" id="recommendations-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:20px;"></div>
          </div>
      </div>
    `;

    document.getElementById('details-container').innerHTML = html;
    
    this.injectCast(item.credits?.cast);
    this.injectMedia(item.images?.backdrops, item.images?.posters);
    this.injectVideos(item.videos?.results);
    this.injectSimilar(item.similar?.results, type);
    this.injectRecommendations(item.recommendations?.results, type);
    this.bindEvents(item);
  },

  injectCast(cast) {
    if (!cast) return;
    const castHtml = cast.slice(0, 15).map(a => `
        <div class="swiper-slide">
            <div class="text-decoration-none d-block text-center">
                <img src="${a.profile_path ? config.IMG_BASE_W500 + a.profile_path : '../assets/images/no-avatar.png'}" class="cast-img" alt="${a.name}" style="width:100px; height:100px; border-radius:50%; object-fit:cover; margin-bottom:10px; border:2px solid transparent;">
                <div class="cast-name" style="color:white; font-size:0.9rem;">${a.name}</div>
                <div class="cast-role" style="color:#aaa; font-size:0.8rem;">${a.character}</div>
            </div>
        </div>
    `).join('');
    document.getElementById('cast-wrapper').innerHTML = castHtml;
    
    if (typeof Swiper !== 'undefined') {
      new Swiper('.cast-swiper', {
          slidesPerView: 3, spaceBetween: 20, freeMode: true,
          breakpoints: { 640: { slidesPerView: 4 }, 768: { slidesPerView: 6 }, 1024: { slidesPerView: 8 } }
      });
    }
  },

  injectMedia(backdrops, posters) {
    const wrapper = document.getElementById('media-wrapper');
    if (!wrapper) return;
    const imgs = [...(backdrops||[]).slice(0,2), ...(posters||[]).slice(0,2)];
    if(imgs.length === 0) {
      wrapper.innerHTML = '<p class="text-muted px-3">No images available.</p>';
      return;
    }
    wrapper.innerHTML = imgs.map(s => `
        <div class="col-6 col-md-3 mb-3">
            <img src="${config.IMG_BASE_W500}${s.file_path}" class="w-100 rounded shadow-sm border border-secondary" style="height:140px; object-fit:cover;" loading="lazy">
        </div>
    `).join('');
  },
  
  injectVideos(videos) {
    const wrapper = document.getElementById('videos-wrapper');
    if (!wrapper) return;
    if(!videos || videos.length === 0) {
      wrapper.innerHTML = '<p class="text-muted px-3">No videos available.</p>';
      return;
    }
    const filtered = videos.filter(v => v.site === 'YouTube').slice(0,2);
    wrapper.innerHTML = filtered.map(v => `
      <div class="col-12 col-md-6 mb-3">
        <iframe width="100%" height="220" style="border-radius:10px; border:none;" src="https://www.youtube.com/embed/${v.key}?rel=0" allowfullscreen></iframe>
        <div style="color:white; margin-top:5px; font-size:0.9rem;">${v.name} - <span class="text-muted">${v.type}</span></div>
      </div>
    `).join('');
  },

  injectSimilar(items, type) {
    const el = document.getElementById('related-grid');
    if (el && items) el.innerHTML = items.slice(0,12).map(r => ui.getCardHTML(r, type)).join('');
  },

  injectRecommendations(items, type) {
    const el = document.getElementById('recommendations-grid');
    if (el && items) el.innerHTML = items.slice(0,12).map(r => ui.getCardHTML(r, type)).join('');
  },

  bindEvents(item) {
    const btnTrailer = document.getElementById('btn-trailer');
    if (btnTrailer) {
      btnTrailer.addEventListener('click', () => {
        const videos = item.videos?.results || [];
        const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') || videos.find(v => v.site === 'YouTube');
        
        if (trailer) {
          const modalHtml = `
              <div id="trailer-modal" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.95); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(5px);">
                  <div style="position:absolute; top:30px; left:40px; font-size:1.2rem; font-weight:600; color:white; cursor:pointer; padding:10px 20px; background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.3); border-radius:30px; display:flex; align-items:center; gap:10px; transition:0.3s; z-index:10000;" onclick="document.getElementById('trailer-modal').remove()" onmouseover="this.style.background='rgba(255,255,255,0.2)';" onmouseout="this.style.background='rgba(255,255,255,0.1)';">
                      <i class="fas fa-arrow-left"></i> <span class="d-none d-md-inline">Back to Movie</span>
                  </div>
                  <iframe style="width:95vw; height:55vw; max-width:1100px; max-height:650px; border-radius:10px; box-shadow:0 0 30px rgba(0,0,0,1);" src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&modestbranding=1" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
              </div>
          `;
          document.body.insertAdjacentHTML('beforeend', modalHtml);
        } else {
          alert('Trailer Not Available');
        }
      });
    }

    document.getElementById('btn-watchlist')?.addEventListener('click', (e) => {
      const isSaved = storage.toggleWatchlist(item);
      e.currentTarget.classList.toggle('active', isSaved);
      e.currentTarget.innerHTML = `<i class="${isSaved ? 'fas fa-check' : 'fas fa-plus'}"></i>`;
    });
    
    document.getElementById('btn-like')?.addEventListener('click', (e) => {
      const isLiked = storage.toggleFavorite(item);
      e.currentTarget.classList.toggle('active', isLiked);
      e.currentTarget.style.color = isLiked ? '#ff4757' : 'white';
    });
  }
};
