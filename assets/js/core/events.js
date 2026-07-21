/**
 * StreamFlix Global Event Manager
 * Centralizes LocalStorage interactions, Toast UI, Mock Analytics, and Input Events.
 */
import { Store } from './store.js';

class EventManager {
    constructor() {
        this.initToastContainer();
        this.initGlobalShortcuts();
        this.initTheme();
    }

    // ─── Toast Notification System ───
    initToastContainer() {
        if (!document.getElementById('sf-toast-container')) {
            const container = document.createElement('div');
            container.id = 'sf-toast-container';
            Object.assign(container.style, { position: 'fixed', bottom: '20px', right: '20px', zIndex: '9999', display: 'flex', flexDirection: 'column', gap: '10px' });
            document.body.appendChild(container);
        }
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('sf-toast-container');
        const toast = document.createElement('div');
        const colors = { success: 'rgba(16, 185, 129, 0.9)', error: 'rgba(239, 68, 68, 0.9)', info: 'rgba(76, 155, 232, 0.9)', warning: 'rgba(245, 158, 11, 0.9)' };
        Object.assign(toast.style, {
            background: colors[type] || colors.info, color: '#fff', padding: '12px 24px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', fontWeight: '600', opacity: '0', transform: 'translateY(20px)', transition: 'all 0.3s ease', backdropFilter: 'blur(10px)'
        });
        toast.innerHTML = `<i class="fas fa-info-circle me-2"></i> ${message}`;
        container.appendChild(toast);
        requestAnimationFrame(() => { toast.style.opacity = '1'; toast.style.transform = 'translateY(0)'; });
        setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(20px)'; setTimeout(() => toast.remove(), 300); }, 3000);
    }

    // ─── Analytics System (Mock) ───
    track(eventName, payload = {}) {
        console.log(`[Analytics] ${eventName}:`, payload);
    }

    // ─── Interaction Handlers ───
    
    toggleWatchlist(id) {
        if (!id) return false;
        const isAdded = Store.toggleArrayItem('sf_watchlist', id);
        this.showToast(isAdded ? 'Added to Watchlist' : 'Removed from Watchlist', 'info');
        this.track('watchlist_toggle', { id, state: isAdded ? 'added' : 'removed' });
        return isAdded;
    }

    toggleFavorite(id) {
        if (!id) return false;
        const isAdded = Store.toggleArrayItem('sf_favorites', id);
        this.showToast(isAdded ? 'Added to Favorites' : 'Removed from Favorites', 'success');
        this.track('favorite_toggle', { id, state: isAdded ? 'added' : 'removed' });
        return isAdded;
    }

    toggleLike(id) {
        if (!id) return false;
        const isAdded = Store.toggleArrayItem('sf_liked', id);
        this.showToast(isAdded ? 'You liked this title' : 'Removed from Liked', 'info');
        this.track('like_toggle', { id });
        return isAdded;
    }

    triggerDownload(id) {
        if (!id) return;
        const isAdded = Store.toggleArrayItem('sf_downloads', id);
        if (isAdded) {
            this.showToast('Download started...', 'success');
            this.track('download_started', { id });
        }
    }

    // ─── Theme & Settings ───
    
    initTheme() {
        const prefs = Store.get('sf_app_prefs');
        this.applyTheme(prefs.theme);
    }

    toggleTheme() {
        const prefs = Store.get('sf_app_prefs');
        const newTheme = prefs.theme === 'dark' ? 'light' : 'dark';
        Store.updatePrefs('sf_app_prefs', { theme: newTheme });
        this.applyTheme(newTheme);
        this.showToast(`Theme changed to ${newTheme}`, 'info');
    }

    applyTheme(theme) {
        if (theme === 'light') {
            document.documentElement.style.setProperty('--bg-base', '#f8f9fa');
            document.documentElement.style.setProperty('--bg-surface', '#ffffff');
            document.documentElement.style.setProperty('--text-primary', '#111827');
            document.documentElement.style.setProperty('--text-secondary', '#4B5563');
        } else {
            // Revert to dark mode CSS variables defined in variables.css
            document.documentElement.style.removeProperty('--bg-base');
            document.documentElement.style.removeProperty('--bg-surface');
            document.documentElement.style.removeProperty('--text-primary');
            document.documentElement.style.removeProperty('--text-secondary');
        }
    }

    // ─── Input & Global Events ───
    
    initGlobalShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ignore if typing in an input
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

            switch(e.key.toLowerCase()) {
                case 's': // Search
                    e.preventDefault();
                    if(window.Router) window.Router.navigate('search');
                    break;
                case 't': // Theme
                    e.preventDefault();
                    this.toggleTheme();
                    break;
                case 'escape': // Go Back
                    e.preventDefault();
                    if(window.Router) window.Router.goBack();
                    break;
            }
        });
    }

    attachPlayerGestures(videoElement) {
        if (!videoElement) return;

        // Keyboard Video Control
        document.addEventListener('keydown', (e) => {
            if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
            switch(e.key.toLowerCase()) {
                case ' ': // Space = Play/Pause
                    e.preventDefault();
                    videoElement.paused ? videoElement.play() : videoElement.pause();
                    this.showToast(videoElement.paused ? 'Paused' : 'Playing', 'info');
                    break;
                case 'm': // Mute
                    videoElement.muted = !videoElement.muted;
                    this.showToast(videoElement.muted ? 'Muted' : 'Unmuted', 'info');
                    break;
                case 'f': // Fullscreen
                    if (document.fullscreenElement) document.exitFullscreen();
                    else videoElement.requestFullscreen();
                    break;
                case 'arrowright': // Forward 10s
                    videoElement.currentTime += 10;
                    break;
                case 'arrowleft': // Back 10s
                    videoElement.currentTime -= 10;
                    break;
            }
        });

        // Touch Swipe Gestures
        let touchStartX = 0;
        let touchStartY = 0;
        videoElement.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        });
        
        videoElement.addEventListener('touchend', e => {
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndY = e.changedTouches[0].screenY;
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            
            // Horizontal swipe (Seek)
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (Math.abs(diffX) > 50) { // threshold
                    if (diffX > 0) {
                        videoElement.currentTime += 15;
                        this.showToast('Forward 15s', 'info');
                    } else {
                        videoElement.currentTime -= 15;
                        this.showToast('Rewind 15s', 'info');
                    }
                }
            } 
            // Vertical swipe (Volume)
            else {
                if (Math.abs(diffY) > 50) {
                    if (diffY < 0) videoElement.volume = Math.min(1, videoElement.volume + 0.1);
                    else videoElement.volume = Math.max(0, videoElement.volume - 0.1);
                    this.showToast(`Volume: ${Math.round(videoElement.volume * 100)}%`, 'info');
                }
            }
        });
    }
}

export const Events = new EventManager();
window.StreamFlixEvents = Events;
