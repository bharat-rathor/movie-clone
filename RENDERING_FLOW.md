# StreamFlix Rendering Architecture & Flow

This document defines the exact, step-by-step JavaScript execution lifecycle for every module within the StreamFlix OTT Platform. To maintain enterprise-level performance and prevent layout shifts, every page strictly adheres to these asynchronous rendering pipelines.

---

## 1. Dynamic Detail Pages (`movie-details.html`, `series-details.html`)

**Execution Pipeline:**
1.  **Page Initialization** → DOMContentLoaded event fires.
2.  **Mount Skeleton UI** → Inject CSS shimmer skeletons into Hero and Slider containers to prevent Cumulative Layout Shift (CLS).
3.  **Read URL State** → `new URLSearchParams(window.location.search)`
4.  **Extract Parameters** → Read `?id=mov_123`
5.  **Validate Parameters** → If `id` is null, redirect to `/pages/home/home.html`.
6.  **Data Hydration (Parallel)** → `Promise.all([fetch('movies.json'), fetch('actors.json')])`
7.  **Data Validation** → Ensure `mov_123` exists in dataset.
8.  **Render Hero Component** → Inject High-Res Backdrop, Title, Tagline, and Action Buttons (Play, Watchlist).
9.  **Render Metadata** → Inject Runtime, Release Year, IMDb Rating, and Genres.
10. **Render Relational Components** → Filter `actors.json` where `id` matches `movie.actor_ids`. Render Cast Swiper.js Slider.
11. **Render Recommendations** → Filter `movies.json` where `genre_ids` overlap. Render Similar Movies Slider.
12. **Initialize Animations** → Trigger `AOS.init()` and GSAP fade-ins.
13. **Attach Events** → Bind click listeners to Play button, Watchlist toggle, and Cast cards.
14. **Dismount Loader** → Remove skeleton UI / hide loading overlay.
15. **Ready State** → Page is fully interactive.

---

## 2. Media Playback Engine (`movie-player.html`, `episode-player.html`)

**Execution Pipeline:**
1.  **Page Initialization** → Force `document.body.style.overflow = 'hidden'`.
2.  **Read URL State** → Extract `?id=mov_123` (and `?ep=1` if series).
3.  **Validate Parameters** → Redirect to details page if invalid.
4.  **Data Hydration** → Fetch `movies.json`, `audio-languages.json`, `subtitles.json`.
5.  **Read Local Storage** → Query `localStorage.getItem('sf_history')` for `mov_123`.
6.  **Mount Video DOM** → Inject `<video>` tag and custom HTML controls.
7.  **Hydrate Video Source** → Attach `.mp4` or `.m3u8` source URL.
8.  **Hydrate Player Metadata** → Inject Title and Runtime into top hovering navigation bar.
9.  **Render Settings Dropdown** → Cross-reference movie's `subtitle_ids` with `subtitles.json` and inject selectable DOM list.
10. **Seek to Memory** → If `history.time > 0`, execute `video.currentTime = history.time`.
11. **Attach Video Events** → Bind `timeupdate`, `loadedmetadata`, `play`, `pause`.
12. **Attach UI Events** → Bind custom volume slider, fullscreen toggle, PiP toggle, and 10s skip buttons.
13. **Initialize Auto-Save Loop** → Trigger `localStorage` write every 5 seconds of playback.
14. **Auto-Play** → Execute `video.play()`.
15. **Ready State** → Fade out UI controls after 3 seconds of mouse inactivity.

---

## 3. Catalog & Filtering Pages (`movies.html`, `series.html`, `anime.html`)

