/**
 * CHITRAMEE — Home Page Init (home-init.js)
 * Hero slider · Swipers · Genre grid · Navbar behaviors
 */
import { movieService } from './services/movieService.js';

/* ── Helpers ─────────────────────────────────────────────── */
const qs  = (s, c=document) => c.querySelector(s);
const qsa = (s, c=document) => [...c.querySelectorAll(s)];
const imgBase = 'https://image.tmdb.org/t/p/';

function imgURL(path, localUrl, size='w500') {
  if (localUrl) return localUrl;          // local absolute URL
  if (!path) return 'assets/images/no-poster.jpg';
  if (path.startsWith('http')) return path; // already absolute
  return `${imgBase}${size}${path}`;
}

/* ── CARD BUILDER ────────────────────────────────────────── */
function buildCard(movie) {
  const id      = movie.id || movie.tmdbId;
  const title   = movie.title || movie.name || 'Unknown';
  const poster  = imgURL(movie.poster_path, movie.posterUrl);
  const rating  = parseFloat(movie.vote_average || movie.audienceScore || 0).toFixed(1);
  const year    = (movie.release_date || movie.releaseDate || '').slice(0,4);
  const type    = movie.media_type === 'tv' ? 'tv' : 'movie';
  const href    = `pages/detail.html?id=${id}&type=${type}`;

  const slide = document.createElement('div');
  slide.className = 'swiper-slide';
  slide.style.width = '160px';

  slide.innerHTML = `
    <div class="movie-card" data-id="${id}" data-type="${type}" tabindex="0" role="button"
         aria-label="${title}" onclick="location.href='${href}'">
      <div class="card-poster">
        <img src="${poster}" alt="${title}" loading="lazy"
             onerror="this.src='assets/images/no-poster.jpg'">
        <div class="card-gradient"></div>
        <div class="card-rating"><i class="ri-star-fill"></i>${rating}</div>
        <button class="card-watchlist-btn" data-id="${id}" data-type="${type}"
                aria-label="Add to watchlist" onclick="event.stopPropagation(); toggleWL(this, '${id}','${type}')">
          <i class="ri-add-line"></i>
        </button>
      </div>
      <div class="card-actions">
        <a href="${href}" class="card-play-btn"><i class="ri-play-fill"></i> Play</a>
        <a href="${href}" class="card-info-btn"><i class="ri-information-line"></i></a>
      </div>
      <div class="card-meta">
        <div class="card-title">${title}</div>
        <div class="card-sub">
          <span>${year}</span>
          ${type === 'tv' ? '<span class="dot"></span><span>TV</span>' : ''}
        </div>
      </div>
    </div>`;
  return slide;
}

/* ── SKELETON ────────────────────────────────────────────── */
function buildSkeleton() {
  const s = document.createElement('div');
  s.className = 'swiper-slide';
  s.style.width = '160px';
  s.innerHTML = `
    <div style="border-radius:12px;overflow:hidden">
      <div class="pm-skeleton pm-skel-card"></div>
      <div style="padding:10px 12px">
        <div class="pm-skeleton pm-skel-line wide"></div>
        <div class="pm-skeleton pm-skel-line short"></div>
      </div>
    </div>`;
  return s;
}

function fillSkeletons(containerId, count=10) {
  const c = qs(`#${containerId}`);
  if (!c) return;
  c.innerHTML = '';
  for (let i=0; i<count; i++) c.append(buildSkeleton());
}

/* ── SWIPER INIT ─────────────────────────────────────────── */
const swiperConfig = {
  slidesPerView: 'auto',
  spaceBetween: 14,
  freeMode: { enabled: true, momentumBounce: false },
  mousewheel: { forceToAxis: true },
  navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
  lazy: { loadPrevNext: true },
};

function initSwiper(el) {
  if (!el) return null;
  return new Swiper(el, {
    ...swiperConfig,
    navigation: {
      nextEl: el.querySelector('.swiper-button-next'),
      prevEl: el.querySelector('.swiper-button-prev'),
    }
  });
}

