import { api } from '../api.js';

/**
 * CHITRAMEE - Movie Service
 * Handles all movie-specific API requests.
 */
class MovieService {
  
  async getTrending(timeWindow = 'day') {
    return api.fetchApi(`/trending/movie/${timeWindow}`);
  }

  async getPopular() {
    return api.fetchApi('/movie/popular');
  }

  async getTopRated() {
    return api.fetchApi('/movie/top_rated');
  }

  async getUpcoming() {
    return api.fetchApi('/movie/upcoming', { region: 'IN' });
  }

  async getNowPlaying() {
    return api.fetchApi('/movie/now_playing', { region: 'IN' });
  }

  async getIndianMovies(languageCode = 'hi') {
    return api.fetchApi('/discover/movie', {
      with_original_language: languageCode,
      sort_by: 'popularity.desc',
      'vote_count.gte': 50
    });
  }

  async getMovieDetails(id) {
    return api.fetchApi(`/movie/${id}`, {
      append_to_response: 'videos,credits,images,recommendations,similar,watch/providers'
    });
  }

  async discoverMovies(filters = {}) {
    // Example filters: { with_genres: '28', year: 2023, sort_by: 'popularity.desc' }
    return api.fetchApi('/discover/movie', filters);
  }
}

export const movieService = new MovieService();
