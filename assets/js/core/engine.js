/**
 * StreamFlix Global Engine v2.0
 * Service-Oriented Architecture implementing Data Rendering, Caching, and DOM Management.
 */

const TMDB_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIyZWE0YmFkZmVlZWIwYjI1OTBkNjk4OTRiMzk1MzlhMCIsIm5iZiI6MTc4NDQ1NjU4Mi45NTcsInN1YiI6IjZhNWNhNTg2OGVhM2I3OTUyZDllYjg2ZCIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.8g_WDC9HDXWAxWiTaWr3PNOqy8ub1DRRLZCtahf3aTk';
const TMDB_BASE = 'https://api.themoviedb.org/3';
const API_OPTIONS = {
    method: 'GET',
    headers: {
        'accept': 'application/json',
        'Authorization': `Bearer ${TMDB_TOKEN}`
    }
};

class CacheManager {
    constructor() {
        this.cache = new Map();
        this.baseUrl = '../../data/json/';
    }

    async get(endpoint) {
        if (this.cache.has(endpoint)) return this.cache.get(endpoint);
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}.json`);
            if (!response.ok) throw new Error('Network error');
            const data = await response.json();
            this.cache.set(endpoint, data);
            return data;
        } catch (e) {
            console.error(`[CacheManager] Failed to fetch ${endpoint}`, e);
            return [];
        }
    }
}
const Cache = new CacheManager();

class MovieService {
    async getAll() { return await Search.getUnifiedCatalog(); }
    async getById(id) { 
        const movies = await this.getAll();
        return movies.find(m => m.id === id);
    }
}

class SeriesService {
    async getAll() { return await Search.getUnifiedCatalog(); }
    async getById(id) {
        const series = await this.getAll();
        return series.find(s => s.id === id);
    }
}

class ActorService {
    async getAll() { 
        if (Cache.cache.has('tmdb_actors')) return Cache.cache.get('tmdb_actors');
        try {
            const res = await fetch(`${TMDB_BASE}/person/popular?language=en-US&page=1`, API_OPTIONS);
            const data = await res.json();
            const actors = data.results.map(a => ({
                id: a.id.toString(),
                name: a.name,
                profile_path: a.profile_path ? `https://image.tmdb.org/t/p/w200${a.profile_path}` : null,
                biography: 'Loading...',
            }));
            Cache.cache.set('tmdb_actors', actors);
            return actors;
        } catch(e) { return []; }
    }
    async getById(id) {
        const actors = await this.getAll();
        return actors.find(a => a.id === id);
    }
}

class LiveTVService {
    async getAll() { return await Cache.get('live-tv'); }
}

class SearchService {
    async getUnifiedCatalog() {
        if (Cache.cache.has('tmdb_catalog')) return Cache.cache.get('tmdb_catalog');

        try {
            const endpoints = [
                `${TMDB_BASE}/trending/all/week`, // Trending
                `${TMDB_BASE}/movie/popular?region=US`, // Hollywood
                `${TMDB_BASE}/movie/popular?with_original_language=hi&region=IN`, // Bollywood
                `${TMDB_BASE}/movie/popular?with_original_language=te&region=IN`, // South Indian
                `${TMDB_BASE}/tv/popular`, // TV Shows
                `${TMDB_BASE}/discover/tv?with_genres=16` // Anime
            ];

            const responses = await Promise.all(endpoints.map(e => fetch(e, API_OPTIONS).catch(()=>null)));
            const validResponses = responses.filter(r => r && r.ok);
            const dataArrays = await Promise.all(validResponses.map(r => r.json()));
            
            let uniqueItems = new Map();

            dataArrays.forEach((data, index) => {
                if(!data.results) return;
                data.results.forEach(item => {
                    if(!item.poster_path) return;
                    
                    const idStr = item.id.toString();
                    if(uniqueItems.has(idStr)) return;

                    // Derive tags for our UI filters
                    let lang = item.original_language || 'en';
                    let country = item.origin_country ? item.origin_country[0] : 'US';
                    let isAnime = item.genre_ids?.includes(16) && lang === 'ja';
                    
                    let sections = ['popular'];
                    if(index === 0) sections.push('trending', 'hero');
                    if(item.vote_average > 7.5) sections.push('top-rated');
                    
                    let genres = item.genre_ids ? item.genre_ids.map(g => `gen_${g}`) : [];
                    if(isAnime) genres.push('gen_anime');
                    
                    uniqueItems.set(idStr, {
                        id: idStr,
                        title: item.title || item.name,
                        overview: item.overview,
                        poster_path: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
                        backdrop_path: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : `https://image.tmdb.org/t/p/w500${item.poster_path}`,
                        imdb_rating: item.vote_average ? item.vote_average.toFixed(1) : 'NR',
                        release_year: item.release_date ? item.release_date.substring(0,4) : (item.first_air_date ? item.first_air_date.substring(0,4) : ''),
                        release_date: item.release_date || item.first_air_date,
                        type: item.title ? 'movie' : 'series',
                        genre_ids: genres,
                        language_ids: [`lan_${lang}`],
                        country: country === 'IN' ? 'India' : country,
                        sections: sections,
                        quality: 'HD',
                        badges: item.vote_average > 8 ? ['Premium'] : []
                    });
                });
            });

            const finalCatalog = Array.from(uniqueItems.values());
            Cache.cache.set('tmdb_catalog', finalCatalog);
            return finalCatalog;

        } catch (e) {
            console.error('[SearchService] TMDB fetch failed', e);
            return [];
        }
    }

