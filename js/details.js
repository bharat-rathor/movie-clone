import { api } from './api.js';
import { config } from './config.js';
import { helper } from './helper.js';
import { ui } from './ui.js';

export const details = {
  async init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const type = params.get('type') || 'movie';

    if (!id) {
      document.body.innerHTML = '<h1 style="color:white; text-align:center; padding: 50px;">Invalid Media ID</h1>';
      return;
    }

    try {
      const data = type === 'movie' ? await api.getMovieDetails(id) : await api.getTVDetails(id);
      if (!data) throw new Error("Data not found");
      
      this.renderHero(data, type);
      this.renderCast(data.credits?.cast);
      this.renderCrew(data.credits?.crew);
      this.renderTrailer(data.videos?.results);
      this.renderSimilar(data.similar?.results, type);
      this.renderRecommendations(data.recommendations?.results, type);
      
    } catch (err) {
      console.error(err);
      const container = document.getElementById('details-container');
      if (container) {
        container.innerHTML = `<div style="padding: 100px; text-align:center; color: white;"><h3>Media not found</h3><p>${err.message}</p></div>`;
      }
    }
  },

  renderHero(data, type) {
    // Backdrop
    const backdrop = document.getElementById('detail-backdrop');
    if (backdrop && data.backdrop_path) {
      backdrop.style.backgroundImage = `url('${config.IMG_BASE}${data.backdrop_path}')`;
    }

    // Poster
    const poster = document.getElementById('detail-poster');
    if (poster) {
      poster.src = data.poster_path ? `${config.IMG_BASE_W500}${data.poster_path}` : '../assets/images/no-poster.jpg';
    }

    // Text Data
    this.setText('detail-title', data.title || data.name);
    this.setText('detail-tagline', data.tagline);
    this.setText('detail-overview', data.overview);
    this.setText('detail-rating', helper.formatRating(data.vote_average));
    this.setText('detail-votes', `(${data.vote_count} votes)`);
    this.setText('detail-status', data.status);
    this.setText('detail-lang', (data.original_language || 'en').toUpperCase());
    
    // Runtime
    const runtime = type === 'movie' ? data.runtime : (data.episode_run_time?.[0] || 'N/A');
    this.setText('detail-runtime', runtime ? `${runtime} min` : 'N/A');
    
    // Genres
    const genresEl = document.getElementById('detail-genres');
    if (genresEl && data.genres) {
      genresEl.innerHTML = data.genres.map(g => `<span class="badge bg-secondary me-2">${g.name}</span>`).join('');
    }

    // Extra details (Budget, Revenue)
    if (type === 'movie') {
      this.setText('detail-budget', data.budget ? `$${(data.budget / 1000000).toFixed(1)}M` : 'N/A');
      this.setText('detail-revenue', data.revenue ? `$${(data.revenue / 1000000).toFixed(1)}M` : 'N/A');
    }
    
    // Website
    const websiteEl = document.getElementById('detail-website');
    if (websiteEl && data.homepage) {
      websiteEl.href = data.homepage;
      websiteEl.style.display = 'inline-block';
    } else if (websiteEl) {
      websiteEl.style.display = 'none';
    }
  },

  renderCast(cast) {
    const container = document.getElementById('cast-grid');
    if (!container || !cast) return;
    
    const topCast = cast.slice(0, 10);
    container.innerHTML = topCast.map(actor => `
      <div class="cast-card swiper-slide" style="width: 120px; text-align: center; margin-right: 15px;">
        <img src="${actor.profile_path ? config.IMG_BASE_W500 + actor.profile_path : '../assets/images/no-avatar.png'}" 
             alt="${actor.name}" 
             style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; margin-bottom: 10px; border: 2px solid rgba(255,255,255,0.1);">
        <h6 style="font-size: 0.9rem; margin: 0; color: white;">${actor.name}</h6>
        <p style="font-size: 0.8rem; color: #aaa; margin: 0;">${actor.character}</p>
      </div>
    `).join('');
  },

  renderCrew(crew) {
    const container = document.getElementById('crew-list');
    if (!container || !crew) return;
    
    const directors = crew.filter(c => c.job === 'Director').map(c => c.name).join(', ') || 'N/A';
    const writers = crew.filter(c => c.department === 'Writing').map(c => c.name).slice(0,3).join(', ') || 'N/A';
    
    container.innerHTML = `
      <div style="margin-bottom: 10px;"><strong>Director:</strong> <span style="color:#ccc">${directors}</span></div>
      <div><strong>Writer:</strong> <span style="color:#ccc">${writers}</span></div>
    `;
  },

  renderTrailer(videos) {
    const container = document.getElementById('trailer-container');
    if (!container) return;
    
    if (!videos || videos.length === 0) {
      container.innerHTML = '<div style="padding: 40px; background: rgba(0,0,0,0.5); text-align: center; border-radius: 12px; color: #888;">Trailer Not Available</div>';
      return;
    }
    
    const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube') || videos[0];
    container.innerHTML = `
      <iframe width="100%" height="450" style="border-radius: 12px; border: none;"
        src="https://www.youtube.com/embed/${trailer.key}?rel=0&modestbranding=1" 
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
        allowfullscreen>
      </iframe>
    `;
  },

  renderSimilar(items, type) {
    ui.renderRow('row-similar', 'Similar Movies', items, type);
  },

  renderRecommendations(items, type) {
    ui.renderRow('row-recommendations', 'Recommended For You', items, type);
  },

  setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text || '';
  }
};
