/**
 * StreamFlix Global UI Component Library
 * Converts repeated HTML into dynamic JavaScript factories.
 */

import { Router } from './router.js';

class UIComponentLibrary {
    
    /**
     * Injects the global Navbar into a specified container (or body).
     */
    renderNavbar(activePath = 'home') {
        // Ensure sidebar CSS is loaded
        if (!document.querySelector('link[href*="sidebar.css"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = '../../assets/css/components/sidebar.css';
            document.head.appendChild(link);
        }

        let user = null;
        if (window.StreamFlixStore) {
            user = window.StreamFlixStore.get('sf_user');
        } else {
            try { user = JSON.parse(localStorage.getItem('sf_user')); } catch(e){}
        }

        // ─── TOP NAVBAR ───
        const nav = document.createElement('nav');
        nav.className = 'sf-navbar transparent';
        nav.id = 'main-nav';
        nav.innerHTML = `
            <div class="nav-hamburger" id="nav-toggle">
                <span></span>
                <span></span>
                <span></span>
            </div>
            
            <a href="javascript:void(0)" onclick="window.Router.navigate('home')" class="nav-logo">StreamFlix</a>
            
            <ul class="nav-links">
                <li><a href="javascript:void(0)" onclick="window.Router.navigate('home')" class="${activePath === 'home' ? 'active' : ''}">Home</a></li>
                <li><a href="javascript:void(0)" onclick="window.Router.navigate('movies')" class="${activePath === 'movies' ? 'active' : ''}">Movies</a></li>
            <div class="nav-actions ms-auto" style="flex: 1; justify-content: flex-end; gap: var(--sp-4); padding-left: 20px;">
                <div class="nav-search-bar" onclick="window.Router.navigate('search')" style="width: 300px; max-width: 100%;">
                    <i class="fas fa-search text-muted"></i>
                    <input type="text" placeholder="Movies, Shows, Anime..." style="flex: 1; background: transparent; border: none; color: white; outline: none; margin-left: 8px;">
                    <i class="fas fa-microphone text-muted ms-auto" style="cursor: pointer;"></i>
                </div>
                
                <a href="javascript:void(0)" class="text-white text-decoration-none mx-2 d-none d-md-block" title="Language">
                    <i class="fas fa-language" style="font-size:1.2rem;"></i>
                </a>
                
                <a href="javascript:void(0)" onclick="window.Router.navigate('downloads')" class="text-white text-decoration-none mx-2 d-none d-md-block" title="Downloads">
                    <i class="fas fa-download" style="font-size:1.2rem;"></i>
                </a>

                <a href="javascript:void(0)" onclick="window.Router.navigate('watchlist')" class="text-white text-decoration-none mx-2 d-none d-md-block" title="Watchlist">
                    <i class="fas fa-bookmark" style="font-size:1.2rem;"></i>
                </a>
                
                <a href="javascript:void(0)" class="text-white text-decoration-none mx-2 position-relative" title="Notifications">
                    <i class="fas fa-bell" style="font-size:1.2rem;"></i>
                    <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:0.6rem;">3</span>
                </a>

                <a href="javascript:void(0)" onclick="window.Router.navigate('profile')" class="text-white text-decoration-none ms-3 d-flex align-items-center gap-2">
                    <img src="${(user && user.avatar) ? user.avatar : 'https://ui-avatars.com/api/?name=User&background=random'}" style="width:36px;height:36px;border-radius:50%;border:2px solid var(--accent-purple);" onerror="this.src='https://ui-avatars.com/api/?name=User'">
                    <i class="fas fa-caret-down d-none d-lg-block" style="font-size: 0.8rem;"></i>
                </a>
            </div>
        `;
        document.body.prepend(nav);

        // ─── LEFT SIDEBAR (PREMIUM OTT HOVER STYLE) ───
        const sidebar = document.createElement('aside');
        sidebar.className = 'sf-sidebar';
        sidebar.id = 'main-sidebar';
        sidebar.innerHTML = `
            <div class="sidebar-header" id="sidebar-hamburger">
                <div class="hamburger-icon">
                    <span></span><span></span><span></span>
                </div>
                <div class="sidebar-logo-text">Stream<span>Flix</span></div>
            </div>

            <div style="flex:1; overflow-y:auto; overflow-x:hidden;" class="pb-5">
                <ul class="sidebar-menu mt-2">
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('home')" class="${activePath === 'home' ? 'active' : ''}"><i class="fas fa-home"></i> <span class="sidebar-text">Home</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('search')" class="${activePath === 'search' ? 'active' : ''}"><i class="fas fa-search"></i> <span class="sidebar-text">Search</span></a></li>
                </ul>
                
                <div class="sidebar-title">Content</div>
                <ul class="sidebar-menu">
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('movies')" class="${activePath === 'movies' ? 'active' : ''}"><i class="fas fa-film"></i> <span class="sidebar-text">Movies</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('series')" class="${activePath === 'series' ? 'active' : ''}"><i class="fas fa-tv"></i> <span class="sidebar-text">TV Shows</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('web-series')" class="${activePath === 'web-series' ? 'active' : ''}"><i class="fas fa-laptop"></i> <span class="sidebar-text">Web Series</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('live')" class="${activePath === 'live' ? 'active' : ''}"><i class="fas fa-broadcast-tower"></i> <span class="sidebar-text">Live TV</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('sports')" class="${activePath === 'sports' ? 'active' : ''}"><i class="fas fa-futbol"></i> <span class="sidebar-text">Sports</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('anime')" class="${activePath === 'anime' ? 'active' : ''}"><i class="fas fa-user-ninja"></i> <span class="sidebar-text">Anime</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('kids')" class="${activePath === 'kids' ? 'active' : ''}"><i class="fas fa-child"></i> <span class="sidebar-text">Kids</span></a></li>
                </ul>
                
                <div class="sidebar-title">Discover</div>
                <ul class="sidebar-menu">
                    <li><a href="javascript:void(0)"><i class="fas fa-fire"></i> <span class="sidebar-text">Trending</span></a></li>
                </ul>

                <div class="sidebar-title">Library</div>
                <ul class="sidebar-menu">
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('watchlist')" class="${activePath === 'watchlist' ? 'active' : ''}"><i class="fas fa-heart"></i> <span class="sidebar-text">Watchlist</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('downloads')" class="${activePath === 'downloads' ? 'active' : ''}"><i class="fas fa-download"></i> <span class="sidebar-text">Downloads</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('continue-watching')" class="${activePath === 'continue-watching' ? 'active' : ''}"><i class="fas fa-history"></i> <span class="sidebar-text">History</span></a></li>
                </ul>

                <div class="sidebar-title">General</div>
                <ul class="sidebar-menu">
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('profile')" class="${activePath === 'profile' ? 'active' : ''}"><i class="fas fa-user"></i> <span class="sidebar-text">Profile</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.StreamFlixEvents.toggleTheme()"><i class="fas fa-moon"></i> <span class="sidebar-text">Settings</span></a></li>
                    <li><a href="javascript:void(0)" onclick="window.Router.navigate('help')" class="${activePath === 'help' ? 'active' : ''}"><i class="fas fa-question-circle"></i> <span class="sidebar-text">Help Center</span></a></li>
                </ul>
            </div>
        `;
        document.body.prepend(sidebar);

        // ─── BEHAVIORS ───
        window.addEventListener('scroll', () => {
            if(window.scrollY > 20) {
                nav.classList.remove('transparent');
                nav.classList.add('scrolled');
            } else {
                nav.classList.add('transparent');
                nav.classList.remove('scrolled');
            }
        });
        
        setTimeout(() => {
            const toggleBtn = document.getElementById('sidebar-hamburger');
            if(toggleBtn) {
                toggleBtn.addEventListener('click', () => {
                    sidebar.classList.toggle('expanded');
                });
            }
        }, 100);
    }

    /**
     * Injects the global Footer.
     */
    renderFooter() {
        const footer = document.createElement('footer');
        footer.className = 'mt-5 p-5 border-top';
        footer.style.borderColor = 'rgba(255,255,255,0.05) !important';
        footer.innerHTML = `
            <div class="text-center text-muted">
                <p>&copy; ${new Date().getFullYear()} StreamFlix Enterprise. All rights reserved.</p>
                <div class="d-flex justify-content-center gap-4 mt-3">
                    <a href="#" class="text-muted"><i class="fab fa-twitter"></i></a>
                    <a href="#" class="text-muted"><i class="fab fa-instagram"></i></a>
                    <a href="#" class="text-muted"><i class="fab fa-youtube"></i></a>
                </div>
            </div>
        `;
        document.body.appendChild(footer);
    }

    /**
     * Creates a standard Hero Banner DOM string
     */
    createHeroBanner(item, isSaved) {
        if (!item) return '';
        const routeKey = item.type === 'series' ? 'series-details' : 'movie-details';
        const playerKey = item.type === 'series' ? 'episode-player' : 'movie-player';
        const typeLabel = (item.type || 'Movie').toUpperCase();
        
        return `
            <div class="hero-slide" style="background-image: url('${item.backdrop_path}');">
                <div class="hero-content">
                    <h1 class="hero-title">${item.title}</h1>
                    <div class="hero-meta">
                        <span class="badge bg-danger">${typeLabel}</span>
                        <span><i class="fas fa-star text-warning me-1"></i>${item.imdb_rating || 'N/A'}</span>
                        <span>${item.release_year || ''}</span>
                    </div>
                    <p class="hero-desc">${item.overview || 'Stream this title instantly on StreamFlix.'}</p>
                    
                    <div class="hero-actions">
                        <button onclick="window.Router.navigate('${playerKey}', { id: '${item.id}' })" class="btn-play-hero">
                            <i class="fas fa-play"></i> Watch Now
                        </button>
                        <button onclick="window.Router.navigate('${routeKey}', { id: '${item.id}' })" class="btn-icon-hero" title="Info">
                            <i class="fas fa-info"></i>
                        </button>
                        <button class="btn-icon-hero btn-hero-watchlist ${isSaved ? 'bg-primary border-primary text-black' : ''}" data-id="${item.id}" title="Watchlist">
                            <i class="fas ${isSaved ? 'fa-check' : 'fa-plus'}"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Creates a reusable Swiper Slider row container
     */
    createSliderRow(title, iconClass, itemsHtml) {
        return `
            <div class="content-row">
                <h2 class="row-title"><i class="fas ${iconClass}"></i> ${title}</h2>
                <div class="swiper row-swiper">
                    <div class="swiper-wrapper pt-2 pb-4">
                        ${itemsHtml}
                    </div>
                </div>
            </div>
        `;
    }
}

export const Components = new UIComponentLibrary();
window.StreamFlixComponents = Components;
