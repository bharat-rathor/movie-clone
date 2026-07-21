import { config } from './config.js';

export const api = {
  async fetch(endpoint, params = {}) {
    const url = new URL(`${config.BASE_URL}${endpoint}`);
    url.searchParams.append('language', config.DEFAULT_LANG);
    
    Object.keys(params).forEach(key => {
      url.searchParams.append(key, params[key]);
    });

    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${config.TMDB_TOKEN}`,
          'Content-Type': 'application/json;charset=utf-8'
        }
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('[API Fetch Error]', error);
      return null;
    }
  },

  async getTrending(window = 'week', page = 1) {
    return this.fetch(`/trending/movie/${window}`, { page });
  },
  
  async getTrendingTV(window = 'week', page = 1) {
    return this.fetch(`/trending/tv/${window}`, { page });
  },

  async getPopularMovies(page = 1) {
    return this.fetch('/movie/popular', { page });
  },

  async getTopRatedMovies(page = 1) {
    return this.fetch('/movie/top_rated', { page });
  },

  async getUpcomingMovies(page = 1) {
    return this.fetch('/movie/upcoming', { page });
  },
  
  async getNowPlaying(page = 1) {
    return this.fetch('/movie/now_playing', { page });
  },

  async discoverMovies(params) {
    return this.fetch('/discover/movie', params);
  },

  async getMovieDetails(id) {
    return this.fetch(`/movie/${id}`, { append_to_response: 'videos,credits,images,similar,recommendations' });
  },
  
  async getTVDetails(id) {
    return this.fetch(`/tv/${id}`, { append_to_response: 'videos,credits,images,similar,recommendations' });
  },

  async getGenres(type = 'movie') {
    return this.fetch(`/genre/${type}/list`);
  },

  async search(query, page = 1) {
    return this.fetch('/search/multi', { query, page });
  },
  
  async getPopularTV(page = 1) {
    return this.fetch('/tv/popular', { page });
  },
  
  async getTopRatedTV(page = 1) {
    return this.fetch('/tv/top_rated', { page });
  },
  
  async getOnTheAirTV(page = 1) {
    return this.fetch('/tv/on_the_air', { page });
  },
  
  async getAiringTodayTV(page = 1) {
    return this.fetch('/tv/airing_today', { page });
  }
};