**Execution Pipeline:**
1.  **Page Initialization** → Mount empty grid with loading spinner.
2.  **Read URL State** → Check for optional `?filter=` or `?sort=` parameters.
3.  **Data Hydration (Parallel)** → `Promise.all([fetch('movies.json'), fetch('genres.json'), fetch('languages.json')])`
4.  **Populate Filters** → Inject `<option>` elements into Genre and Language `<select>` dropdowns.
5.  **Apply Default Filters** → Set local array `currentList = allMovies`.
6.  **Execute Filter Logic** → Cross-reference `currentList` against active dropdown values.
7.  **Execute Sort Logic** → Sort `currentList` by `view_count`, `release_date`, or `imdb_rating`.
8.  **Pagination Math** → Slice `currentList` (e.g., indices 0 to 24).
9.  **Create Card Components** → Map sliced array through `Engine.createCard(item, 'portrait')`.
10. **Render Grid** → Inject HTML string into `#movies-grid`.
11. **Update Meta Counters** → Update UI text: "Showing 24 of 1,000 Movies".
12. **Attach Events** → Bind `change` event listeners to all filter/sort dropdowns. Bind `click` to "Load More" button.
13. **Dismount Loader** → Remove loading spinner.
14. **Ready State** → Page is ready. Grid updates reactively on dropdown change.

---

## 4. Universal Search Engine (`search.html`)

**Execution Pipeline:**
1.  **Page Initialization** → Auto-focus the `#search-input` element.
2.  **Read URL State** → Check for `?q=` (if accessed externally).
3.  **Data Hydration** → Fetch *massive combined payload* (Movies + Series + Anime).
4.  **Initialize Search Index** → Boot `new Fuse(allData, { keys: ['title', 'overview'] })`.
5.  **Render Default State** → Generate "Trending Searches" pills and "Recommended" grid based on highest `view_count`.
6.  **Attach Input Event** → Bind `keyup` listener to search bar with 300ms debounce.
7.  **User Types (Event Triggered)**:
    *   **Capture Input** → Read search string.
    *   **Execute Fuzzy Search** → `fuse.search(string)`.
    *   **Render Autocomplete** → Take top 5 results, inject into Dropdown DOM, make visible.
    *   **Render Grid** → Take all results, map to Card Components, inject into main Grid DOM.
8.  **Attach Filter Events** → Bind click listeners to "Movies", "Series", "Anime" toggle pills.
9.  **Ready State** → UI updates in real-time under 50ms per keystroke.

---

## 5. Local State Dashboards (`watchlist.html`, `continue-watching.html`)

**Execution Pipeline:**
1.  **Page Initialization** → DOMContentLoaded.
2.  **Read Memory State** → Parse `localStorage.getItem('sf_watchlist')` or `sf_history`.
3.  **Validate Memory State** → If null or empty `[]`, instantly Render **Empty State UI** and halt pipeline.
4.  **Data Hydration** → Fetch `movies.json` and `series.json`.
5.  **Cross-Reference Data** → Filter JSON data strictly against the IDs found in LocalStorage.
6.  **Math Computations (History Only)** → Calculate `(savedTime / totalTime) * 100` for progress bars.
7.  **Sort Data** → Sort History by timestamp (most recent first). Sort Watchlist by added date.
8.  **Create Components** → Generate specific cards (Standard Portrait for Watchlist, Landscape Progress Card for History).
9.  **Render Grid** → Inject components into DOM.
10. **Attach Events** → Bind "Clear List" or "Remove Item" buttons.
11. **Ready State** → Page fully loaded.

---

## 6. Relational Entity Pages (`actor-profile.html`, `director.html`)

**Execution Pipeline:**
1.  **Page Initialization** → Mount Skeleton UI.
2.  **Read URL State** → Extract `?id=actor_123`.
3.  **Validate Parameters** → If null, redirect to Home.
4.  **Data Hydration (Parallel)** → Fetch `actors.json`, `movies.json`, `series.json`.
5.  **Render Hero Profile** → Find `actor_123` in `actors.json`. Inject Portrait, Name, Biography, and Awards.
6.  **Reverse Relational Filter** → Scan all 1,300 movies/series. Filter where `actor_ids.includes('actor_123')`.
7.  **Sort Filmography** → Sort matched credits by Release Date (Newest to Oldest) or Popularity.
8.  **Render Grid** → Map matches to Card Components and inject into "Known For" grid.
9.  **Initialize Animations** → Fire AOS slide-up animations for cards.
10. **Ready State** → Profile complete.
