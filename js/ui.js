import { config } from './config.js';
import { helper } from './helper.js';
import { storage } from './storage.js';

export const ui = {
  getCardHTML(movie, type = 'movie') {
    const id = movie.id;
    const title = movie.title || movie.name || 'Unknown';
    let poster = movie.poster_path ? `${config.IMG_BASE_W500}${movie.poster_path}` : '../assets/images/no-poster.jpg';
    const rating = helper.formatRating(movie.vote_average);
    const year = helper.getYear(movie.release_date || movie.first_air_date);
    const inWatchlist = storage.isInWatchlist(id);
    
    // Support routing depending on the folder depth
    const detailUrl = window.location.pathname.includes('pages/') 
      ? `../movies/movie-details.html?id=${id}&type=${type}`
      : `pages/movies/movie-details.html?id=${id}&type=${type}`;

    return `
      <div class="pm-card swiper-slide ${type === 'movie' ? 'pm-card-movie' : 'pm-card-tv'}">
        <div class="pm-card-img-wrapper" style="position:relative; width:100%; aspect-ratio:2/3; overflow:hidden; border-radius:10px;">
          <img src="${poster}" alt="${title}" class="pm-card-img" style="width:100%; height:100%; object-fit:cover;" loading="lazy">
          <div class="pm-card-overlay" style="position:absolute; inset:0; background:rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; opacity:0; transition:opacity 0.3s;">
            <a href="${detailUrl}" class="btn-play-circle" style="width:50px; height:50px; border-radius:50%; background:var(--accent-purple, #6c5ce7); color:white; display:flex; align-items:center; justify-content:center; font-size:1.5rem;"><i class="fas fa-play"></i></a>
          </div>
        </div>
        <div class="pm-card-info" style="padding:10px 0;">
          <h4 class="pm-card-title" style="font-size:1rem; font-weight:600; margin:0 0 5px 0; color:white; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</h4>
          <div class="pm-card-meta" style="font-size:0.85rem; color:#aaa; display:flex; justify-content:space-between;">
            <span>${year}</span>
            <span><i class="fas fa-star" style="color:#f5a623;"></i> ${rating}</span>
          </div>
        </div>
      </div>
    `;
  },
  
  renderNavbarAndSidebar() {
    if (!document.querySelector('link[href*="sidebar.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '../../assets/css/components/sidebar.css';
      document.head.appendChild(link);
    }

    if (!document.getElementById('sf-dynamic-styles')) {
      const style = document.createElement('style');
      style.id = 'sf-dynamic-styles';
      style.textContent = `
        .pm-card { transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s ease; cursor: pointer; }
        .pm-card:hover { transform: translateY(-8px) scale(1.03); box-shadow: 0 15px 30px rgba(0,0,0,0.6); z-index: 10; position: relative; }
        .pm-card-img-wrapper { overflow: hidden; border-radius: 10px; }
        .pm-card-img { transition: transform 0.5s ease; }
        .pm-card:hover .pm-card-img { transform: scale(1.1); }
        .pm-card-overlay { opacity: 0; transition: opacity 0.3s ease, backdrop-filter 0.3s ease; backdrop-filter: blur(0px); }
        .pm-card:hover .pm-card-overlay { opacity: 1 !important; backdrop-filter: blur(3px); }
        .btn-play-circle { transform: scale(0.8); transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), background-color 0.3s ease; }
        .pm-card:hover .btn-play-circle { transform: scale(1); background-color: var(--accent-gold, #f5a623) !important; color: #000 !important; }
        .btn-play-circle:hover { transform: scale(1.1) !important; box-shadow: 0 0 15px var(--accent-gold, #f5a623); }
        .sf-page-link { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #fff; margin: 0 3px; border-radius: 8px !important; }
        .sf-page-link:hover { background: rgba(255,255,255,0.15); color: #fff; border-color: rgba(255,255,255,0.3); }
        .page-item.active .sf-page-link { background: var(--accent-gold, #f5a623); border-color: var(--accent-gold, #f5a623); color: #000; font-weight: bold; }
        .page-item.disabled .sf-page-link { background: transparent; color: #666; border-color: transparent; }
        .btn-play { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important; }
        .btn-play:hover { transform: translateY(-5px) scale(1.05) !important; box-shadow: 0 15px 30px rgba(245, 166, 35, 0.4) !important; }
        .btn-info { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important; }
        .btn-info:hover { transform: translateY(-5px) scale(1.05) !important; background: rgba(255,255,255,0.2) !important; border-color: rgba(255,255,255,0.5) !important; box-shadow: 0 15px 30px rgba(255, 255, 255, 0.1) !important; }
        .custom-dropdown-menu { display: none; position: absolute; top: 100%; left: 0; right: 0; z-index: 1000; background: var(--bg-surface); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; margin-top: 5px; box-shadow: 0 15px 30px rgba(0,0,0,0.8); padding: 5px; max-height: 300px; overflow-y: auto; }
        .custom-dropdown-menu.show { display: block; animation: dropdownFade 0.2s ease; }
        @keyframes dropdownFade { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        .custom-dropdown-item { display: block; padding: 10px 15px; color: #fff; text-decoration: none; border-radius: 5px; transition: 0.2s; cursor: pointer; }
        .custom-dropdown-item:hover, .custom-dropdown-item.active { background: rgba(255,255,255,0.1); color: var(--accent-gold, #f5a623); }
        .custom-dropdown-btn { background: rgba(255,255,255,0.05); border: 1px solid var(--border); color: #fff; padding: 10px 15px; border-radius: var(--r-sm); width: 100%; text-align: left; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: 0.2s; }
        .custom-dropdown-btn:hover { border-color: var(--color-primary); background: rgba(255,255,255,0.1); }
      `;
      document.head.appendChild(style);
    }
  },

  initCustomSelects() {
    document.querySelectorAll('select.filter-select').forEach(select => {
        if (select.nextElementSibling && select.nextElementSibling.classList.contains('custom-dropdown-container')) return;
        
        select.style.display = 'none'; // hide native select
        
        const container = document.createElement('div');
        container.className = 'custom-dropdown-container';
        container.style.position = 'relative';
        container.style.flex = '1';
        container.style.minWidth = '160px';
        
        const btn = document.createElement('div');
        btn.className = 'custom-dropdown-btn';
        
        const menu = document.createElement('div');
        menu.className = 'custom-dropdown-menu';
        
        const updateMenu = () => {
            menu.innerHTML = '';
            let selectedText = 'Select...';
            Array.from(select.options).forEach(opt => {
                if (opt.selected) selectedText = opt.text;
                const a = document.createElement('a');
                a.className = `custom-dropdown-item ${opt.selected ? 'active' : ''}`;
                a.textContent = opt.text;
                a.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    select.value = opt.value;
                    select.dispatchEvent(new Event('change'));
                    updateMenu();
                    menu.classList.remove('show');
                };
                menu.appendChild(a);
            });
            btn.innerHTML = `<span>${selectedText}</span> <i class="fas fa-chevron-down" style="font-size:0.8rem; color: #888;"></i>`;
        };
        
        btn.onclick = (e) => {
            e.stopPropagation();
            const isOpen = menu.classList.contains('show');
            document.querySelectorAll('.custom-dropdown-menu').forEach(m => m.classList.remove('show'));
            if (!isOpen) menu.classList.add('show');
        };
        
        updateMenu();
        const observer = new MutationObserver(() => updateMenu());
        observer.observe(select, { childList: true });
        select.addEventListener('change', () => updateMenu());
        
        container.appendChild(btn);
        container.appendChild(menu);
        select.parentNode.insertBefore(container, select.nextSibling);
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-dropdown-menu').forEach(m => m.classList.remove('show'));
    });
  },

  renderNavbarAndSidebar() {
    // 1. Check User Session
    const isAuthPage = window.location.href.includes('/auth/');
    const userString = localStorage.getItem('sf_user');
    const user = userString ? JSON.parse(userString) : null;
    
    if (!document.querySelector('link[href*="sidebar.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '../../assets/css/components/sidebar.css';
      document.head.appendChild(link);
    }

    if (!document.getElementById('sf-dynamic-styles')) {
      const style = document.createElement('style');
      style.id = 'sf-dynamic-styles';
      style.textContent = `
        .pm-card { transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s ease; cursor: pointer; }
        .pm-card:hover { transform: translateY(-8px) scale(1.03); box-shadow: 0 15px 30px rgba(0,0,0,0.6); z-index: 10; position: relative; }
        .pm-card-img-wrapper { overflow: hidden; border-radius: 10px; }
        .pm-card-img { transition: transform 0.5s ease; }
        .pm-card:hover .pm-card-img { transform: scale(1.1); }
        .pm-card-overlay { opacity: 0; transition: opacity 0.3s ease, backdrop-filter 0.3s ease; backdrop-filter: blur(0px); }
        .pm-card:hover .pm-card-overlay { opacity: 1 !important; backdrop-filter: blur(3px); }
        .btn-play-circle { transform: scale(0.8); transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), background-color 0.3s ease; }
        .pm-card:hover .btn-play-circle { transform: scale(1); background-color: var(--accent-gold, #f5a623) !important; color: #000 !important; }
        .btn-play-circle:hover { transform: scale(1.1) !important; box-shadow: 0 0 15px var(--accent-gold, #f5a623); }
        .sf-page-link { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #fff; margin: 0 3px; border-radius: 8px !important; }
        .sf-page-link:hover { background: rgba(255,255,255,0.15); color: #fff; border-color: rgba(255,255,255,0.3); }
        .page-item.active .sf-page-link { background: var(--accent-gold, #f5a623); border-color: var(--accent-gold, #f5a623); color: #000; font-weight: bold; }
        .page-item.disabled .sf-page-link { background: transparent; color: #666; border-color: transparent; }
        .btn-play { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important; }
        .btn-play:hover { transform: translateY(-5px) scale(1.05) !important; box-shadow: 0 15px 30px rgba(245, 166, 35, 0.4) !important; }
        .btn-info { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important; }
        .btn-info:hover { transform: translateY(-5px) scale(1.05) !important; background: rgba(255,255,255,0.2) !important; border-color: rgba(255,255,255,0.5) !important; box-shadow: 0 15px 30px rgba(255, 255, 255, 0.1) !important; }
        .custom-dropdown-menu { display: none; position: absolute; top: 100%; left: 0; right: 0; z-index: 1000; background: var(--bg-surface); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; margin-top: 5px; box-shadow: 0 15px 30px rgba(0,0,0,0.8); padding: 5px; max-height: 300px; overflow-y: auto; }
        .custom-dropdown-menu.show { display: block; animation: dropdownFade 0.2s ease; }
        @keyframes dropdownFade { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        .custom-dropdown-item { display: block; padding: 10px 15px; color: #fff; text-decoration: none; border-radius: 5px; transition: 0.2s; cursor: pointer; }
        .custom-dropdown-item:hover, .custom-dropdown-item.active { background: rgba(255,255,255,0.1); color: var(--accent-gold, #f5a623); }
        .custom-dropdown-btn { background: rgba(255,255,255,0.05); border: 1px solid var(--border); color: #fff; padding: 10px 15px; border-radius: var(--r-sm); width: 100%; text-align: left; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: 0.2s; }
        .custom-dropdown-btn:hover { border-color: var(--color-primary); background: rgba(255,255,255,0.1); }
        .content-row .swiper-button-next, .content-row .swiper-button-prev { opacity: 0; transition: opacity 0.3s ease; }
        .content-row:hover .swiper-button-next, .content-row:hover .swiper-button-prev { opacity: 1; }
      `;
      document.head.appendChild(style);
    }
    // Top Navbar
    if (!document.getElementById('main-nav')) {
      const nav = document.createElement('nav');
      nav.className = 'sf-navbar transparent';
      nav.id = 'main-nav';
      nav.innerHTML = `
        <div class="nav-hamburger" id="nav-toggle">
            <span></span><span></span><span></span>
        </div>
        <a href="../home/home.html" class="nav-logo">StreamFlix</a>
        <div class="nav-actions ms-auto" style="flex: 1; justify-content: flex-end; gap: 20px; padding-left: 20px; display:flex; align-items:center;">
            <div class="nav-search-bar d-none d-md-flex" onclick="window.location.href='../search/search.html'" style="width: 300px; max-width: 100%; align-items:center; background:rgba(255,255,255,0.1); padding:8px 15px; border-radius:20px; cursor:pointer; margin-right: 15px;">
                <i class="fas fa-search text-muted"></i>
                <input type="text" placeholder="Movies, Shows, Anime..." style="flex: 1; background: transparent; border: none; color: white; outline: none; margin-left: 8px; cursor:pointer;" readonly>
            </div>
            <!-- Mobile Search Icon -->
            <a href="../search/search.html" class="text-white text-decoration-none mx-2 d-md-none" title="Search">
                <i class="fas fa-search" style="font-size:1.2rem;"></i>
            </a>
            <a href="#" class="text-white text-decoration-none mx-2 d-none d-md-block" title="Language">
                <i class="fas fa-language" style="font-size:1.2rem;"></i>
            </a>
            <a href="../watchlist/watchlist.html" class="text-white text-decoration-none mx-2 d-none d-md-block" title="Watchlist">
                <i class="fas fa-bookmark" style="font-size:1.2rem;"></i>
            </a>
            <a href="#" class="text-white text-decoration-none mx-2 position-relative" title="Notifications">
                <i class="fas fa-bell" style="font-size:1.2rem;"></i>
                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size:0.6rem;">3</span>
            </a>
            ${user ? `
            <div class="dropdown ms-3" style="position: relative;">
                <a href="#" class="text-white text-decoration-none d-flex align-items-center gap-2" id="profileDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                    <img id="nav-user-avatar" src="https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random" style="width:36px;height:36px;border-radius:50%;border:2px solid var(--accent-gold, #f5a623);">
                    <i class="fas fa-caret-down d-none d-lg-block" style="font-size: 0.8rem;"></i>
                </a>
                <ul class="dropdown-menu dropdown-menu-end custom-dropdown-menu" aria-labelledby="profileDropdown" style="position: absolute; top: 100%; right: 0; left: auto; background: rgba(15,15,20,0.95); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 10px; min-width: 200px; margin-top: 15px;">
                    <li><div class="px-3 py-2 text-white border-bottom border-secondary mb-2" style="word-break: break-all;">
                        <strong>${user.name}</strong><br>
                        <small class="text-muted">${user.email}</small>
                    </div></li>
                    <li><a class="dropdown-item custom-dropdown-item" href="../profile/profile.html"><i class="fas fa-user-circle me-2"></i> My Profile</a></li>
                    <li><a class="dropdown-item custom-dropdown-item" href="../watchlist/watchlist.html"><i class="fas fa-heart me-2"></i> Watchlist</a></li>
                    <li><hr class="dropdown-divider border-secondary"></li>
                    <li><a class="dropdown-item custom-dropdown-item text-danger" href="#" onclick="localStorage.removeItem('sf_user'); window.location.reload();"><i class="fas fa-sign-out-alt me-2"></i> Log Out</a></li>
                </ul>
            </div>
            ` : `
            <a href="../auth/login.html" class="ms-3 text-decoration-none" style="background: linear-gradient(90deg, #ff0055, #ff5e00); color: #fff; padding: 8px 20px; border-radius: 20px; font-weight: 600; font-size: 0.9rem; transition: 0.3s; box-shadow: 0 4px 15px rgba(255,0,85,0.3);" onmouseover="this.style.transform='translateY(-2px)';" onmouseout="this.style.transform='translateY(0)';">Sign In</a>
            `}
        </div>
      `;
      document.body.prepend(nav);
      
      window.addEventListener('scroll', () => {
          if(window.scrollY > 20) {
              nav.classList.remove('transparent');
              nav.classList.add('scrolled');
          } else {
              nav.classList.add('transparent');
              nav.classList.remove('scrolled');
          }
      });
      
      // Profile Dropdown Toggle Logic
      const profileBtn = document.getElementById('profileDropdown');
      const profileMenu = nav.querySelector('.dropdown-menu');
      if (profileBtn && profileMenu) {
          profileBtn.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              profileMenu.classList.toggle('show');
              // Close other custom dropdowns
              document.querySelectorAll('.custom-dropdown-menu').forEach(m => {
                  if (m !== profileMenu) m.classList.remove('show');
              });
          });
      }
    }

    // Left Sidebar
    if (!document.getElementById('main-sidebar')) {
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
                <li><a href="../home/home.html"><i class="fas fa-home"></i> <span class="sidebar-text">Home</span></a></li>
                <li><a href="../search/search.html"><i class="fas fa-search"></i> <span class="sidebar-text">Search</span></a></li>
            </ul>
            
            <div class="sidebar-title">Content</div>
            <ul class="sidebar-menu">
                <li><a href="../movies/movies.html"><i class="fas fa-film"></i> <span class="sidebar-text">Movies</span></a></li>
                <li><a href="../series/series.html"><i class="fas fa-tv"></i> <span class="sidebar-text">TV Shows</span></a></li>
                <li><a href="../series/series.html"><i class="fas fa-laptop"></i> <span class="sidebar-text">Web Series</span></a></li>
                <li><a href="../anime/anime.html"><i class="fas fa-user-ninja"></i> <span class="sidebar-text">Anime</span></a></li>
                <li><a href="../kids/kids.html"><i class="fas fa-child"></i> <span class="sidebar-text">Kids</span></a></li>
            </ul>
            
            <div class="sidebar-title">Discover</div>
            <ul class="sidebar-menu">
                <li><a href="../home/trending.html"><i class="fas fa-fire"></i> <span class="sidebar-text">Trending</span></a></li>
            </ul>

            <div class="sidebar-title">Library</div>
            <ul class="sidebar-menu">
                <li><a href="../watchlist/watchlist.html"><i class="fas fa-heart"></i> <span class="sidebar-text">Watchlist</span></a></li>
                <li><a href="../downloads/downloads.html"><i class="fas fa-download"></i> <span class="sidebar-text">Downloads</span></a></li>
                <li><a href="../watchlist/history.html"><i class="fas fa-history"></i> <span class="sidebar-text">History</span></a></li>
            </ul>
        </div>
      `;
      document.body.prepend(sidebar);
      
      setTimeout(() => {
          const toggleBtn = document.getElementById('sidebar-hamburger');
          const navToggle = document.getElementById('nav-toggle');
          const sidebar = document.getElementById('main-sidebar');

          if(toggleBtn) {
              toggleBtn.addEventListener('click', () => {
                  sidebar.classList.toggle('expanded');
              });
          }
          
          if (navToggle) {
              navToggle.addEventListener('click', () => {
                  sidebar.classList.toggle('expanded');
              });
          }

          // Close sidebar when clicking outside on mobile
          document.addEventListener('click', (e) => {
              if (window.innerWidth <= 1024 && sidebar.classList.contains('expanded')) {
                  if (!sidebar.contains(e.target) && (!navToggle || !navToggle.contains(e.target))) {
                      sidebar.classList.remove('expanded');
                  }
              }
          });
      }, 100);
    }
  },

  getSkeletonCard() {
    return `
      <div class="skeleton-card swiper-slide" style="width: 220px; height: 330px; background: rgba(255,255,255,0.05); border-radius: 12px; margin-right: 15px; animation: pulse 1.5s infinite;"></div>
    `;
  },

  getRowSkeletonHTML() {
    return Array(6).fill(this.getSkeletonCard()).join('');
  },

  renderRow(containerId, title, items, type = 'movie') {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!items || items.length === 0) {
      container.style.display = 'none';
      return;
    }

    const cardsHTML = items.map(item => this.getCardHTML(item, type)).join('');

    container.innerHTML = `
      <div class="content-row">
        <h2 class="row-title"><i class="fas fa-film" style="margin-right: 10px; color: var(--color-primary, #f5a623);"></i> ${title}</h2>
        <div class="swiper row-swiper">
          <div class="swiper-wrapper">
            ${cardsHTML}
          </div>
          <div class="swiper-button-next"></div>
          <div class="swiper-button-prev"></div>
        </div>
      </div>
    `;
    container.style.display = 'block';
  }
};