    async searchMulti(query) {
        if (!query) return [];
        try {
            const res = await fetch(`${TMDB_BASE}/search/multi?query=${encodeURIComponent(query)}&language=en-US&page=1`, API_OPTIONS);
            const data = await res.json();
            return data.results.map(item => this.mapTMDBItem(item)).filter(i => i !== null);
        } catch(e) {
            return [];
        }
    }

    async getVideos(id, type = 'movie') {
        try {
            const res = await fetch(`${TMDB_BASE}/${type}/${id}/videos?language=en-US`, API_OPTIONS);
            const data = await res.json();
            return data.results || [];
        } catch(e) { return []; }
    }

    mapTMDBItem(item) {
        if (!item.poster_path && !item.profile_path) return null;
        if (item.media_type === 'person') return null; // We only want playable content in global search for now
        
        const idStr = item.id.toString();
        let lang = item.original_language || 'en';
        let genres = item.genre_ids ? item.genre_ids.map(g => `gen_${g}`) : [];
        
        return {
            id: idStr,
            title: item.title || item.name,
            overview: item.overview,
            poster_path: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
            backdrop_path: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : null,
            imdb_rating: item.vote_average ? item.vote_average.toFixed(1) : 'NR',
            release_year: item.release_date ? item.release_date.substring(0,4) : (item.first_air_date ? item.first_air_date.substring(0,4) : ''),
            release_date: item.release_date || item.first_air_date,
            type: item.title ? 'movie' : 'series',
            genre_ids: genres,
            language_ids: [`lan_${lang}`],
            quality: 'HD',
            badges: item.vote_average > 8 ? ['Premium'] : []
        };
    }

    filterBySection(catalog, sectionId) {
        return catalog.filter(c => c.sections && c.sections.includes(sectionId));
    }

    sortBy(catalog, strategy) {
        const copy = [...catalog];
        if (strategy === 'popular') return copy.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
        if (strategy === 'latest') return copy.sort((a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0));
        if (strategy === 'rating') return copy.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
        return copy;
    }
}

class RecommendationService {
    async getSimilar(genreIds, excludeId) {
        if (!genreIds || genreIds.length === 0) return [];
        const catalog = await Search.getUnifiedCatalog();
        return catalog.filter(c => c.id !== excludeId && c.genre_ids?.some(g => genreIds.includes(g)));
    }
}

