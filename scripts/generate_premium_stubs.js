const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, '../pages');

// Dictionary of all pages and their specific placeholder content
const pageConfig = {
    // ─── USER & STATE ──────────────────────────────────────────────────────────
    'profile/profile.html': {
        title: 'Profile Dashboard',
        icon: 'bi-person-bounding-box',
        desc: 'A unified hub to manage your StreamFlix premium subscription, avatars, and viewing preferences.',
        features: [
            { icon: 'fa-users', title: 'Multi-Profile Support', desc: 'Create up to 5 profiles per account.' },
            { icon: 'fa-credit-card', title: 'Billing & Subscriptions', desc: 'Manage your 4K Premium plans.' },
            { icon: 'fa-sliders', title: 'Playback Preferences', desc: 'Auto-play, subtitles, and quality controls.' }
        ],
        progress: 75,
        status: 'Finalizing LocalStorage Sync & Subscription API'
    },
    'profile/watchlist.html': {
        title: 'My Watchlist',
        icon: 'bi-bookmark-heart',
        desc: 'Your curated list of movies and shows to watch later, synced perfectly across all your devices.',
        features: [
            { icon: 'fa-sort', title: 'Smart Sorting', desc: 'Sort by recently added, IMDb rating, or duration.' },
            { icon: 'fa-bell', title: 'Availability Alerts', desc: 'Get notified when saved titles are leaving soon.' },
            { icon: 'fa-share-nodes', title: 'Share Lists', desc: 'Share your watchlist with friends and family.' }
        ],
        progress: 85,
        status: 'Integrating with Engine.js Watchlist Store'
    },
    'profile/history.html': {
        title: 'Watch History',
        icon: 'bi-clock-history',
        desc: 'A complete timeline of your viewing activity. Pick up exactly where you left off on any device.',
        features: [
            { icon: 'fa-bars-progress', title: 'Resume Playback', desc: 'Precision timestamp saving for every video.' },
            { icon: 'fa-trash-can', title: 'Privacy Controls', desc: 'Clear specific items or your entire history.' },
            { icon: 'fa-chart-pie', title: 'Viewing Stats', desc: 'Analyze your most-watched genres and actors.' }
        ],
        progress: 60,
        status: 'Building Video Player Timestamp Synchronization'
    },
    'profile/favorites.html': {
        title: 'Favorites',
        icon: 'bi-heart-fill',
        desc: 'Your all-time favorite cinematic masterpieces and binge-worthy series in one place.',
        features: [
            { icon: 'fa-star', title: 'Top 10 Rankings', desc: 'Create your personal Top 10 lists.' },
            { icon: 'fa-wand-magic-sparkles', title: 'Smart Recommendations', desc: 'Get suggestions based strictly on your favorites.' }
        ],
        progress: 90,
        status: 'UI Polishing and Database Integration'
    },
    'profile/downloads.html': {
        title: 'Offline Downloads',
        icon: 'bi-download',
        desc: 'Watch your favorite content anywhere, anytime. No internet required.',
        features: [
            { icon: 'fa-mobile-screen', title: 'Cross-Device Sync', desc: 'Manage downloads across your phone and tablet.' },
            { icon: 'fa-gear', title: 'Smart Downloads', desc: 'Auto-download next episodes over Wi-Fi.' }
        ],
        progress: 40,
        status: 'Configuring Service Workers and Cache Storage'
    },

    // ─── CATALOGS ──────────────────────────────────────────────────────────────
    'movies/movies.html': {
        title: 'Movies Catalog',
        icon: 'bi-film',
        desc: 'Explore thousands of blockbusters, indie gems, and regional cinema with powerful filtering tools.',
        features: [
            { icon: 'fa-filter', title: 'Advanced Filtering', desc: 'Filter by language, genre, year, and rating.' },
            { icon: 'fa-bolt', title: 'Infinite Scroll', desc: 'Seamlessly browse the entire 1,000+ movie database.' },
            { icon: 'fa-medal', title: 'Curated Collections', desc: 'Discover Editor\'s Choice and Award Winners.' }
        ],
        progress: 80,
        status: 'Wiring up Engine.js Filter and Sort Functions'
    },
    'series/series.html': {
        title: 'Web Series',
        icon: 'bi-tv',
        desc: 'Binge-watch the most gripping Indian and international web series, automatically tracking your progress.',
        features: [
            { icon: 'fa-layer-group', title: 'Season Grouping', desc: 'Easily navigate through complex season structures.' },
            { icon: 'fa-forward-step', title: 'Auto-Play Next', desc: 'Zero friction between cliffhangers.' }
        ],
        progress: 70,
        status: 'Generating Season & Episode Relational UI'
    },
    'anime/anime.html': {
        title: 'Anime Hub',
        icon: 'bi-stars',
        desc: 'The ultimate destination for Otakus. Simulcasts, dubs, subs, and classic Shounen masterpieces.',
        features: [
            { icon: 'fa-language', title: 'Sub/Dub Toggle', desc: 'Switch languages seamlessly during playback.' },
            { icon: 'fa-calendar-days', title: 'Release Schedule', desc: 'Track when new episodes drop in Japan.' }
        ],
        progress: 55,
        status: 'Building the Anime-Specific Filtering UI'
    },
    'sports/sports.html': {
        title: 'Live Sports',
        icon: 'bi-trophy',
        desc: 'Catch every boundary, goal, and match point live. Real-time scores and ultra-low latency streams.',
        features: [
            { icon: 'fa-tower-broadcast', title: 'Real-time Scores', desc: 'Live scorecards overlaid on the video player.' },
            { icon: 'fa-video', title: 'Multi-Cam Angles', desc: 'Switch camera angles during live IPL matches.' },
            { icon: 'fa-clock-rotate-left', title: 'Instant Replays', desc: 'Rewind live streams to catch missed action.' }
        ],
        progress: 65,
        status: 'Integrating Live Match Data Feed'
    },
    'live/live.html': {
        title: 'Live TV Channels',
        icon: 'bi-broadcast',
        desc: 'Your traditional television experience modernized. 300+ channels streaming 24/7.',
        features: [
            { icon: 'fa-list', title: 'Electronic Program Guide', desc: 'Interactive TV schedule (EPG) for the next 7 days.' },
            { icon: 'fa-record-vinyl', title: 'Cloud DVR', desc: 'Record live shows and watch them later.' }
        ],
        progress: 50,
        status: 'Designing EPG (Electronic Program Guide) Grid'
    },
    'kids/kids.html': {
        title: 'Kids Zone',
        icon: 'bi-balloon',
        desc: 'A safe, colorful, and engaging environment for children with strict parental controls.',
        features: [
            { icon: 'fa-lock', title: 'Parental PIN', desc: 'Lock out adult content completely.' },
            { icon: 'fa-shapes', title: 'Simplified UI', desc: 'Large, character-driven navigation for toddlers.' }
        ],
        progress: 85,
        status: 'Applying Kids-Specific Design Tokens'
    },

    // ─── ENTITIES ──────────────────────────────────────────────────────────────
    'actors/actor-profile.html': {
        title: 'Actor Profile',
        icon: 'bi-person-star',
        desc: 'Dive deep into the filmography, biography, and awards of your favorite stars.',
        features: [
            { icon: 'fa-film', title: 'Complete Filmography', desc: 'Every movie and series they have ever starred in.' },
            { icon: 'fa-award', title: 'Awards Cabinet', desc: 'Visual timeline of their National and Filmfare awards.' }
        ],
        progress: 90,
        status: 'Dynamic ID extraction from URL completed.'
    },
    'category/genre.html': {
        title: 'Genre Explorer',
        icon: 'bi-grid',
        desc: 'Discover content curated precisely by mood and category.',
        features: [
            { icon: 'fa-tags', title: 'Micro-Genres', desc: 'Explore niche categories like "Cyberpunk" or "Masala".' },
            { icon: 'fa-shuffle', title: 'Randomizer', desc: 'Can\'t decide? Let us pick a random movie in this genre.' }
        ],
        progress: 95,
        status: 'Pending routing parameter integration.'
    }
};

