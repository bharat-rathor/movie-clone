import { CONFIG } from './config.js';

/**
 * CHITRAMEE - Central API Layer
 * Handles all fetch requests, caching, and error handling.
 * Returns consistent structure: { success, data, message, error }
 */
class ApiService {
  constructor() {
    this.baseUrl = CONFIG.TMDB_BASE_URL;
    this.apiKey = CONFIG.TMDB_API_KEY;
    this.imageBase = CONFIG.TMDB_IMAGE_BASE;
  }

  /**
   * Generates cache key based on endpoint and params
   */
  _getCacheKey(endpoint, params) {
    return `chitramee_cache_${endpoint}_${new URLSearchParams(params).toString()}`;
  }

  /**
   * Core fetch wrapper with caching and error handling
   */
  async fetchApi(endpoint, params = {}, cacheOptions = { useCache: true, ttl: 3600000 }) {
    // Add default API key and language
    const queryParams = new URLSearchParams({
      api_key: this.apiKey,
      language: localStorage.getItem('chitramee_lang') || CONFIG.DEFAULT_LANGUAGE,
      ...params
    });

    const url = `${this.baseUrl}${endpoint}?${queryParams.toString()}`;
    const cacheKey = this._getCacheKey(endpoint, params);

    // 1. Check Cache
    if (cacheOptions.useCache) {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsedCache = JSON.parse(cached);
          const now = new Date().getTime();
          if (now - parsedCache.timestamp < cacheOptions.ttl) {
            console.log(`[API Cache Hit] ${endpoint}`);
            return this._successResponse(parsedCache.data);
          } else {
            localStorage.removeItem(cacheKey);
          }
        } catch (e) {
          localStorage.removeItem(cacheKey);
        }
      }
    }

    // 2. Perform Fetch with Timeout
    try {
      console.log(`[API Request] ${endpoint}`);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500); // 3.5s timeout

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // 3. Save to Cache
      if (cacheOptions.useCache) {
        try {
          localStorage.setItem(cacheKey, JSON.stringify({
            timestamp: new Date().getTime(),
            data: data
          }));
        } catch (e) {
          console.warn('LocalStorage quota exceeded, clearing old cache...');
          this.clearOldCache();
        }
      }

      return this._successResponse(data);
    } catch (error) {
      console.error('[API Fetch Failed]', error);
      
      // Attempt local fallback for specific endpoints
      const fallbackData = await this._fetchLocalFallback(endpoint);
      if (fallbackData) {
        return this._successResponse(fallbackData, 'Fetched from local fallback');
      }

      return this._errorResponse(error.message);
    }
  }

  /**
   * Helper to format image URLs
   */
  getImageUrl(path, size = 'w500') {
    if (!path) return 'https://via.placeholder.com/500x750?text=No+Image';
    return `${this.imageBase}/${size}${path}`;
  }

  /**
   * Local Fallback for Demo / Rate Limits
   */
  async _fetchLocalFallback(endpoint) {
    try {
      // Use absolute paths to avoid relative path 404 console errors on subpages
      let data = null;
      const paths = [
        '/assets/data/movies.json',
        '/json/movies.json'
      ];
      for (const path of paths) {
        try {
          const res = await fetch(path);
          if (res.ok) { data = await res.json(); break; }
        } catch(e) { continue; }
      }
      if (!data) return null;

      // Support both formats: {trending,topRated} object OR raw array
      const movies = Array.isArray(data)
        ? data.map(m => ({
            id: m.id, title: m.title, overview: m.plot,
            release_date: m.releaseDate, vote_average: m.audienceScore || m.criticScore || 0,
            poster_path: null, backdrop_path: null,
            posterUrl: m.posterUrl, backdropUrl: m.backdropUrl, media_type: 'movie'
          }))
        : null;

      const trending  = Array.isArray(movies || data.trending) ? (movies || data.trending) : [data.trending];
      const topRated  = Array.isArray(movies || data.topRated) ? (movies || data.topRated) : [data.topRated];
      const upcomingRaw = movies?.filter(m=>m.isUpcoming) || data.upcoming;
      const upcoming = Array.isArray(upcomingRaw) ? upcomingRaw : (upcomingRaw ? [upcomingRaw] : []);

      if (endpoint.includes('/trending'))    return { results: trending };
      if (endpoint.includes('top_rated'))    return { results: topRated };
      if (endpoint.includes('now_playing'))  return { results: trending };
      if (endpoint.includes('upcoming'))     return { results: upcoming };
      if (endpoint.includes('popular') || endpoint.includes('/discover')) return { results: trending };
      
      // Detail fallback (e.g. /movie/m-1 or /tv/m-1)
      const match = endpoint.match(/\/(movie|tv)\/([a-zA-Z0-9_-]+)/);
      if (match && !endpoint.includes('/popular') && !endpoint.includes('/top_rated') && !endpoint.includes('/upcoming')) {
        const id = match[2];
        const allItems = [...trending, ...topRated, ...upcoming];
        const item = allItems.find(x => String(x.id) === String(id)) || allItems[0];
        return item;
      }
      
      return { results: [] };
    } catch (e) {
      console.warn('[API] Local fallback failed:', e);
      return null;
    }
  }

  /**
   * Clear old cache items
   */
  clearOldCache() {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('chitramee_cache_')) {
        localStorage.removeItem(key);
      }
    });
  }

  /**
   * Standardized Success Response
   */
  _successResponse(data, message = 'Success') {
    return {
      status: 200,
      success: true,
      message: message,
      data: data,
      error: null
    };
  }

  /**
   * Standardized Error Response
   */
  _errorResponse(errorMessage, status = 500) {
    return {
      status: status,
      success: false,
      message: 'Request Failed',
      data: null,
      error: errorMessage
    };
  }
}

export const api = new ApiService();
