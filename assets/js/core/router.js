/**
 * StreamFlix Enterprise Routing System
 * Handles Deep Linking, History Management, URL Parsing, and 404 Redirection for MPA architecture.
 */

class NavigationRouter {
    constructor() {
        this.basePath = '/pages/';
        this.currentParams = new URLSearchParams(window.location.search);
        this.history = JSON.parse(sessionStorage.getItem('sf_route_history') || '[]');
        this.initHistoryTracking();
    }

    /**
     * ─── URL MANAGER & DEEP LINK HANDLER ────────────────────────
     */
    getParam(key) {
        return this.currentParams.get(key);
    }

    getAllParams() {
        const params = {};
        for (const [key, value] of this.currentParams.entries()) {
            params[key] = value;
        }
        return params;
    }

    requireParam(key, fallbackRoute = 'home') {
        const val = this.getParam(key);
        if (!val) {
            console.warn(`[Router] Missing required param: ${key}. Redirecting...`);
            this.navigate(fallbackRoute);
            return null;
        }
        return val;
    }

    /**
     * ─── ROUTE HELPER & NAVIGATION UTILITIES ────────────────────
     */
    getRouteMap() {
        return {
            'home': '../home/home.html',
            'movies': '../movies/movies.html',
            'movie-details': '../movies/movie-details.html',
            'series': '../series/series.html',
            'series-details': '../series/series-details.html',
            'movie-player': '../movies/movie-player.html',
            'episode-player': '../series/episode-player.html',
            'tv-player': '../live/tv-player.html',
            'actor': '../actors/actor-profile.html',
            'search': '../search/search.html',
            'watchlist': '../profile/watchlist.html',
            'continue-watching': '../profile/continue-watching.html',
            'profile': '../profile/profile.html',
            'live': '../live/live-tv.html',
            'genre': '../category/genre.html'
        };
    }

    navigate(routeKey, params = {}) {
        const routes = this.getRouteMap();
        let targetPath = routes[routeKey];
        
        if (!targetPath) {
            console.error(`[Router] Route key '${routeKey}' not found.`);
            this.trigger404();
            return;
        }

        if (Object.keys(params).length > 0) {
            const qs = new URLSearchParams(params).toString();
            targetPath += `?${qs}`;
        }

        window.location.href = targetPath;
    }

    /**
     * ─── HISTORY MANAGER ────────────────────────────────────────
     */
    initHistoryTracking() {
        // Record current path to session history on load
        const currentPath = window.location.pathname + window.location.search;
        if (this.history[this.history.length - 1] !== currentPath) {
            this.history.push(currentPath);
            // Keep history array manageable
            if (this.history.length > 20) this.history.shift();
            sessionStorage.setItem('sf_route_history', JSON.stringify(this.history));
        }
    }

    goBack(fallbackRoute = 'home') {
        if (this.history.length > 1) {
            // Remove current page
            this.history.pop();
            // Get previous page
            const prev = this.history.pop();
            sessionStorage.setItem('sf_route_history', JSON.stringify(this.history));
            window.location.href = prev;
        } else {
            this.navigate(fallbackRoute);
        }
    }

    /**
     * ─── 404 REDIRECT HANDLER ───────────────────────────────────
     */
    trigger404() {
        console.error('[Router] Triggering 404 Not Found state.');
        if (window.StreamFlixErrorHandler) {
            window.StreamFlixErrorHandler.render404('content-rows-container', "The requested route does not exist.");
            window.StreamFlixErrorHandler.render404('details-container', "The requested route does not exist.");
        } else {
            this.navigate('home');
        }
    }

    /**
     * ─── BREADCRUMB GENERATOR ───────────────────────────────────
     */
    generateBreadcrumbs(entityName = null) {
        const path = window.location.pathname;
        let crumbs = [{ label: 'Home', route: 'home' }];

        if (path.includes('movies')) crumbs.push({ label: 'Movies', route: 'movies' });
        if (path.includes('series')) crumbs.push({ label: 'Series', route: 'series' });
        if (path.includes('profile')) crumbs.push({ label: 'Profile', route: 'profile' });

        if (entityName) {
            crumbs.push({ label: entityName, route: null });
        }

        return crumbs.map((crumb, idx) => {
            const isLast = idx === crumbs.length - 1;
            if (isLast || !crumb.route) {
                return `<span class="breadcrumb-current text-white">${crumb.label}</span>`;
            }
            // Need to return raw onclick strings since this returns HTML
            return `<a href="javascript:void(0)" onclick="window.Router.navigate('${crumb.route}')" class="breadcrumb-link text-muted text-decoration-none">${crumb.label}</a>`;
        }).join(' <i class="fas fa-chevron-right text-muted mx-2" style="font-size:0.8rem;"></i> ');
    }
}

export const Router = new NavigationRouter();
window.Router = Router;