// Generic fallback config for pages not explicitly listed
const getFallbackConfig = (filePath) => {
    const name = path.basename(filePath, '.html').replace(/-/g, ' ').toUpperCase();
    return {
        title: `${name} Module`,
        icon: 'bi-tools',
        desc: `This enterprise module is currently being architected by the engineering team.`,
        features: [
            { icon: 'fa-code', title: 'Dynamic Integration', desc: 'Wiring up to the JSON Engine.' },
            { icon: 'fa-paint-roller', title: 'UI Polishing', desc: 'Applying glassmorphism guidelines.' }
        ],
        progress: 30,
        status: 'Architecture Planning'
    };
};

function generatePlaceholderHTML(config, level) {
    const basePath = '../'.repeat(level);
    
    let featuresHTML = config.features.map(f => `
        <div class="col-md-4 mb-4" data-aos="fade-up" data-aos-delay="100">
            <div class="feature-card">
                <i class="fas ${f.icon} feature-icon"></i>
                <h4 class="feature-title">${f.title}</h4>
                <p class="feature-desc">${f.desc}</p>
            </div>
        </div>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>StreamFlix - ${config.title}</title>
    
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">
    
    <link rel="stylesheet" href="${basePath}assets/css/core/variables.css">
    <link rel="stylesheet" href="${basePath}assets/css/core/global.css">
    <style>
        body {
            background-color: var(--bg-main);
            color: var(--text-main);
            overflow-x: hidden;
        }
        
        /* ─── Premium Placeholder Layout ─── */
        .dev-container {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 4rem 2rem;
            position: relative;
        }

        /* Ambient Glow Background */
        .dev-container::before {
            content: '';
            position: absolute;
            top: -20%; left: -10%;
            width: 50vw; height: 50vw;
            background: radial-gradient(circle, rgba(245,166,35,0.08) 0%, transparent 70%);
            border-radius: 50%;
            z-index: 0;
            pointer-events: none;
        }
        
        .content-wrapper {
            position: relative;
            z-index: 1;
            max-width: 1000px;
            width: 100%;
        }

        /* Header Section */
        .dev-header {
            text-align: center;
            margin-bottom: 4rem;
        }
        .dev-icon-wrapper {
            width: 100px; height: 100px;
            background: var(--glass-bg);
            border: 1px solid rgba(245, 166, 35, 0.3);
            border-radius: 24px;
            display: flex; align-items: center; justify-content: center;
            margin: 0 auto 2rem auto;
            font-size: 3rem;
            color: var(--accent-gold);
            box-shadow: 0 0 40px rgba(245, 166, 35, 0.15);
            animation: float 6s ease-in-out infinite;
        }
        @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-15px); }
            100% { transform: translateY(0px); }
        }

        .dev-title {
            font-family: var(--font-heading);
            font-weight: 800;
            font-size: 3.5rem;
            margin-bottom: 1rem;
            background: linear-gradient(135deg, #fff 0%, #a0a5b5 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .dev-desc {
            font-size: 1.2rem;
            color: var(--text-muted);
            max-width: 700px;
            margin: 0 auto;
            line-height: 1.6;
        }

        /* Glass Features */
        .feature-card {
            background: var(--glass-bg);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid var(--border);
            border-radius: 20px;
            padding: 2rem;
            height: 100%;
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .feature-card:hover {
            transform: translateY(-10px);
            border-color: rgba(245, 166, 35, 0.4);
            box-shadow: 0 10px 30px rgba(0,0,0,0.5), inset 0 0 20px rgba(245, 166, 35, 0.05);
        }
        .feature-icon {
            font-size: 2rem;
            color: var(--accent-gold);
            margin-bottom: 1.5rem;
            display: block;
        }
        .feature-title {
            font-weight: 700;
            font-size: 1.25rem;
            margin-bottom: 1rem;
        }
        .feature-desc {
            color: var(--text-muted);
            font-size: 0.95rem;
            line-height: 1.5;
            margin: 0;
        }

        /* Progress Section */
        .status-panel {
            background: rgba(0,0,0,0.4);
            border: 1px solid var(--border);
            border-radius: 100px;
            padding: 1rem 2rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-top: 4rem;
            margin-bottom: 3rem;
            backdrop-filter: blur(10px);
        }
        .progress-container {
            flex-grow: 1;
            margin: 0 2rem;
            height: 6px;
            background: rgba(255,255,255,0.1);
            border-radius: 3px;
            overflow: hidden;
            position: relative;
        }
        .progress-bar {
            height: 100%;
            background: linear-gradient(90deg, var(--accent-gold), #ffc107);
            width: ${config.progress}%;
            border-radius: 3px;
            position: relative;
        }
        .progress-bar::after {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
            animation: shimmer 2s infinite;
        }
        @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
        }

        /* Animated Skeleton Demo */
        .skeleton-demo {
            display: flex;
            gap: 1rem;
            margin-bottom: 3rem;
            opacity: 0.5;
        }
        .skel-box {
            height: 140px;
            flex: 1;
            border-radius: 12px;
            background: linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%);
            background-size: 400% 100%;
            animation: loading 1.5s infinite ease-in-out;
            border: 1px solid rgba(255,255,255,0.05);
        }
        @keyframes loading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
    </style>
</head>
<body>

    <div class="dev-container">
        <div class="content-wrapper">
            
            <div class="dev-header" data-aos="zoom-in">
                <div class="dev-icon-wrapper">
                    <i class="bi ${config.icon}"></i>
                </div>
                <h1 class="dev-title">${config.title}</h1>
                <p class="dev-desc">${config.desc}</p>
            </div>

            <div class="row">
                ${featuresHTML}
            </div>

            <div class="status-panel" data-aos="fade-up" data-aos-delay="200">
                <div style="font-weight:700; font-size:0.9rem; letter-spacing:1px; text-transform:uppercase; color:var(--text-muted);">
                    <i class="fas fa-hammer me-2" style="color:var(--accent-gold);"></i>Status
                </div>
                <div class="progress-container">
                    <div class="progress-bar"></div>
                </div>
                <div style="font-size:0.9rem; color:#fff;">
                    ${config.status} <span style="color:var(--accent-gold); font-weight:700; margin-left:10px;">${config.progress}%</span>
                </div>
            </div>

            <div class="skeleton-demo" data-aos="fade-up" data-aos-delay="300">
                <div class="skel-box"></div>
                <div class="skel-box"></div>
                <div class="skel-box d-none d-md-block"></div>
                <div class="skel-box d-none d-lg-block"></div>
            </div>

            <div class="text-center" data-aos="fade-up" data-aos-delay="400">
                <a href="${basePath}pages/home/home.html" class="btn-sf btn-primary px-5 py-3 rounded-pill" style="font-size:1.1rem; box-shadow: 0 10px 20px rgba(245,166,35,0.2);">
                    <i class="fas fa-arrow-left me-2"></i> Return to Home
                </a>
            </div>

        </div>
    </div>

    <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>
    <script>
        AOS.init({ duration: 800, once: true });
    </script>
</body>
</html>`;
}

// Function to recursively find all HTML files and apply templates
function processDirectory(dir, level = 1) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            processDirectory(fullPath, level + 1);
        } else if (file.endsWith('.html') && file !== 'home.html' && file !== 'movie-details.html') {
            // We skip home and movie-details as they are fully built.
            const relativePath = path.relative(pagesDir, fullPath).replace(/\\/g, '/');
            const config = pageConfig[relativePath] || getFallbackConfig(relativePath);
            
            const htmlContent = generatePlaceholderHTML(config, level);
            fs.writeFileSync(fullPath, htmlContent);
            console.log(`Upgraded placeholder for: ${relativePath}`);
        }
    }
}

console.log("Upgrading all generic stubs to Enterprise Glassmorphism Placeholders...");
processDirectory(pagesDir);
console.log("Upgrade complete.");
