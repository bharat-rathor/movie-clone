document.addEventListener('DOMContentLoaded', () => {
    // Splash screen logic
    const splashScreen = document.getElementById('splash-screen');
    const heroContent = document.querySelector('.hero-content');

    // Simulate loading
    setTimeout(() => {
        // Animate splash out
        gsap.to(splashScreen, {
            opacity: 0,
            duration: 0.8,
            ease: 'power2.inOut',
            onComplete: () => {
                splashScreen.style.display = 'none';
                
                // Animate hero content in
                gsap.to(heroContent, {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: 'back.out(1.7)'
                });
            }
        });
    }, 1500);

    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.backgroundColor = 'rgba(10, 10, 15, 0.9)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.backgroundColor = 'transparent';
            navbar.style.backdropFilter = 'none';
        }
    });
});