function populateSwiper(containerId, movies) {
  const c = qs(`#${containerId}`);
  if (!c) return;
  c.innerHTML = '';
  movies.forEach(m => c.append(buildCard(m)));
}

/* ── HERO SYSTEM ─────────────────────────────────────────── */
const HERO_INTERVAL = 7000;
let heroMovies = [], heroCur = 0, heroTimer = null, heroProgress = null;

function buildHeroSlide(movie, idx) {
  const wrap  = qs('#heroSlidesWrap');
  const id    = movie.id || movie.tmdbId;
  const title = movie.title || movie.name || '';
  const bg    = imgURL(movie.backdrop_path, movie.backdropUrl, 'original');
  const plot  = movie.overview || movie.plot || '';
  const year  = (movie.release_date || movie.releaseDate || '').slice(0,4);
  const rating= parseFloat(movie.vote_average || movie.audienceScore || 0).toFixed(1);
  const type  = movie.media_type === 'tv' ? 'tv' : 'movie';
  const href  = `pages/detail.html?id=${id}&type=${type}`;

  if (idx === 0) {
    const img = qs('#heroBg0');
    if (img) img.src = bg;
    const t = qs('#heroTitle0'); if(t) t.textContent = title;
    const p = qs('#heroPlot0');  if(p) p.textContent = plot;
    const m = qs('#heroMeta0');
    if(m) m.innerHTML = `
      <span class="hero-rating"><i class="ri-star-fill"></i>${rating}</span>
      <span class="sep"></span><span>${year}</span>
      <span class="sep"></span><span>${type === 'tv' ? 'TV Show' : 'Movie'}</span>`;
    const pb = qs('#heroPlayBtn0'); if(pb) pb.href = href;
    const ib = qs('#heroInfoBtn0'); if(ib) ib.href = href;
    return;
  }

  const slide = document.createElement('div');
  slide.className = 'hero-slide';
  slide.id = `heroSlide${idx}`;
  slide.innerHTML = `
    <div class="hero-bg">
      <img src="${bg}" alt="" class="hero-bg-img" loading="lazy">
      <div class="hero-overlay"></div>
    </div>
    <div class="hero-content">
      <div class="hero-badge"><span class="badge-dot-pulse"></span> Featured</div>
      <h1 class="hero-title">${title}</h1>
      <div class="hero-meta">
        <span class="hero-rating"><i class="ri-star-fill"></i>${rating}</span>
        <span class="sep"></span><span>${year}</span>
        <span class="sep"></span><span>${type==='tv'?'TV Show':'Movie'}</span>
      </div>
      <p class="hero-plot">${plot}</p>
      <div class="hero-actions">
        <a href="${href}" class="pm-btn-play"><i class="ri-play-fill"></i> Watch Now</a>
        <a href="${href}" class="pm-btn-glass"><i class="ri-information-line"></i> More Info</a>
        <button class="hero-watchlist-btn"><i class="ri-add-line"></i></button>
      </div>
    </div>`;
  wrap.append(slide);
}

function heroGoTo(idx) {
  const slides = qsa('.hero-slide');
  const dots   = qsa('.hero-dot');
  slides[heroCur]?.classList.remove('active');
  dots[heroCur]?.classList.remove('active');
  heroCur = (idx + slides.length) % slides.length;
  slides[heroCur]?.classList.add('active');
  dots[heroCur]?.classList.add('active');

  // Reset progress
  if (heroProgress) {
    heroProgress.style.transition = 'none';
    heroProgress.style.width = '0%';
    requestAnimationFrame(() => {
      heroProgress.style.transition = `width ${HERO_INTERVAL}ms linear`;
      heroProgress.style.width = '100%';
    });
  }
}

function heroStart() {
  heroTimer = setInterval(() => heroGoTo(heroCur + 1), HERO_INTERVAL);
}
function heroStop() { clearInterval(heroTimer); }

function buildHeroDots(count) {
  const wrap = qs('#heroDots');
  if (!wrap) return;
  wrap.innerHTML = '';
  for (let i=0; i<count; i++) {
    const d = document.createElement('button');
    d.className = 'hero-dot' + (i===0 ? ' active' : '');
    d.setAttribute('role','tab');
    d.setAttribute('aria-label', `Slide ${i+1}`);
    d.onclick = () => { heroStop(); heroGoTo(i); heroStart(); };
    wrap.append(d);
  }
}

