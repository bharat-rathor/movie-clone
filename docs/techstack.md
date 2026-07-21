# Technology Stack

MovieVerse utilizes a modern, framework-agnostic technology stack focused on performance, modularity, and rich media integration.

## 1. Core Web Technologies
- **HTML5**: Semantic structure and page templating.
- **CSS3 (Vanilla)**: Advanced styling using CSS Variables, Flexbox, Grid, and Backdrop-filters (Glassmorphism). No utility frameworks (like Tailwind) are used to maintain complete bespoke control over the UI.
- **JavaScript (ES6+)**: Core logic, DOM manipulation, Module imports, and asynchronous data fetching using Promises and `async/await`.

## 2. External APIs (Data Layer)
The platform is powered by an extensive network of 3rd-party APIs:
- **TMDB (The Movie Database)**: Primary source for movies, TV shows, cast, and images.
- **OMDb API**: Retrieves IMDb ratings, Rotten Tomatoes scores, and MetaCritic data.
- **YouTube Data API v3**: Fetches official trailers, teasers, and interviews.
- **Watchmode API**: Provides real-time streaming availability (Netflix, Prime, Hotstar, etc.).
- **Jikan API**: Provides Anime details directly from MyAnimeList.
- **TVMaze API**: Supplies TV schedules and episode guides.
- **FanArt.tv API**: High-quality transparent logos and backgrounds.
- **NewsAPI**: Aggregates entertainment, Hollywood, and Bollywood news.
- **Google Gemini AI API**: Powers the AI Studio for natural language search, review summarization, and mood-based recommendations.
- **Spotify API**: Retrieves official soundtracks and movie albums.

## 3. Frontend Libraries (CDNs)
To enhance the UI and UX without writing complex boilerplate, the following libraries are utilized via CDN:
- **Swiper.js**: For touch-friendly, high-performance content carousels and hero banners.
- **GSAP (GreenSock)**: For complex, timeline-based motion and premium animations.
- **AOS (Animate On Scroll)**: For effortless reveal animations as the user scrolls down.
- **Fuse.js**: A lightweight fuzzy-search library used for fast, client-side autocomplete search.
- **Plyr**: A simple, accessible, and customizable media player for video trailers.
- **GLightbox**: For popup image galleries (used in celebrity photos or movie posters).
- **Chart.js**: For rendering data visualizations (e.g., user rating distributions or platform statistics in the Admin panel).
- **SweetAlert2**: For beautiful, customizable replacement alerts and confirmation dialogs.
- **Lozad.js**: A highly performant, light-weight IntersectionObserver-based lazy loader for images and iframes.

## 4. Icons & Typography
- **Icons**: RemixIcon and FontAwesome 6 for scalable vector iconography.
- **Typography**: Google Fonts (`Inter`), ensuring clean, highly legible text across different devices.

## 5. Storage
- **localStorage**: Used extensively via `store.js` to persist user sessions, preferences (dark/light theme), and watchlists locally in the browser without a backend database.
