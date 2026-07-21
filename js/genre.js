import { api } from './api.js';
import { ui } from './ui.js';
import { helper } from './helper.js';

export const genre = {
  async init() {
    const urlParams = new URLSearchParams(window.location.search);
    const genreId = urlParams.get('id');
    const genreName = urlParams.get('name') || 'Genre';
    const type = urlParams.get('type') || 'movie';
    
    if (!genreId) {
      document.getElementById('genre-results').innerHTML = '<p>No genre selected.</p>';
      return;
    }

    document.getElementById('genre-title').innerText = `${genreName} ${type === 'tv' ? 'TV Shows' : 'Movies'}`;
    
    // Fetch movies/tv for this genre
    const endpoint = type === 'tv' ? '/discover/tv' : '/discover/movie';
    const response = await api.fetch(endpoint, { with_genres: genreId });
    
    if (response && response.results) {
      const container = document.getElementById('genre-grid');
      if (container) {
        container.innerHTML = response.results.map(item => ui.getCardHTML(item, type)).join('');
      }
    }
  },

  async populateGenreNav() {
    // Helper to populate a genre dropdown if it exists in the UI
    const [movies, tv] = await Promise.all([
      api.getGenres('movie'),
      api.getGenres('tv')
    ]);

    const genreMenu = document.getElementById('genre-dropdown-menu');
    if (genreMenu && movies?.genres) {
      genreMenu.innerHTML = movies.genres.map(g => 
        `<li><a class="dropdown-item" href="genre.html?id=${g.id}&name=${encodeURIComponent(g.name)}&type=movie">${g.name}</a></li>`
      ).join('');
    }
  }
};
