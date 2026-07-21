/**
 * StreamFlix API Service Layer (Contract Validator)
 * Enforces the strict schemas defined in JSON_CONTRACTS.md
 * Prevents the frontend from ever relying on hardcoded structures or crashing due to missing data.
 */

const API_CONFIG = {
    version: 'v1',
    baseUrl: '../../data/json/',
    useMock: true // Set to false when REST API is live
};

class APIService {
    constructor() {
        this.cache = new Map();
    }

    /**
     * Core Fetch Method with Validation
     */
    async get(endpoint) {
        const cacheKey = `${API_CONFIG.version}_${endpoint}`;
        
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        try {
            const url = API_CONFIG.useMock 
                ? `${API_CONFIG.baseUrl}${endpoint}.json` 
                : `https://api.streamflix.com/${API_CONFIG.version}/${endpoint}`;

            const response = await fetch(url);
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            
            let data = await response.json();
            
            // Validate & Normalize Data based on Endpoint Schema
            data = this._enforceContracts(endpoint, data);
            
            this.cache.set(cacheKey, data);
            return data;

        } catch (error) {
            console.error(`[API Service] Failed to fetch ${endpoint}:`, error);
            return []; // Fail safe return
        }
    }

    /**
     * Enforces JSON_CONTRACTS.md rules dynamically
     */
    _enforceContracts(endpoint, data) {
        if (!Array.isArray(data)) {
            console.warn(`[API Validator] Expected array for ${endpoint}, received ${typeof data}. Normalizing...`);
            data = [data];
        }

        return data.map(item => {
            // Global Fallbacks
            if (!item.id) item.id = `unknown_${Math.random().toString(36).substr(2, 9)}`;
            
            // Endpoint Specific Contracts
            if (endpoint === 'movies' || endpoint === 'series' || endpoint === 'anime') {
                item.title = item.title || item.name || 'Untitled Content';
                item.type = item.type || (endpoint === 'movies' ? 'movie' : 'series');
                item.poster_path = item.poster_path || '../../assets/images/placeholders/poster.jpg';
                item.backdrop_path = item.backdrop_path || '../../assets/images/placeholders/backdrop.jpg';
                item.sections = Array.isArray(item.sections) ? item.sections : ['uncategorized'];
                item.genre_ids = Array.isArray(item.genre_ids) ? item.genre_ids : [];
                item.actor_ids = Array.isArray(item.actor_ids) ? item.actor_ids : [];
                
                // Analytics normalization
                item.view_count = typeof item.view_count === 'number' ? item.view_count : 0;
                item.imdb_rating = typeof item.imdb_rating === 'number' ? item.imdb_rating : 0.0;
            }

            if (endpoint === 'actors') {
                item.name = item.name || 'Unknown Actor';
                item.profile_path = item.profile_path || '../../assets/images/placeholders/actor.jpg';
                item.award_ids = Array.isArray(item.award_ids) ? item.award_ids : [];
            }

            if (endpoint === 'live-tv') {
                item.name = item.name || 'Unknown Channel';
                item.logo_url = item.logo_url || '../../assets/images/placeholders/poster.jpg';
                item.category = item.category || 'General';
            }

            return item;
        });
    }

    // ─── API CONVENIENCE METHODS ─────────────────────────────────

    async getMovies() { return this.get('movies'); }
    async getSeries() { return this.get('series'); }
    async getActors() { return this.get('actors'); }
    async getLiveTV() { return this.get('live-tv'); }
    
    async getMovieById(id) {
        const movies = await this.get('movies');
        return movies.find(m => m.id === id) || null;
    }

    async getActorById(id) {
        const actors = await this.get('actors');
        return actors.find(a => a.id === id) || null;
    }

    /**
     * The massive aggregate query used for Universal Search
     */
    async getUnifiedCatalog() {
        const [movies, series, anime] = await Promise.all([
            this.get('movies'),
            this.get('series'),
            this.get('anime')
        ]);
        return [...movies, ...series, ...anime];
    }
}

export const API = new APIService();
window.StreamFlixAPI = API;
