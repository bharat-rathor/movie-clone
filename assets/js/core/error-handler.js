/**
 * StreamFlix Global Error Handler
 * Enforces the fallback UIs and recovery protocols defined in ERROR_HANDLING.md
 */

import { Events } from './events.js';

class GlobalErrorHandler {
    constructor() {
        this.initGlobalListeners();
    }

    /**
     * Catches unhandled exceptions and network offline events globally.
     */
    initGlobalListeners() {
        window.addEventListener('offline', () => {
            Events.showToast('You are offline. Some features may be unavailable.', 'error');
            this.renderOfflineOverlay();
        });

        window.addEventListener('online', () => {
            const overlay = document.getElementById('sf-offline-overlay');
            if (overlay) overlay.remove();
            Events.showToast('Back online!', 'success');
        });

        // Catch global unhandled promise rejections (like failed fetch)
        window.addEventListener('unhandledrejection', (event) => {
            console.error('[ErrorManager] Unhandled Promise Rejection:', event.reason);
            // We do not alert the user for silent background fetch failures,
            // but we log them.
        });
    }

    /**
     * Renders a full-screen offline blocker.
     */
    renderOfflineOverlay() {
        if (document.getElementById('sf-offline-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'sf-offline-overlay';
        Object.assign(overlay.style, {
            position: 'fixed',
            top: '0', left: '0', right: '0', bottom: '0',
            backgroundColor: 'rgba(8, 9, 15, 0.95)',
            backdropFilter: 'blur(10px)',
            zIndex: '99999',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontFamily: 'Inter, sans-serif'
        });

        overlay.innerHTML = `
            <i class="fas fa-wifi text-danger" style="font-size: 5rem; margin-bottom: 20px;"></i>
            <h2 style="font-weight: 800; font-size: 2.5rem; margin-bottom: 10px;">Connection Lost</h2>
            <p style="color: #9CA3AF; margin-bottom: 30px;">Please check your internet connection.</p>
            <button onclick="window.location.reload()" class="btn btn-primary px-4 py-2 rounded-pill" style="font-weight:700;">Retry Connection</button>
        `;

        document.body.appendChild(overlay);
    }

    /**
     * Injects a 404 "Not Found" state into a specific container.
     * Used when a movie ID in the URL doesn't exist in the JSON.
     */
    render404(containerId, message = "The content you're looking for doesn't exist.") {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <div style="min-height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
                <i class="fas fa-heart-broken" style="font-size: 6rem; color: rgba(255,255,255,0.1); margin-bottom: 20px;"></i>
                <h1 style="font-weight: 800; margin-bottom: 15px;">Content Not Found</h1>
                <p style="color: #9CA3AF; max-width: 500px; margin-bottom: 30px;">${message}</p>
                <a href="../home/home.html" class="btn btn-outline-light rounded-pill px-4">Return Home</a>
            </div>
        `;
    }

    /**
     * Injects an empty state for grids (e.g., Search yields 0 results)
     */
    renderEmptyState(containerId, message = "We couldn't find anything matching your criteria.") {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <div style="grid-column: 1 / -1; padding: 100px 0; text-align: center;">
                <i class="fas fa-search" style="font-size: 4rem; color: rgba(255,255,255,0.1); margin-bottom: 20px;"></i>
                <h3 style="font-weight: 700; margin-bottom: 10px;">No Results Found</h3>
                <p style="color: #9CA3AF;">${message}</p>
            </div>
        `;
    }
}

export const ErrorHandler = new GlobalErrorHandler();
window.StreamFlixErrorHandler = ErrorHandler;
