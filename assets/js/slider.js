const Slider = {
    init: () => {
        // Hero Slider (if multiple items)
        const heroSwiper = new Swiper('.hero-slider', {
            loop: true,
            effect: 'fade',
            autoplay: {
                delay: 5000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            }
        });

        // Initialize multiple movie carousels
        const movieCarousels = document.querySelectorAll('.movie-carousel');
        movieCarousels.forEach(carousel => {
            new Swiper(carousel, {
                slidesPerView: 2,
                spaceBetween: 16,
                navigation: {
                    nextEl: carousel.parentElement.querySelector('.swiper-button-next'),
                    prevEl: carousel.parentElement.querySelector('.swiper-button-prev'),
                },
                breakpoints: {
                    480: { slidesPerView: 3, spaceBetween: 16 },
                    768: { slidesPerView: 4, spaceBetween: 20 },
                    1024: { slidesPerView: 5, spaceBetween: 24 },
                    1200: { slidesPerView: 6, spaceBetween: 24 },
                    1600: { slidesPerView: 8, spaceBetween: 24 }
                }
            });
        });
    },

    update: () => {
        // Try to update swipers if needed after dynamic content load
        // A bit of a hack: re-init works well if we destroy first or just observe
    }
};
