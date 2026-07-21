# Home Page (home.html) - 17-Step Production Workflow

Following the strict 17-step engineering protocol for the StreamFlix Home Page.

---

### Step 1: Understand Page
The Home Page is the central showcase. It aggregates the massive JSON dataset (1000+ items) into visually distinct, horizontally scrolling rows based on the `sections` array embedded in the data (e.g., "Trending", "Bollywood", "Top 10"). It also dynamically reads LocalStorage to render a "Continue Watching" row at the top if the user has active watch history.

### Step 2: Create Blueprint
1.  **Top**: Immersive Hero Slider (Top 5 Featured).
2.  **Row 1**: Continue Watching (Progress Cards, only if history exists).
3.  **Row 2**: Trending in India (Standard Cards).
4.  **Row 3**: Top 10 Movies (Numbered Cards).
5.  **Row 4**: Latest Web Series (Standard Cards).
6.  **Row 5**: Festival Collections / Genres.
7.  **Footer**: Standard SEO/Links.

### Step 3: Create Component Tree
*   `sf-navbar` (Global)
*   `hero-slider-main`
    *   `hero-slide-item` (Includes Title, Tagline, Play/Watchlist Action Group)
*   `content-row-standard` (Reusable)
    *   `swiper-container`
    *   `movie-card-portrait` (Injected via Engine)
*   `content-row-history` (Conditional)
    *   `progress-card-landscape`
*   `sf-footer` (Global)

### Step 4: Create Navigation Flow
*   **Previous**: None (Root Entry).
*   **Next (Clicks)**: 
    *   Hero Play -> `movie-player.html?id=`
    *   Movie Card -> `movie-details.html?id=`
    *   Series Card -> `series-details.html?id=`
*   **URL Params**: None.

### Step 5: Create Rendering Flow
1. Mount Skeleton loaders for Hero and 3 standard rows.
2. Initialize `window.SF_CACHE` checks.
3. Fetch `movies.json`, `series.json`, `live-tv.json`.
4. Read `localStorage.getItem('sf_history')`.
5. Render Hero by filtering data where `sections.includes('hero-banner')`.
6. Render Rows by mapping data against respective section tags.
7. Initialize `Swiper.js` on all rendered row wrappers.
8. Dismount Skeletons.

### Step 6: Create Data Flow
*   **Input**: JSON Arrays from API Service.
*   **Filtering**: `Engine.filterContent(data, 'sections', 'trending-india')`.
*   **Sorting**: Pre-sort rows by `view_count` descending.
*   **Output**: Sliced arrays (Max 15 items per row to save DOM memory) handed to Component Generator.

### Step 7: Create Event Flow
*   **Hover**: Card scales up, Swiper navigation arrows appear on edges.
*   **Drag/Swipe**: Swiper.js handles touch gestures.
*   **Click**: `Events.track('home_row_click', { section: 'trending' })`, routes to details.
*   **Watchlist Toggle**: Interacts directly with `Events.toggleWatchlist(id)`.

### Step 8: Create JSON Mapping
*   **Hero**: Requires `backdrop_path`, `title`, `overview`.
*   **Cards**: Requires `id`, `poster_path`, `title`, `release_year`, `imdb_rating`.

### Step 9: Create LocalStorage Mapping
*   **Read `sf_history`**: If keys exist, map IDs to JSON, render `progress-card-landscape` row, inject at index 0 (below hero).
*   **Read `sf_watchlist`**: Used to determine state of Watchlist toggle icons in Hero banner.

### Step 10: Create Error Handling
*   **JSON Fetch Fail**: Inject ErrorHandler `renderEmptyState` inside the row instead of crashing.
*   **Image Fail**: `onerror` fallback to local assets.
*   **Zero History**: Hide the "Continue Watching" DOM wrapper entirely.

### Step 11: Create Testing Checklist
*   [ ] Hero slider auto-plays and pauses on hover.
*   [ ] 10+ rows render without locking main thread (Pagination/Slicing).
*   [ ] Touching/Swiping rows works on mobile viewports.
*   [ ] Images use `loading="lazy"`.
*   [ ] Clicking Watchlist in Hero updates LocalStorage instantly.
