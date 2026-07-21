import { api } from './api.js';
import { ui } from './ui.js';

export const genres = {
  async init() {
    const urlParams = new URLSearchParams(window.location.search);
    const genreId = urlParams.get('id');
    const genreName = urlParams.get('name') || 'Genre';
    const type = urlParams.get('type') || 'movie';
    
    if (!genreId) {
      document.getElementById('genre-results').innerHTML = '<p style="color:white;text-align:center;padding:50px;">No genre selected.</p>';
      return;
    }

    const titleEl = document.getElementById('genre-title');
    if (titleEl) {
      titleEl.innerText = `${genreName} ${type === 'tv' ? 'TV Shows' : 'Movies'}`;
    }
    
    try {
      const endpoint = type === 'tv' ? '/discover/tv' : '/discover/movie';
      const response = await api.fetch(endpoint, { with_genres: genreId });
      
      if (response && response.results) {
        const container = document.getElementById('genre-grid');
        if (container) {
          container.innerHTML = response.results.map(item => ui.getCardHTML(item, type)).join('');
        }
      }
    } catch (err) {
      console.error('[Genres] Failed to fetch genres', err);
    }
  },

  async populateGenreNav() {
    try {
      const movies = await api.getGenres('movie');
      const genreMenu = document.getElementById('genre-dropdown-menu');
      if (genreMenu && movies?.genres) {
        genreMenu.innerHTML = movies.genres.map(g => 
          `<li><a class="dropdown-item" href="genre.html?id=${g.id}&name=${encodeURIComponent(g.name)}&type=movie">${g.name}</a></li>`
        ).join('');
      }
    } catch (err) {
      console.error('[Genres] Failed to populate nav', err);
    }
  }
};
