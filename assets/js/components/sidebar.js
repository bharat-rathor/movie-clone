/**
 * StreamFlix Sidebar Component JS
 * Handles: expand/collapse, topbar sync, scroll effects, user info
 */

(function () {
    'use strict';

    const sidebar   = document.getElementById('sf-sidebar');
    const content   = document.getElementById('sf-content');
    const topbar    = document.getElementById('sf-topbar');
    const overlay   = document.getElementById('sidebar-overlay');
    const menuBtn   = document.getElementById('sidebar-toggle');
    const isMobile  = () => window.innerWidth < 992;

    let isExpanded = false;

    // ─── Toggle Sidebar ───────────────────────────────
    function openSidebar() {
        isExpanded = true;
        sidebar?.classList.add('is-expanded');
        topbar?.classList.add('sidebar-expanded');
        content?.classList.add('sidebar-expanded');
        menuBtn?.classList.add('is-open');
        menuBtn?.setAttribute('aria-expanded', 'true');
        if (isMobile()) {
            overlay?.classList.add('is-open');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeSidebar() {
        isExpanded = false;
        sidebar?.classList.remove('is-expanded');
        topbar?.classList.remove('sidebar-expanded');
        content?.classList.remove('sidebar-expanded');
        menuBtn?.classList.remove('is-open');
        menuBtn?.setAttribute('aria-expanded', 'false');
        overlay?.classList.remove('is-open');
        document.body.style.overflow = '';
    }

    function toggleSidebar() {
        isExpanded ? closeSidebar() : openSidebar();
    }

    menuBtn?.addEventListener('click', toggleSidebar);
    overlay?.addEventListener('click', closeSidebar);

    // Expand on hover (desktop only)
    sidebar?.addEventListener('mouseenter', () => {
        if (!isMobile() && !isExpanded) openSidebar();
    });
    sidebar?.addEventListener('mouseleave', () => {
        if (!isMobile() && isExpanded && menuBtn && !menuBtn.classList.contains('is-open')) {
            closeSidebar();
        }
    });

    // ─── Scroll Effects ───────────────────────────────
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            topbar?.classList.add('is-scrolled');
        } else {
            topbar?.classList.remove('is-scrolled');
        }
    }, { passive: true });

    // ─── User Dropdown ────────────────────────────────
    const userBtn  = document.getElementById('topbar-user-btn');
    const dropdown = document.getElementById('user-dropdown');

    userBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dropdown?.classList.contains('is-open');
        dropdown?.classList.toggle('is-open', !isOpen);
        userBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#topbar-user-btn')) {
            dropdown?.classList.remove('is-open');
        }
    });

    // ─── Logout ───────────────────────────────────────
    document.getElementById('logout-link')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.Store) Store.clearUser();
        window.location.href = '../../index.html';
    });

    // ─── Populate User Info ───────────────────────────
    function syncUserUI() {
        const user = window.Store?.getUser() || {};
        const name  = user.name  || 'Guest';
        const email = user.email || '';
        const avatar = user.avatar || 'https://picsum.photos/seed/sfprofile/80/80';

        const nameEl  = document.getElementById('topbar-user-name');
        const avatarEl = document.getElementById('topbar-avatar');
        const ddName  = document.getElementById('dd-name');
        const ddEmail = document.getElementById('dd-email');

        if (nameEl)  nameEl.textContent  = name;
        if (avatarEl) avatarEl.src = avatar;
        if (ddName)  ddName.textContent  = name;
        if (ddEmail) ddEmail.textContent = email || 'Sign in to continue';
    }

    // ─── Live Search ──────────────────────────────────
    const searchInput = document.getElementById('topbar-search-input');
    let searchTimer;

    searchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.value.trim()) {
            window.location.href = `../search/search.html?q=${encodeURIComponent(e.target.value.trim())}`;
        }
    });

    searchInput?.addEventListener('input', (e) => {
        clearTimeout(searchTimer);
        const q = e.target.value.trim();
        if (!q) return;
        searchTimer = setTimeout(() => {
            window.location.href = `../search/search.html?q=${encodeURIComponent(q)}`;
        }, 800);
    });

    // ─── Init ─────────────────────────────────────────
    document.addEventListener('DOMContentLoaded', () => {
        syncUserUI();
        // Mark active nav item
        const currentPath = window.location.pathname;
        document.querySelectorAll('.sidebar-item').forEach(item => {
            const href = item.getAttribute('href') || '';
            if (href && currentPath.endsWith(href.replace('../', '').replace('./', ''))) {
                item.classList.add('is-active');
            }
        });
    });

    window.Sidebar = { open: openSidebar, close: closeSidebar, toggle: toggleSidebar };
})();
