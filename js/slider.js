export const slider = {
  initHeroSlider() {
    if (typeof Swiper === 'undefined') return null;
    return new Swiper('.hero-swiper', {
      loop: true,
      effect: 'fade',
      autoplay: {
        delay: 15000,
        disableOnInteraction: false,
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
      }
    });
  },

  initRowSliders() {
    if (typeof Swiper === 'undefined') return;
    const rows = document.querySelectorAll('.row-swiper');
    rows.forEach(row => {
      new Swiper(row, {
        slidesPerView: 2,
        spaceBetween: 10,
        navigation: {
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        },
        breakpoints: {
          480: { slidesPerView: 3, spaceBetween: 15 },
          768: { slidesPerView: 4, spaceBetween: 20 },
          1024: { slidesPerView: 5, spaceBetween: 20 },
          1400: { slidesPerView: 6, spaceBetween: 25 }
        }
      });
    });
  }
};
