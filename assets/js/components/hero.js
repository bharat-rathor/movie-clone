/**
 * StreamFlix Hero Slider — Premium GSAP-powered cinematic transitions
 */

const HeroSlider = (function () {
    'use strict';

    let slides = [], currentIndex = 0, autoTimer = null;
    const DELAY = 7000;
    let _allMovies = [];

    // ── Build HTML for one hero slide's content ──────
    function _contentHTML(item) {
        const type     = item.type || 'movie';
        const genres   = (item.genres || []).slice(0, 3);
        const year     = item.year  || '';
        const duration = item.duration  ? `${item.duration} min`
                       : item.seasons   ? `${item.seasons} Seasons`
                       : '';
        const cert     = item.certification || '';
        const detailUrl= type === 'series'  ? `../series/series-details.html?id=${item.id}`
                       : type === 'anime'   ? `../anime/anime-details.html?id=${item.id}`
                       : `../movies/movie-details.html?id=${item.id}`;
        const playerUrl= type === 'series'  ? `../series/episode-player.html?id=${item.id}`
                       : type === 'anime'   ? `../anime/anime-player.html?id=${item.id}`
                       : `../movies/movie-player.html?id=${item.id}`;

        return `
        <div class="hero-label ${type}">
            <i class="fas ${type === 'movie' ? 'fa-film' : type === 'series' ? 'fa-tv' : 'fa-stars'}"></i>
            ${type === 'series' ? 'Web Series' : type === 'anime' ? 'Anime' : 'Movie'}
            ${item.is_new ? ' &bull; <span style="color:var(--accent-red);font-weight:800;">STREAMING NOW</span>' : ''}
        </div>
        <h1 class="hero-title">${item.title}</h1>
        ${item.tagline ? `<p class="hero-tagline">"${item.tagline}"</p>` : ''}
        <div class="hero-meta">
            <span class="imdb-badge"><i class="fas fa-star" style="font-size:9px;"></i>&nbsp;${item.imdb_rating}</span>
            ${year ? `<span class="hero-meta-item"><i class="bi bi-calendar3"></i>${year}</span>` : ''}
            ${duration ? `<span class="hero-meta-item"><i class="bi bi-clock"></i>${duration}</span>` : ''}
            ${cert ? `<span class="hero-meta-item"><span style="border:1px solid rgba(255,255,255,0.4);padding:1px 6px;border-radius:3px;font-size:10px;">${cert}</span></span>` : ''}
        </div>
        <div class="hero-genres">
            ${genres.map(g => `<span class="hero-genre-tag">${g}</span>`).join('')}
        </div>
        <p class="hero-description">${item.description || ''}</p>
        <div class="hero-actions">
            <button class="btn-hero-play" onclick="window.location.href='${playerUrl}'">
                <i class="fas fa-play"></i> Play Now
            </button>
            <button class="btn-hero-info" onclick="window.location.href='${detailUrl}'">
                <i class="fas fa-info-circle"></i> More Info
            </button>
            <button class="btn-icon hero-wl-btn" title="Add to My List"
                onclick="HeroSlider.toggleWatchlist(event,'${item.id}','${type}')"
                aria-label="Add to Watchlist">
                <i class="bi bi-bookmark-plus" id="hw-${item.id}"></i>
            </button>
            <button class="btn-icon" title="Like" aria-label="Like">
                <i class="bi bi-heart"></i>
            </button>
            <button class="btn-icon" title="Share" aria-label="Share">
                <i class="bi bi-share-fill"></i>
            </button>
        </div>`;
    }

    // ── Build background slide elements ───────────────
    function _buildSlides() {
        const container = document.getElementById('hero-slides');
        if (!container) return;
        container.innerHTML = '';
        slides.forEach((item, i) => {
            const div = document.createElement('div');
            div.className = 'hero-slide' + (i === 0 ? ' is-active' : '');
            div.setAttribute('data-index', i);
            const src = item.backdrop || item.poster || `https://picsum.photos/seed/${item.id}/1920/1080`;
            div.innerHTML = `<img class="hero-slide-img" src="${src}" alt="${item.title}" loading="${i === 0 ? 'eager' : 'lazy'}" onerror="this.src='https://picsum.photos/seed/${item.id || i}/1920/1080'">`;
            container.appendChild(div);
        });
    }

    // ── Build dots ────────────────────────────────────
    function _buildDots() {
        const dotsEl = document.getElementById('hero-dots');
        if (!dotsEl) return;
        dotsEl.innerHTML = slides.map((_, i) =>
            `<div class="hero-dot${i === 0 ? ' is-active' : ''}" data-i="${i}" role="button" aria-label="Slide ${i+1}"></div>`
        ).join('');
        dotsEl.querySelectorAll('.hero-dot').forEach(d => {
            d.addEventListener('click', () => goTo(parseInt(d.dataset.i)));
        });
    }

    // ── Go to slide ───────────────────────────────────
    function goTo(index, animate = true) {
        const slideEls = document.querySelectorAll('.hero-slide');
        const dots     = document.querySelectorAll('.hero-dot');
        const contentEl = document.getElementById('hero-content');

        slideEls[currentIndex]?.classList.remove('is-active');
        dots[currentIndex]?.classList.remove('is-active');

        currentIndex = ((index % slides.length) + slides.length) % slides.length;

        slideEls[currentIndex]?.classList.add('is-active');
        dots[currentIndex]?.classList.add('is-active');

        if (!contentEl) return;

        if (window.gsap && animate) {
            gsap.to(contentEl, {
                opacity: 0, y: 20, duration: 0.3,
                onComplete: () => {
                    contentEl.innerHTML = _contentHTML(slides[currentIndex]);
                    gsap.fromTo(contentEl,
                        { opacity: 0, y: 28 },
                        { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' }
                    );
                }
            });
        } else {
            contentEl.innerHTML = _contentHTML(slides[currentIndex]);
        }
    }

    function next() { goTo(currentIndex + 1); resetTimer(); }
    function prev() { goTo(currentIndex - 1); resetTimer(); }

    function resetTimer() {
        clearInterval(autoTimer);
        autoTimer = setInterval(next, DELAY);
    }

    // ── Touch swipe ───────────────────────────────────
    function _bindTouch() {
        const hero = document.getElementById('hero-section');
        if (!hero) return;
        let startX = 0;
        hero.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
        hero.addEventListener('touchend', e => {
            const dx = startX - e.changedTouches[0].clientX;
            if (Math.abs(dx) > 60) dx > 0 ? next() : prev();
        }, { passive: true });
    }

    // ── Public init ───────────────────────────────────
    function init(items) {
        if (!items || items.length === 0) return;
        slides = items;

        _buildSlides();
        _buildDots();

        const contentEl = document.getElementById('hero-content');
        if (contentEl) {
            contentEl.innerHTML = _contentHTML(slides[0]);
            if (window.gsap) gsap.from(contentEl, { opacity: 0, y: 32, duration: 0.9, ease: 'power2.out', delay: 0.3 });
        }

        document.getElementById('hero-prev')?.addEventListener('click', prev);
        document.getElementById('hero-next')?.addEventListener('click', next);

        _bindTouch();
        autoTimer = setInterval(next, DELAY);
    }

    function toggleWatchlist(e, id, type) {
        e.stopPropagation();
        if (!window.Store) return;
        const item = slides.find(s => s.id === id);
        if (!item) return;
        const added = Store.addToWatchlist({ ...item, type });
        const icon = document.getElementById(`hw-${id}`);
        if (icon) icon.className = added ? 'bi bi-bookmark-check-fill' : 'bi bi-bookmark-plus';
        if (added) icon.style.color = 'var(--accent-gold)';
        _toast(added ? '✓ Added to My List' : 'Removed from list', added ? 'var(--accent-green)' : 'var(--text-muted)');
    }

    function _toast(msg, bg) {
        if (!window.Toastify) return;
        Toastify({ text: msg, duration: 2500, gravity: 'bottom', position: 'right',
            style: { background: bg, borderRadius: '6px', fontSize: '13px', padding: '8px 16px' }
        }).showToast();
    }

    return { init, next, prev, goTo, toggleWatchlist };
})();

window.HeroSlider = HeroSlider;
