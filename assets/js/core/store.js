/**
 * StreamFlix State Manager (LocalStorage Database)
 * Implements the strict schema and recovery protocols
 */

const SCHEMAS = {
    sf_watchlist: [],
    sf_history: {},
    sf_favorites: [],
    sf_liked: [],
    sf_downloads: [],
    sf_search_history: [],
    sf_playback_prefs: { autoplay: true, quality: 'auto', speed: 1 },
    sf_app_prefs: { theme: 'dark', lang: 'en' },
    sf_notifications: {}
};

class LocalStore {
    get(key) {
        if (!SCHEMAS.hasOwnProperty(key)) return null;
        const raw = localStorage.getItem(key);
        if (!raw) return SCHEMAS[key];
        try {
            return JSON.parse(raw);
        } catch (error) {
            console.error(`[Store] Corrupt data in ${key}. Recovering...`);
            this.set(key, SCHEMAS[key]); 
            return SCHEMAS[key];
        }
    }

    set(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            window.dispatchEvent(new CustomEvent(`${key}_updated`, { detail: data }));
            return true;
        } catch (error) {
            console.error(`[Store] Write failed for ${key}`, error);
            return false;
        }
    }

    toggleArrayItem(key, id) {
        let list = this.get(key);
        if (!Array.isArray(list)) list = [];
        let isAdded = false;
        if (list.includes(id)) {
            list = list.filter(x => x !== id);
        } else {
            list.push(id);
            isAdded = true;
        }
        this.set(key, list);
        return isAdded;
    }

    saveProgress(id, time, total) {
        if (total <= 0) return;
        const history = this.get('sf_history');
        history[id] = { time: Math.floor(time), total: Math.floor(total), timestamp: Date.now() };
        this.set('sf_history', history);
    }
    
    updatePrefs(key, newSettings) {
        const current = this.get(key);
        const merged = { ...current, ...newSettings };
        this.set(key, merged);
        return merged;
    }
}

export const Store = new LocalStore();
window.StreamFlixStore = Store;