function initHeroControls() {
  heroProgress = qs('#heroProgress');
  const section = qs('#heroSection');
  qs('#heroPrev')?.addEventListener('click', () => { heroStop(); heroGoTo(heroCur-1); heroStart(); });
  qs('#heroNext')?.addEventListener('click', () => { heroStop(); heroGoTo(heroCur+1); heroStart(); });
  if (section) {
    section.addEventListener('mouseenter', heroStop);
    section.addEventListener('mouseleave', heroStart);
  }
}

/* ── GENRE GRID ──────────────────────────────────────────── */
const GENRES = [
  { id:28,   name:'Action',    icon:'ri-sword-line',         color:'#EF4444', bg:'rgba(239,68,68,.15)' },
  { id:35,   name:'Comedy',    icon:'ri-emotion-laugh-line',  color:'#F59E0B', bg:'rgba(245,158,11,.15)' },
  { id:18,   name:'Drama',     icon:'ri-heart-line',         color:'#8B5CF6', bg:'rgba(139,92,246,.15)' },
  { id:27,   name:'Horror',    icon:'ri-ghost-line',         color:'#6B7280', bg:'rgba(107,114,128,.15)' },
  { id:878,  name:'Sci-Fi',    icon:'ri-rocket-line',        color:'#06B6D4', bg:'rgba(6,182,212,.15)' },
  { id:10749,name:'Romance',   icon:'ri-hearts-line',        color:'#EC4899', bg:'rgba(236,72,153,.15)' },
  { id:53,   name:'Thriller',  icon:'ri-knife-line',         color:'#F97316', bg:'rgba(249,115,22,.15)' },
  { id:16,   name:'Animation', icon:'ri-magic-line',         color:'#22C55E', bg:'rgba(34,197,94,.15)' },
  { id:12,   name:'Adventure', icon:'ri-map-2-line',         color:'#3B82F6', bg:'rgba(59,130,246,.15)' },
  { id:80,   name:'Crime',     icon:'ri-spy-line',           color:'#A78BFA', bg:'rgba(167,139,250,.15)' },
  { id:99,   name:'Documentary',icon:'ri-camera-lens-line',  color:'#34D399', bg:'rgba(52,211,153,.15)' },
  { id:14,   name:'Fantasy',   icon:'ri-sword-fill',         color:'#FBBF24', bg:'rgba(251,191,36,.15)' },
];

function buildGenreGrid() {
  const grid = qs('#genreGrid');
  if (!grid) return;
  grid.innerHTML = GENRES.map(g => `
    <a href="pages/genre-detail.html?id=${g.id}&name=${encodeURIComponent(g.name)}"
       class="genre-card" aria-label="${g.name} movies">
      <div class="genre-card-icon" style="background:${g.bg}; color:${g.color}">
        <i class="${g.icon}"></i>
      </div>
      <span class="genre-card-name">${g.name}</span>
    </a>`).join('');
}

/* ── WATCHLIST TOGGLE ────────────────────────────────────── */
window.toggleWL = function(btn, id, type) {
  const wl  = JSON.parse(localStorage.getItem('movieverse_watchlist') || '[]');
  const idx = wl.findIndex(x => x.mediaId === id);
  if (idx > -1) {
    wl.splice(idx, 1);
    btn.innerHTML = '<i class="ri-add-line"></i>';
    btn.classList.remove('in-list');
    window.pmToast?.('Removed from Watchlist', 'info');
  } else {
    wl.push({ mediaId: id, mediaType: type, addedAt: new Date().toISOString() });
    btn.innerHTML = '<i class="ri-check-line"></i>';
    btn.classList.add('in-list');
    window.pmToast?.('Added to Watchlist!', 'success');
  }
  localStorage.setItem('movieverse_watchlist', JSON.stringify(wl));
};

