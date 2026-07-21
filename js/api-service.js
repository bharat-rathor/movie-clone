/**
 * MovieVerse — Master API Service
 * Integrates: TMDB, OMDb, FanArt.tv, Watchmode, Jikan (Anime),
 *             NewsAPI, Wikipedia, TVMaze, YouTube Data API
 *
 * Usage: import { ApiService } from './api-service.js';
 * All methods are static and return parsed JSON or null on failure.
 * Add your API keys in Settings page (stored in localStorage via store.js).
 */

export class ApiService {

  // ─── Helpers ───────────────────────────────────────────────────────────────

  static _getKey(name) {
    try {
      const s = JSON.parse(localStorage.getItem('movieverse_settings') || '{}');
      return s[name] || null;
    } catch { return null; }
  }

  static async _get(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.warn('[ApiService] fetch failed:', url, e);
      return null;
    }
  }

  // ─── 1. TMDB API ───────────────────────────────────────────────────────────
  // Primary source — movies, TV, people, genres, images, providers

  static TMDB_BASE = 'https://api.themoviedb.org/3';
  static TMDB_IMG  = 'https://image.tmdb.org/t/p';

  static async tmdb(endpoint, params = {}) {
    const key = this._getKey('tmdbApiKey');
    if (!key) return null;
    const lang = this._getKey('language') || 'en-US';
    const q = new URLSearchParams({ api_key: key, language: lang, ...params }).toString();
    return this._get(`${this.TMDB_BASE}${endpoint}?${q}`);
  }

  // Trending
  static tmdbTrendingMovies(window = 'day') { return this.tmdb(`/trending/movie/${window}`); }
  static tmdbTrendingTv(window = 'day')     { return this.tmdb(`/trending/tv/${window}`); }
  static tmdbTrendingAll(window = 'week')   { return this.tmdb(`/trending/all/${window}`); }

  // Movies
  static tmdbPopularMovies(page = 1, region = 'IN') { return this.tmdb('/movie/popular', { page, region }); }
  static tmdbTopRatedMovies(page = 1, region = 'IN'){ return this.tmdb('/movie/top_rated', { page, region }); }
  static tmdbNowPlaying(region = 'IN')      { return this.tmdb('/movie/now_playing', { region }); }
  static tmdbUpcoming(region = 'IN')        { return this.tmdb('/movie/upcoming', { region }); }
  static tmdbMovieDetail(id)                { return this.tmdb(`/movie/${id}`, { append_to_response: 'credits,videos,images,recommendations,similar,reviews,watch/providers,keywords' }); }
  static tmdbMovieCredits(id)               { return this.tmdb(`/movie/${id}/credits`); }
  static tmdbMovieVideos(id)                { return this.tmdb(`/movie/${id}/videos`); }
  static tmdbMovieImages(id)                { return this.tmdb(`/movie/${id}/images`, { include_image_language: 'en,null' }); }
  static tmdbMovieProviders(id)             { return this.tmdb(`/movie/${id}/watch/providers`); }
  static tmdbMovieRecommendations(id)       { return this.tmdb(`/movie/${id}/recommendations`); }
  static tmdbMovieSimilar(id)               { return this.tmdb(`/movie/${id}/similar`); }
  static tmdbMovieReviews(id)               { return this.tmdb(`/movie/${id}/reviews`); }
  static tmdbMovieReleaseDates(id)          { return this.tmdb(`/movie/${id}/release_dates`); }

  // TV Shows
  static tmdbPopularTv(page = 1)            { return this.tmdb('/tv/popular', { page }); }
  static tmdbTopRatedTv(page = 1)           { return this.tmdb('/tv/top_rated', { page }); }
  static tmdbAiringToday()                  { return this.tmdb('/tv/airing_today'); }
  static tmdbOnTheAir()                     { return this.tmdb('/tv/on_the_air'); }
  static tmdbTvDetail(id)                   { return this.tmdb(`/tv/${id}`, { append_to_response: 'credits,videos,images,recommendations,similar,reviews,watch/providers,content_ratings' }); }
  static tmdbTvSeason(tvId, seasonNum)      { return this.tmdb(`/tv/${tvId}/season/${seasonNum}`); }
  static tmdbTvEpisode(tvId, s, ep)         { return this.tmdb(`/tv/${tvId}/season/${s}/episode/${ep}`); }
  static tmdbTvCredits(id)                  { return this.tmdb(`/tv/${id}/credits`); }
  static tmdbTvVideos(id)                   { return this.tmdb(`/tv/${id}/videos`); }
  static tmdbTvProviders(id)                { return this.tmdb(`/tv/${id}/watch/providers`); }
  static tmdbTvNetworks(id)                 { return this.tmdb(`/tv/${id}`); }

  // Discover (genre/language filters)
  static tmdbDiscoverMovie(params = {})     { return this.tmdb('/discover/movie', params); }
  static tmdbDiscoverTv(params = {})        { return this.tmdb('/discover/tv', params); }

  // Indian Regional Movies by language ISO code
  static tmdbIndianMovies(lang, page = 1) {
    return this.tmdb('/discover/movie', {
      with_original_language: lang,
      region: 'IN',
      sort_by: 'popularity.desc',
      page
    });
  }

  // People / Celebrities
  static tmdbPersonDetail(id)     { return this.tmdb(`/person/${id}`, { append_to_response: 'combined_credits,images,external_ids' }); }
  static tmdbPopularPeople(page=1){ return this.tmdb('/person/popular', { page }); }

  // Search
  static tmdbSearchMovie(query, page = 1)  { return this.tmdb('/search/movie', { query, page }); }
  static tmdbSearchTv(query, page = 1)     { return this.tmdb('/search/tv', { query, page }); }
  static tmdbSearchPerson(query, page = 1) { return this.tmdb('/search/person', { query, page }); }
  static tmdbSearchMulti(query, page = 1)  { return this.tmdb('/search/multi', { query, page }); }
  static tmdbSearchCollection(query)       { return this.tmdb('/search/collection', { query }); }

  // Genres
  static tmdbMovieGenres()  { return this.tmdb('/genre/movie/list'); }
  static tmdbTvGenres()     { return this.tmdb('/genre/tv/list'); }

  // OTT / Streaming Networks
  // Netflix=213, Prime=1024|219, Disney+=2739, JioCinema=220, SonyLIV=3353, ZEE5=232
  static tmdbNetflixOriginals()  { return this.tmdb('/discover/tv', { with_networks: '213', sort_by: 'popularity.desc' }); }
  static tmdbPrimeOriginals()    { return this.tmdb('/discover/tv', { with_networks: '1024|219', sort_by: 'popularity.desc' }); }
  static tmdbDisneyOriginals()   { return this.tmdb('/discover/tv', { with_networks: '2739', sort_by: 'popularity.desc' }); }
  static tmdbJioCinema()         { return this.tmdb('/discover/tv', { with_networks: '220', sort_by: 'popularity.desc' }); }
  static tmdbSonyLiv()           { return this.tmdb('/discover/tv', { with_networks: '3353', sort_by: 'popularity.desc' }); }
  static tmdbZee5()              { return this.tmdb('/discover/tv', { with_networks: '232', sort_by: 'popularity.desc' }); }

  // Collections
  static tmdbCollection(id) { return this.tmdb(`/collection/${id}`); }

  // Helper: build image URL
  static img(path, size = 'w500') {
    return path ? `${this.TMDB_IMG}/${size}${path}` : null;
  }

  // ─── 2. OMDb API ───────────────────────────────────────────────────────────
  // IMDb ratings, Rotten Tomatoes %, Metacritic, awards, box office

  static async omdb(params = {}) {
    const key = this._getKey('omdbApiKey');
    if (!key) return null;
    const q = new URLSearchParams({ apikey: key, ...params }).toString();
    return this._get(`https://www.omdbapi.com/?${q}`);
  }

  static omdbByTitle(title, year = '') { return this.omdb({ t: title, y: year, plot: 'full' }); }
  static omdbById(imdbId)              { return this.omdb({ i: imdbId, plot: 'full' }); }
  static omdbSearch(query, page = 1)   { return this.omdb({ s: query, page }); }

  // Extract Rotten Tomatoes score from OMDb response
  static getRTScore(omdbData) {
    if (!omdbData || !omdbData.Ratings) return null;
    const rt = omdbData.Ratings.find(r => r.Source === 'Rotten Tomatoes');
    return rt ? rt.Value : null;
  }

  // ─── 3. YouTube Data API ───────────────────────────────────────────────────
  // Trailers, teasers, behind the scenes, interviews

  static async youtube(params = {}) {
    const key = this._getKey('youtubeApiKey');
    if (!key) return null;
    const q = new URLSearchParams({ key, ...params }).toString();
    return this._get(`https://www.googleapis.com/youtube/v3/search?${q}`);
  }

  static youtubeTrailer(movieTitle, year = '') {
    return this.youtube({
      part: 'snippet',
      q: `${movieTitle} ${year} official trailer`,
      type: 'video',
      maxResults: 3,
      videoCategoryId: '1'
    });
  }

  static youtubeTeaser(title) {
    return this.youtube({ part: 'snippet', q: `${title} teaser`, type: 'video', maxResults: 2 });
  }

  static youtubeBehindScenes(title) {
    return this.youtube({ part: 'snippet', q: `${title} behind the scenes`, type: 'video', maxResults: 3 });
  }

  // Build embed URL from video ID
  static youtubeEmbed(videoId) {
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
  }

  // ─── 4. FanArt.tv API ──────────────────────────────────────────────────────
  // HD logos, posters, backgrounds, disc art, banners

  static FANART_BASE = 'https://webservice.fanart.tv/v3';

  static async fanart(type, id) {
    const key = this._getKey('fanartApiKey');
    if (!key) return null;
    return this._get(`${this.FANART_BASE}/${type}/${id}?api_key=${key}`);
  }

  static fanartMovie(tmdbId) { return this.fanart('movies', tmdbId); }
  static fanartTv(tvdbId)    { return this.fanart('tv', tvdbId); }
  static fanartMusic(id)     { return this.fanart('music', id); }

  // Get best logo from fanart response
  static getBestLogo(fanartData, lang = 'en') {
    if (!fanartData) return null;
    const logoKey = fanartData.movielogo || fanartData.hdtvlogo || fanartData.tvthumb;
    if (!logoKey || !logoKey.length) return null;
    const eng = logoKey.find(l => l.lang === lang) || logoKey[0];
    return eng ? eng.url : null;
  }

  // Get best backdrop from fanart response
  static getBestBackdrop(fanartData) {
    if (!fanartData) return null;
    const bgs = fanartData.moviebackground || fanartData.showbackground || [];
    return bgs.length ? bgs[0].url : null;
  }

  // ─── 5. Watchmode API ──────────────────────────────────────────────────────
  // Real-time OTT availability: Netflix, Prime, JioHotstar, Sony LIV, ZEE5

  static WATCHMODE_BASE = 'https://api.watchmode.com/v1';

  static async watchmode(endpoint, params = {}) {
    const key = this._getKey('watchmodeApiKey');
    if (!key) return null;
    const q = new URLSearchParams({ apiKey: key, ...params }).toString();
    return this._get(`${this.WATCHMODE_BASE}${endpoint}?${q}`);
  }

  // Search Watchmode for a title ID
  static watchmodeSearch(query, type = 'movie') {
    return this.watchmode('/search', { search_field: 'name', search_value: query, types: type });
  }

  // Get streaming sources for a Watchmode title ID
  static watchmodeSources(titleId, regions = 'IN,US') {
    return this.watchmode(`/title/${titleId}/sources`, { regions });
  }

  // Get title details
  static watchmodeTitle(titleId) {
    return this.watchmode(`/title/${titleId}/details`);
  }

  // Streaming platform IDs for India
  static WATCHMODE_PLATFORMS = {
    netflix: 203,
    prime: 26,
    hotstar: 475,
    sonyliv: 1771,
    zee5: 1942,
    appletv: 371,
    mxplayer: 1796
  };

  // ─── 6. TVMaze API ─────────────────────────────────────────────────────────
  // Detailed TV schedules, episodes, seasons, cast — No API key needed!

  static TVMAZE_BASE = 'https://api.tvmaze.com';

  static tvmazeSearch(query)          { return this._get(`${this.TVMAZE_BASE}/search/shows?q=${encodeURIComponent(query)}`); }
  static tvmazeShow(id)               { return this._get(`${this.TVMAZE_BASE}/shows/${id}?embed[]=episodes&embed[]=cast`); }
  static tvmazeEpisodes(showId)       { return this._get(`${this.TVMAZE_BASE}/shows/${showId}/episodes`); }
  static tvmazeSeason(showId, s)      { return this._get(`${this.TVMAZE_BASE}/shows/${showId}/seasons/${s}/episodes`); }
  static tvmazeSchedule(country='IN') { return this._get(`${this.TVMAZE_BASE}/schedule?country=${country}`); }
  static tvmazePerson(id)             { return this._get(`${this.TVMAZE_BASE}/people/${id}?embed=castcredits`); }
  static tvmazeLookupImdb(imdbId)     { return this._get(`${this.TVMAZE_BASE}/lookup/shows?imdb=${imdbId}`); }

  // ─── 7. Jikan API (MyAnimeList) ────────────────────────────────────────────
  // Anime, Manga, Characters — No API key needed!

  static JIKAN_BASE = 'https://api.jikan.moe/v4';

  static jikanTopAnime(page = 1, filter = 'airing') { return this._get(`${this.JIKAN_BASE}/top/anime?page=${page}&filter=${filter}`); }
  static jikanTrendingAnime()                        { return this._get(`${this.JIKAN_BASE}/top/anime?filter=airing&limit=20`); }
  static jikanPopularAnime()                         { return this._get(`${this.JIKAN_BASE}/top/anime?filter=bypopularity&limit=20`); }
  static jikanAnimeDetail(id)                        { return this._get(`${this.JIKAN_BASE}/anime/${id}/full`); }
  static jikanAnimeEpisodes(id, page = 1)            { return this._get(`${this.JIKAN_BASE}/anime/${id}/episodes?page=${page}`); }
  static jikanAnimeCharacters(id)                    { return this._get(`${this.JIKAN_BASE}/anime/${id}/characters`); }
  static jikanSearchAnime(query)                     { return this._get(`${this.JIKAN_BASE}/anime?q=${encodeURIComponent(query)}&limit=20`); }
  static jikanTopManga(page = 1)                     { return this._get(`${this.JIKAN_BASE}/top/manga?page=${page}`); }
  static jikanSeasonNow()                            { return this._get(`${this.JIKAN_BASE}/seasons/now?limit=20`); }
  static jikanUpcomingSeason()                       { return this._get(`${this.JIKAN_BASE}/seasons/upcoming?limit=20`); }

  // Map Jikan anime to MovieVerse card format
  static mapJikanAnime(a) {
    return {
      id: `jk_${a.mal_id}`,
      title: a.title_english || a.title,
      posterUrl: a.images?.jpg?.large_image_url || a.images?.jpg?.image_url || '',
      backdropUrl: a.trailer?.images?.maximum_image_url || '',
      plot: a.synopsis || '',
      criticScore: a.score || 7.0,
      audienceScore: a.score || 7.0,
      releaseYear: a.year || new Date().getFullYear(),
      releaseDate: a.aired?.from ? a.aired.from.split('T')[0] : '',
      runtime: a.duration ? parseInt(a.duration) : 24,
      language: 'ja',
      genreIds: (a.genres || []).map(g => g.name),
      trailerUrl: a.trailer?.url || '',
      episodes: a.episodes || 12,
      isAnime: true,
      source: 'jikan'
    };
  }

  // ─── 8. Wikipedia API ──────────────────────────────────────────────────────
  // Actor/Director biographies, trivia, historical info — No API key needed!

  static WIKI_BASE = 'https://en.wikipedia.org/api/rest_v1';

  static wikiSummary(title) {
    return this._get(`${this.WIKI_BASE}/page/summary/${encodeURIComponent(title)}`);
  }

  static wikiSearch(query) {
    return this._get(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=5&format=json&origin=*`);
  }

  // ─── 9. NewsAPI ────────────────────────────────────────────────────────────
  // Entertainment news: Bollywood, Hollywood, OTT releases, celebrity gossip

  static async newsapi(params = {}) {
    const key = this._getKey('newsApiKey');
    if (!key) return null;
    const q = new URLSearchParams({ apiKey: key, ...params }).toString();
    return this._get(`https://newsapi.org/v2/everything?${q}`);
  }

  static newsBollywood(page = 1) {
    return this.newsapi({ q: 'Bollywood OR "Hindi movie" OR "Indian cinema"', language: 'en', sortBy: 'publishedAt', pageSize: 12, page });
  }

  static newsHollywood(page = 1) {
    return this.newsapi({ q: 'Hollywood OR "new movie release" OR Netflix OR "Prime Video"', language: 'en', sortBy: 'publishedAt', pageSize: 12, page });
  }

  static newsOTT(page = 1) {
    return this.newsapi({ q: 'Netflix OR "Amazon Prime" OR "Disney Plus" OR JioHotstar OR "OTT release"', language: 'en', sortBy: 'publishedAt', pageSize: 12, page });
  }

  static newsCelebrity(name) {
    return this.newsapi({ q: name, language: 'en', sortBy: 'publishedAt', pageSize: 5 });
  }

  // ─── 10. Spotify API ───────────────────────────────────────────────────────
  // Movie soundtracks, albums, artist details

  static async spotifyToken() {
    const id     = this._getKey('spotifyClientId');
    const secret = this._getKey('spotifyClientSecret');
    if (!id || !secret) return null;
    try {
      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: 'Basic ' + btoa(`${id}:${secret}`)
        },
        body: 'grant_type=client_credentials'
      });
      const data = await res.json();
      return data.access_token || null;
    } catch { return null; }
  }

  static async spotifySearch(query, token) {
    if (!token) return null;
    const q = new URLSearchParams({ q: query, type: 'album,track', limit: 10, market: 'IN' }).toString();
    return this._get(`https://api.spotify.com/v1/search?${q}`);
  }

  // ─── 11. Google Gemini AI ──────────────────────────────────────────────────
  // AI recommendations, mood-based search, review summaries, chatbot

  static async gemini(prompt) {
    const key = this._getKey('geminiApiKey');
    if (!key) return null;
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch { return null; }
  }

  // AI: Generate movie recommendations based on watch history titles
  static aiRecommendations(watchedTitles = []) {
    const prompt = `You are a movie recommendation AI. Based on these watched titles: ${watchedTitles.join(', ')}, recommend 5 movies with their genres and a one-line reason. Format as JSON array with fields: title, genre, reason.`;
    return this.gemini(prompt);
  }

  // AI: Summarize user reviews
  static aiSummarizeReviews(reviews = []) {
    const reviewText = reviews.slice(0, 5).map(r => r.text).join('\n---\n');
    const prompt = `Summarize these movie reviews in 2-3 sentences, highlighting the main sentiment:\n${reviewText}`;
    return this.gemini(prompt);
  }

  // AI: Mood-based movie recommendation
  static aiMoodRecommendation(mood) {
    const prompt = `I am feeling ${mood}. Recommend 5 movies that match this mood. Return as JSON array: [{title, year, genre, reason}]`;
    return this.gemini(prompt);
  }

  // AI: Natural language movie search
  static aiNaturalSearch(query) {
    const prompt = `The user searched for: "${query}" on an Indian OTT platform. Extract: genre, language, year range, mood, rating preference. Return as JSON: {genre, language, yearFrom, yearTo, mood, minRating}`;
    return this.gemini(prompt);
  }

  // ─── Batch Loader ──────────────────────────────────────────────────────────
  // Fetch data from multiple APIs in parallel for a movie detail page

  static async loadMovieFullDetail(tmdbId, title = '', imdbId = '') {
    const [tmdbData, omdbData, animeCheck] = await Promise.allSettled([
      this.tmdbMovieDetail(tmdbId),
      imdbId ? this.omdbById(imdbId) : (title ? this.omdbByTitle(title) : Promise.resolve(null)),
      Promise.resolve(null)
    ]);

    const tmdb = tmdbData.status === 'fulfilled' ? tmdbData.value : null;
    const omdb = omdbData.status === 'fulfilled' ? omdbData.value : null;

    // Extract trailer from TMDB videos
    let trailerKey = null;
    if (tmdb?.videos?.results) {
      const trailer = tmdb.videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube')
                   || tmdb.videos.results.find(v => v.site === 'YouTube');
      if (trailer) trailerKey = trailer.key;
    }

    return {
      tmdb,
      omdb,
      trailerUrl: trailerKey ? this.youtubeEmbed(trailerKey) : null,
      imdbRating: omdb?.imdbRating || null,
      rtScore: this.getRTScore(omdb),
      metacritic: omdb?.Metascore || null,
      awards: omdb?.Awards || null,
      boxOffice: omdb?.BoxOffice || null,
      castList: tmdb?.credits?.cast?.slice(0, 20) || [],
      crewList: tmdb?.credits?.crew?.slice(0, 10) || [],
      watchProviders: tmdb?.['watch/providers']?.results?.IN || null,
      images: tmdb?.images || null,
      reviews: tmdb?.reviews?.results?.slice(0, 5) || [],
      recommendations: tmdb?.recommendations?.results?.slice(0, 12) || [],
      similar: tmdb?.similar?.results?.slice(0, 12) || []
    };
  }

  // ─── Indian Language Map ───────────────────────────────────────────────────

  static INDIAN_LANG_MAP = {
    hindi:      { iso: 'hi', label: '🇮🇳 Hindi',      emoji: '🎬' },
    tamil:      { iso: 'ta', label: '🇮🇳 Tamil',      emoji: '🎥' },
    telugu:     { iso: 'te', label: '🇮🇳 Telugu',     emoji: '🎞️' },
    malayalam:  { iso: 'ml', label: '🌴 Malayalam',   emoji: '🌴' },
    kannada:    { iso: 'kn', label: '🇮🇳 Kannada',    emoji: '🎭' },
    marathi:    { iso: 'mr', label: '🎭 Marathi',     emoji: '🎭' },
    gujarati:   { iso: 'gu', label: '🪔 Gujarati',    emoji: '🪔' },
    punjabi:    { iso: 'pa', label: '🎶 Punjabi',     emoji: '🎶' },
    bengali:    { iso: 'bn', label: '📖 Bengali',     emoji: '📖' },
    odia:       { iso: 'or', label: '🇮🇳 Odia',       emoji: '🏛️' },
    assamese:   { iso: 'as', label: '🇮🇳 Assamese',   emoji: '🌿' },
    bhojpuri:   { iso: 'bh', label: '🇮🇳 Bhojpuri',   emoji: '🎵' }
  };

  // Fetch all Indian regional movies in parallel
  static async fetchAllIndianRegional() {
    const langs = ['hindi','tamil','telugu','malayalam','kannada','marathi','gujarati','punjabi','bengali'];
    const results = await Promise.allSettled(
      langs.map(lang => this.tmdbIndianMovies(this.INDIAN_LANG_MAP[lang].iso))
    );
    return langs.reduce((acc, lang, i) => {
      const r = results[i];
      acc[lang] = r.status === 'fulfilled' && r.value?.results ? r.value.results : [];
      return acc;
    }, {});
  }
}

// ─── Global Settings Key Reference ───────────────────────────────────────────
// All API keys are stored in movieverse_settings (localStorage) under these keys:
//   tmdbApiKey       → TMDB API Key (themoviedb.org)
//   omdbApiKey       → OMDb API Key (omdbapi.com)
//   youtubeApiKey    → YouTube Data API v3 Key
//   fanartApiKey     → FanArt.tv API Key
//   watchmodeApiKey  → Watchmode API Key
//   newsApiKey       → NewsAPI.org API Key
//   geminiApiKey     → Google Gemini API Key
//   spotifyClientId  → Spotify Client ID
//   spotifyClientSecret → Spotify Client Secret
//
// Add these keys via Settings page → API Keys section
// ─────────────────────────────────────────────────────────────────────────────
