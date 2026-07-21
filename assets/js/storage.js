// Storage Service for LocalStorage
const Storage = {
    get: (key) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error("Error reading from localStorage", e);
            return null;
        }
    },
    
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error("Error writing to localStorage", e);
        }
    },
    
    remove: (key) => {
        localStorage.removeItem(key);
    },

    // Specific Getters & Setters
    getWatchlist: () => Storage.get('movieverse_watchlist') || [],
    
    addToWatchlist: (movie) => {
        const watchlist = Storage.getWatchlist();
        if (!watchlist.find(m => m.id === movie.id)) {
            watchlist.push(movie);
            Storage.set('movieverse_watchlist', watchlist);
            return true;
        }
        return false;
    },
    
    removeFromWatchlist: (id) => {
        let watchlist = Storage.getWatchlist();
        watchlist = watchlist.filter(m => m.id !== id);
        Storage.set('movieverse_watchlist', watchlist);
    },
    
    isInWatchlist: (id) => {
        const watchlist = Storage.getWatchlist();
        return watchlist.some(m => m.id === id);
    },

    getTheme: () => Storage.get('movieverse_theme') || 'dark',
    setTheme: (theme) => Storage.set('movieverse_theme', theme)
};