/* ── NAVBAR BEHAVIORS ────────────────────────────────────── */
function initNavbar() {
  const navbar   = qs('#navbar');
  const menuBtn  = qs('#mobileMenuBtn');
  const mobileNav= qs('#mobileNav');
  const themeBtn = qs('#themeToggle');

  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  menuBtn?.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    menuBtn.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
  });

  themeBtn?.addEventListener('click', () => {
    const html = document.documentElement;
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    localStorage.setItem('mv_theme', next);
    themeBtn.querySelector('i').className = next === 'dark' ? 'ri-moon-line' : 'ri-sun-line';
  });

  // Restore theme
  const saved = localStorage.getItem('mv_theme') || 'dark';
  document.documentElement.dataset.theme = saved;
  if (themeBtn) themeBtn.querySelector('i').className = saved === 'dark' ? 'ri-moon-line' : 'ri-sun-line';

  // User info
  const user = JSON.parse(localStorage.getItem('movieverse_current_user') || 'null');
  if (user) {
    const nameEl = qs('#navUserName');
    const imgEl  = qs('#navUserAvatar');
    if (nameEl) nameEl.textContent = user.name?.split(' ')[0] || 'User';
    if (imgEl && user.avatar) imgEl.src = user.avatar;
  }

  // Search
  const search    = qs('#globalSearch');
  const dropdown  = qs('#searchDropdown');
  if (search && dropdown) {
    search.addEventListener('input', () => {
      dropdown.classList.toggle('open', search.value.length > 1);
    });
    document.addEventListener('click', e => {
      if (!search.contains(e.target)) dropdown.classList.remove('open');
    });
    search.addEventListener('keypress', e => {
      if (e.key === 'Enter' && search.value.trim()) {
        location.href = `pages/search.html?q=${encodeURIComponent(search.value.trim())}`;
      }
    });
  }
}

/* ── AOS ─────────────────────────────────────────────────── */
function initAOS() {
  if (window.AOS) AOS.init({ once: true, duration: 600, offset: 60, easing: 'ease-out-cubic' });
}

/* ── MAIN ────────────────────────────────────────────────── */
async function main() {
  initNavbar();
  initHeroControls();
  buildGenreGrid();
  initAOS();

  // Pre-fill skeletons
  ['trendingContainer','topRatedContainer','bollywoodContainer',
   'nowPlayingContainer','upcomingContainer'].forEach(id => fillSkeletons(id));

  try {
    const [trending, topRated, bollywood, nowPlaying, upcoming] = await Promise.allSettled([
      movieService.getTrending('day'),
      movieService.getTopRated(),
      movieService.getIndianMovies('hi'),
      movieService.getNowPlaying ? movieService.getNowPlaying() : Promise.reject(),
      movieService.getUpcoming(),
    ]);

    // Hero
    const tData = trending.status === 'fulfilled' && trending.value?.data?.results;
    if (tData?.length) {
      heroMovies = tData.slice(0, 5);
      heroMovies.forEach((m, i) => buildHeroSlide(m, i));
      buildHeroDots(heroMovies.length);
      heroGoTo(0);
      heroStart();
      populateSwiper('trendingContainer', tData.slice(0, 20));
    } else {
      qs('#trendingContainer').innerHTML = '<div style="color:rgba(255,255,255,.4);padding:20px">Could not load trending — check API key in Settings.</div>';
    }

    const fill = (res, cid) => {
      const d = res.status === 'fulfilled' && res.value?.data?.results;
      if (d?.length) populateSwiper(cid, d);
      else qs(`#${cid}`).innerHTML = '';
    };

    fill(topRated,   'topRatedContainer');
    fill(bollywood,  'bollywoodContainer');
    fill(nowPlaying, 'nowPlayingContainer');
    fill(upcoming,   'upcomingContainer');

    // Init Swipers
    ['trendingSwiper','topRatedSwiper','bollywoodSwiper','nowPlayingSwiper','upcomingSwiper']
      .forEach(id => initSwiper(qs(`#${id}`)));

  } catch(err) {
    console.error('[CHITRAMEE] Home init error:', err);
  }
}

document.addEventListener('DOMContentLoaded', main);
