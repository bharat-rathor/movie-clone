# StreamFlix Component Architecture

This document defines the strict, modular component tree for the StreamFlix OTT Platform. Every UI element is treated as an isolated, reusable block of code that manages its own state and dependencies.

---

## 1. Global Components (Rendered on Every Page)

### 1.1 `sf-navbar`
*   **Purpose**: Global top-level navigation and state management hub.
*   **Inputs**: User Auth State, Notification Count.
*   **Outputs**: Routes URL to requested page.
*   **Reusable Properties**: `transparent`, `scrolled`, `sticky`.
*   **Events**: `onScroll` (trigger glassmorphism), `onClick` (mobile hamburger).
*   **States**: Logged In / Guest.
*   **Dependencies**: `global.css`, `navbar.css`.

### 1.2 `sf-footer`
*   **Purpose**: Global SEO links and legal navigation.
*   **Dependencies**: Static HTML included via JS or server injection.

---

## 2. Reusable Content Components (The Grid)

### 2.1 `movie-card-portrait`
*   **Purpose**: Displays standard vertical 2:3 ratio movie posters.
*   **Inputs**: `item` (JSON Object).
*   **Outputs**: HTML String.
*   **Events**: `onClick` -> routes to `?id=`.
*   **States**: Default, Hover (Scale + Shadow), Loading Skeleton.
*   **Dependencies**: `Engine.createCard()`, `cards.css`.

### 2.2 `progress-card-landscape`
*   **Purpose**: Displays 16:9 ratio thumbnails for Continue Watching or Live TV.
*   **Inputs**: `item` (JSON Object), `progress` (Integer).
*   **Outputs**: HTML String.
*   **States**: Progress Bar % Width.
*   **Dependencies**: LocalStorage `sf_history`.

---

## 3. Movie Details Component Tree (`movie-details.html`)

The Details page is the most complex page on the platform. It is broken down into the following nested tree:

### 3.1 `details-hero-banner`
*   **Purpose**: Cinematic full-screen backdrop displaying critical information.
*   **Inputs**: `backdrop_path`, `title`, `tagline`, `logo_path`.
*   **Outputs**: Injects image into CSS `background-image` for performance.
*   **Events**: None.
*   **Dependencies**: GSAP (Fade in).

### 3.2 `details-meta-bar`
*   **Purpose**: Displays concise stats (Runtime, Year, IMDb, Age Rating).
*   **Inputs**: `runtime`, `release_year`, `imdb_rating`, `age_rating`.
*   **States**: Color-coded Age Rating badge (e.g., U/A 16+ is yellow, A is red).

### 3.3 `details-action-group`
*   **Purpose**: Interactive buttons for core functionality.
*   **Inputs**: `movie_id`, `video_id`.
*   **Outputs**: Triggers LocalStorage writes or routing.
*   **Events**: 
    *   `onClick Play` -> `movie-player.html?id=`
    *   `onClick Watchlist` -> toggles ID in `sf_watchlist`.
*   **States**: Watchlist Active (Filled icon) / Inactive (Outline).

### 3.4 `cast-crew-slider`
*   **Purpose**: Horizontal scrolling list of actors.
*   **Inputs**: `actor_ids` array from movie object.
*   **Outputs**: HTML Swiper DOM.
*   **Dependencies**: `actors.json`, Swiper.js.
*   **Events**: `onClick` -> `actor-profile.html?id=`

### 3.5 `related-recommendations-grid`
*   **Purpose**: Infinite scroll grid of similar movies.
*   **Inputs**: `genre_ids` array.
*   **Outputs**: Array of `movie-card-portrait` components.
*   **Dependencies**: `movies.json`, `Engine.filterContent()`.

---

## 4. Video Player Component Tree (`movie-player.html`)

### 4.1 `video-core`
*   **Purpose**: HTML5 Video wrapper handling strict playback.
*   **Inputs**: `video_url`.
*   **Events**: `timeupdate`, `loadedmetadata`, `ended`.

### 4.2 `player-overlay-ui`
*   **Purpose**: Custom glassmorphism controls overlay.
*   **States**: Active (visible), Idle (opacity: 0).
*   **Dependencies**: Mouse movement event listener for state toggle.

### 4.3 `dynamic-settings-dropdown`
*   **Purpose**: Audio and Subtitle track selection.
*   **Inputs**: `subtitle_ids`, `audio_language_ids`.
*   **Dependencies**: `subtitles.json`, `audio-languages.json`.
*   **Events**: `onChange` -> updates track on `video-core`.
