/**
 * Navbar Component JS
 * Handles: scroll effects, user dropdown, mobile drawer, search
 */

(function() {
    'use strict';

    const navbar    = document.getElementById('sf-navbar');
    const userBtn   = document.getElementById('user-menu-btn');
    const dropdown  = document.getElementById('user-dropdown');
    const hamburger = document.getElementById('nav-hamburger');
    const drawer    = document.getElementById('mobile-nav-drawer');
    const overlay   = document.getElementById('mobile-nav-overlay');
    const closeBtn  = document.getElementById('mobile-nav-close');
    const logoutBtn = document.getElementById('logout-btn');
    const searchInput = document.getElementById('nav-search-input');

    // ─── Scroll Behavior ──────────────────────────────────
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;

        if (scrollY > 60) {
            navbar?.classList.add('scrolled');
            navbar?.classList.remove('transparent');
        } else {
            navbar?.classList.remove('scrolled');
            navbar?.classList.add('transparent');
        }

        // Hide on scroll down, show on scroll up
        if (scrollY > lastScroll && scrollY > 200) {
            navbar?.style && (navbar.style.transform = 'translateY(-100%)');
        } else {
            navbar?.style && (navbar.style.transform = 'translateY(0)');
        }
        lastScroll = scrollY;
    }, { passive: true });

    // Re-add transition
    if (navbar) {
        navbar.style.transition = 'transform 0.3s ease, background 0.3s ease, box-shadow 0.3s ease';
    }

    // ─── User Dropdown Toggle ─────────────────────────────
    userBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown?.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (dropdown && !e.target.closest('#user-menu-wrapper')) {
            dropdown.classList.remove('open');
        }
    });

    // ─── Populate User Info in Dropdown ───────────────────
    function populateUserDropdown() {
        const user = window.Store?.getUser();
        const nameEl  = document.getElementById('dropdown-user-name');
        const emailEl = document.getElementById('dropdown-user-email');
        const avatarEl = document.getElementById('nav-user-avatar');

        if (user) {
            if (nameEl)  nameEl.textContent  = user.name  || 'User';
            if (emailEl) emailEl.textContent = user.email || '';
            if (avatarEl) avatarEl.src = user.avatar || avatarEl.src;
        }
    }

    // ─── Logout ───────────────────────────────────────────
    logoutBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.Store) window.Store.clearUser();
        window.location.href = '../../index.html';
    });

    // ─── Mobile Drawer ────────────────────────────────────
    function openDrawer() {
        drawer?.classList.add('open');
        overlay?.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        drawer?.classList.remove('open');
        overlay?.classList.remove('open');
        document.body.style.overflow = '';
    }

    hamburger?.addEventListener('click', openDrawer);
    closeBtn?.addEventListener('click', closeDrawer);
    overlay?.addEventListener('click', closeDrawer);

    // ─── Live Search ──────────────────────────────────────
    let searchTimeout;
    searchInput?.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        if (!query) return;

        searchTimeout = setTimeout(() => {
            window.location.href = `../search/search.html?q=${encodeURIComponent(query)}`;
        }, 600);
    });

    searchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value.trim();
            if (query) {
                window.location.href = `../search/search.html?q=${encodeURIComponent(query)}`;
            }
        }
    });

    // ─── Init ─────────────────────────────────────────────
    document.addEventListener('DOMContentLoaded', populateUserDropdown);

})();
