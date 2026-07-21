import { movieService } from './services/movieService.js';
import { UI } from './ui.js';

class App {
  constructor() {
    this.init();
  }

  async init() {
    this.setupNavbar();
    await this.loadHomePageData();
  }

  setupNavbar() {
    const navbar = document.querySelector('.glass-nav');
    if (navbar) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
          navbar.classList.add('bg-bg-dark/95', 'shadow-lg');
          navbar.classList.remove('bg-bg-dark/85');
        } else {
          navbar.classList.add('bg-bg-dark/85');
          navbar.classList.remove('bg-bg-dark/95', 'shadow-lg');
        }
      });
    }

    // Search bar enter key
    const searchInput = document.getElementById('nav-search');
    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          window.location.href = `pages/search.html?q=${encodeURIComponent(searchInput.value.trim())}`;
        }
      });
    }
  }

  async loadHomePageData() {
    // Show Skeletons first
    UI.renderSkeletons('trending-movies-container', 10);
    UI.renderSkeletons('top-rated-container', 10);
    UI.renderSkeletons('bollywood-container', 10);
    UI.renderSkeletons('upcoming-container', 10);

    try {
      // Fetch data in parallel using the new MovieService
      const [trendingRes, topRatedRes, bollyRes, upcomingRes] = await Promise.all([
        movieService.getTrending('day'),
        movieService.getTopRated(),
        movieService.getIndianMovies('hi'), // Hindi language
        movieService.getUpcoming()
      ]);

      console.log('Trending:', trendingRes);
      console.log('TopRated:', topRatedRes);
      console.log('Bolly:', bollyRes);
      console.log('Upcoming:', upcomingRes);

      // Render Hero (first trending movie)
      if (trendingRes.success && trendingRes.data && trendingRes.data.results && trendingRes.data.results.length > 0) {
        UI.renderHero(trendingRes.data.results[0]);
        // Render Trending Row (excluding hero)
        UI.renderMovieGrid('trending-movies-container', trendingRes.data.results.slice(1, 20));
      } else {
        document.getElementById('trending-movies-container').innerHTML = `<div class="p-4 text-gray-400">Failed to load trending.</div>`;
      }

      // Render other rows
      if(topRatedRes.success) UI.renderMovieGrid('top-rated-container', topRatedRes.data.results);
      if(bollyRes.success) UI.renderMovieGrid('bollywood-container', bollyRes.data.results);
      if(upcomingRes.success) UI.renderMovieGrid('upcoming-container', upcomingRes.data.results);

      this.initSwipers();

    } catch (error) {
      console.error('Error loading home page data:', error);
    }
  }

  initSwipers() {
    // Trending Swiper (slightly larger)
    if (document.querySelector('.trending-swiper')) {
      new Swiper('.trending-swiper', {
        slidesPerView: 'auto',
        spaceBetween: 16,
        freeMode: true,
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        },
        breakpoints: {
          320: { slidesPerView: 'auto', spaceBetween: 12 },
          640: { slidesPerView: 'auto', spaceBetween: 16 },
          1024: { slidesPerView: 5, spaceBetween: 20 },
          1280: { slidesPerView: 6, spaceBetween: 24 }
        }
      });
    }

    // Standard Swipers for other rows
    const standardSwipers = document.querySelectorAll('.standard-swiper');
    standardSwipers.forEach(el => {
      new Swiper(el, {
        slidesPerView: 'auto',
        spaceBetween: 16,
        freeMode: true,
        breakpoints: {
          320: { slidesPerView: 'auto', spaceBetween: 12 },
          640: { slidesPerView: 'auto', spaceBetween: 16 },
          1024: { slidesPerView: 5, spaceBetween: 20 },
          1280: { slidesPerView: 6, spaceBetween: 24 }
        }
      });
    });
  }
}

// Boot App
document.addEventListener('DOMContentLoaded', () => {
  new App();
});