class DOMManager {
    createCard(item, layout = 'portrait') {
        if (!item) return '';
        const id = item.id;
        const title = item.title || item.name || 'Untitled';
        const poster = item.poster_path || '../../assets/images/placeholders/poster.jpg';
        const rating = item.imdb_rating ? `<span class="rating-badge" style="background:rgba(0,0,0,0.8); border:1px solid var(--accent-purple); padding:2px 6px; border-radius:4px; font-size:0.75rem; font-weight:700;"><i class="fas fa-star text-warning me-1"></i>${item.imdb_rating}</span>` : '';
        const year = item.release_year || (item.release_date ? item.release_date.substring(0,4) : '');
        
        let routeKey = 'movie-details';
        let playerKey = 'movie-player';
        if (item.type === 'series') {
            routeKey = 'series-details';
            playerKey = 'episode-player';
        }

        const history = JSON.parse(localStorage.getItem('sf_history') || '{}');
        let progressHtml = '';
        if (history[id] && history[id].time > 0) {
            const percent = Math.min(100, (history[id].time / history[id].total) * 100);
            progressHtml = `<div style="width:100%; height:4px; background:rgba(255,255,255,0.2); position:absolute; bottom:0; left:0;"><div style="width:${percent}%; height:100%; background:var(--accent-purple);"></div></div>`;
        }

        const quality = item.quality || 'HD';
        const duration = item.runtime ? `${item.runtime}m` : (item.seasons ? `${item.seasons}S` : '');
        const premiumBadge = (item.badges && item.badges.includes('Premium')) ? `<div style="position:absolute; top:10px; right:10px; background:linear-gradient(135deg, var(--accent-purple), var(--accent-blue)); padding:2px 8px; border-radius:4px; font-size:0.7rem; font-weight:800; color:white; z-index:2; box-shadow:0 0 10px rgba(139, 92, 246, 0.5);"><i class="fas fa-crown me-1"></i>PREMIUM</div>` : '';
        const language = (item.language_ids && item.language_ids.length > 0) ? item.language_ids[0].replace('lan_','') : 'EN';

        return `
            <a href="javascript:void(0)" onclick="window.Router.navigate('${routeKey}', { id: '${id}' })" class="sf-card ${layout}" data-id="${id}" style="text-decoration:none; display:block; position:relative; overflow:hidden; border-radius:var(--r-md); background:var(--bg-card); transition:all 0.3s ease;">
                <div class="card-img-wrapper" style="position:relative; overflow:hidden;">
                    ${premiumBadge}
                    <img src="${poster}" class="card-img" alt="${title}" loading="lazy" onerror="this.src='../../assets/images/placeholders/poster.jpg'" style="width:100%; height:100%; object-fit:cover; transition:transform 0.4s ease;">
                    <div style="position:absolute; bottom:10px; left:10px; display:flex; gap:5px; z-index:2;">
                        ${rating}
                    </div>
                    ${progressHtml}
                    <div class="card-overlay" style="position:absolute; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; flex-direction:column; justify-content:center; align-items:center; opacity:0; transition:opacity 0.3s ease; z-index:1; gap:15px;">
                        <button class="btn btn-primary rounded-circle" style="width:50px; height:50px; display:flex; justify-content:center; align-items:center; border:none; background:var(--accent-purple); color:white; box-shadow:0 0 15px rgba(139,92,246,0.5);" onclick="event.stopPropagation(); window.Router.navigate('${playerKey}', { id: '${id}' })" title="Quick Play">
                            <i class="fas fa-play" style="margin-left:3px;"></i>
                        </button>
                        <div style="display:flex; gap:10px;">
                            <button class="btn btn-dark rounded-circle border border-secondary" style="width:40px; height:40px; display:flex; justify-content:center; align-items:center;" onclick="event.stopPropagation(); window.StreamFlixEvents.toggleWatchlist('${id}');" title="Add to Watchlist">
                                <i class="fas fa-plus"></i>
                            </button>
                            <button class="btn btn-dark rounded-circle border border-secondary" style="width:40px; height:40px; display:flex; justify-content:center; align-items:center;" onclick="event.stopPropagation(); window.StreamFlixEvents.showToast('Added to Liked Videos', 'success');" title="Like">
                                <i class="fas fa-heart"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="card-info" style="padding:10px;">
                    <h4 class="card-title" style="margin:0 0 5px 0; font-size:1rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:white;">${title}</h4>
                    <div class="card-meta" style="display:flex; gap:8px; align-items:center; font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; font-weight:600;">
                        <span>${year}</span> • 
                        <span>${duration}</span> • 
                        <span style="border:1px solid var(--text-muted); padding:1px 4px; border-radius:3px;">${quality}</span> • 
                        <span>${language}</span>
                    </div>
                </div>
                <style>
                    .sf-card:hover .card-img { transform: scale(1.1); }
                    .sf-card:hover .card-overlay { opacity: 1; }
                    .sf-card:hover { box-shadow: 0 10px 20px rgba(0,0,0,0.5); transform: translateY(-5px); border-color: var(--accent-purple); }
                </style>
            </a>
        `;
    }
}

export const Movies = new MovieService();
export const Series = new SeriesService();
export const Actors = new ActorService();
export const Search = new SearchService();
export const Recommendations = new RecommendationService();
export const DOM = new DOMManager();
export const LiveTV = new LiveTVService();
export const CommonCache = Cache;
