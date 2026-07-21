# StreamFlix Navigation Architecture

This document defines the strict routing and navigation hierarchy for the entire StreamFlix OTT Platform. Every interactive element (buttons, cards, links, images) adheres to this matrix to ensure zero dead ends, proper back-navigation, and production-ready deep linking via URL parameters.

---

## 1. Core Platform Pages (Tier 1 - Navbar Level)

### 1.1 Home
*   **Path**: `/pages/home/home.html`
*   **Parent Page**: None (Root)
*   **Child Pages**: Movie Details, Series Details, Search, Collections, Profile
*   **URL Parameters**: None
*   **Breadcrumb**: Home
*   **Back Navigation**: Closes app / browser back
*   **Click Behaviors**:
    *   *Hero Play Button* → `/pages/movies/movie-player.html?id=[hero_id]`
    *   *Content Card* → `/pages/movies/movie-details.html?id=[content_id]`
    *   *Category Pill* → `/pages/category/genre.html?genre=[genre_id]`

### 1.2 Movies Catalog
*   **Path**: `/pages/movies/movies.html`
*   **Parent Page**: Home
*   **Child Pages**: Movie Details
*   **URL Parameters**: `?filter=[genre]&sort=[type]` (Optional)
*   **Breadcrumb**: Home > Movies
*   **Back Navigation**: Returns to Home
*   **Click Behaviors**:
    *   *Movie Card* → `/pages/movies/movie-details.html?id=[movie_id]`

### 1.3 Series Catalog
*   **Path**: `/pages/series/series.html`
*   **Parent Page**: Home
*   **Child Pages**: Series Details
*   **URL Parameters**: `?filter=[genre]&sort=[type]` (Optional)
*   **Breadcrumb**: Home > Series
*   **Back Navigation**: Returns to Home
*   **Click Behaviors**:
    *   *Series Card* → `/pages/series/series-details.html?id=[series_id]`

### 1.4 Universal Search
*   **Path**: `/pages/search/search.html`
*   **Parent Page**: Any
*   **Child Pages**: All content details
*   **URL Parameters**: `?q=[search_term]` (Dynamic state injection)
*   **Breadcrumb**: Search
*   **Back Navigation**: Returns to previously viewed page
*   **Click Behaviors**:
    *   *Autocomplete Suggestion* → Directly to Details Page (`?id=...`)
    *   *Search Enter* → Generates Grid View within `search.html`

---

## 2. Content Details (Tier 2 - Entity Level)

### 2.1 Movie Details
*   **Path**: `/pages/movies/movie-details.html`
*   **Parent Page**: Movies Catalog
*   **Child Pages**: Movie Player, Actor Profile, Director Profile
*   **Related Pages**: Similar Movies (Self-referential routing)
*   **URL Parameters**: `?id=[movie_id]` (Required)
*   **Breadcrumb**: Movies > [Movie Title]
*   **Back Navigation**: Returns to the specific catalog or row it was clicked from.
*   **Click Behaviors**:
    *   *Play Button* → `/pages/movies/movie-player.html?id=[movie_id]`
    *   *Cast Avatar* → `/pages/actors/actor-profile.html?id=[actor_id]`
    *   *Genre Badge* → `/pages/category/genre.html?genre=[genre_id]`
    *   *Similar Movie Card* → `/pages/movies/movie-details.html?id=[new_movie_id]`

### 2.2 Series Details
*   **Path**: `/pages/series/series-details.html`
*   **Parent Page**: Series Catalog
*   **Child Pages**: Episode Player, Actor Profile
*   **URL Parameters**: `?id=[series_id]` (Required)
*   **Breadcrumb**: Series > [Series Title]
*   **Back Navigation**: Returns to Series Catalog
*   **Click Behaviors**:
    *   *Play First Episode* → `/pages/series/episode-player.html?series_id=[s_id]&ep=1`
    *   *Season Dropdown* → Updates UI locally via JS.

### 2.3 Actor / Director Profile
*   **Path**: `/pages/actors/actor-profile.html` (or `director-profile.html`)
*   **Parent Page**: Movie/Series Details
*   **Child Pages**: Movie/Series Details
*   **URL Parameters**: `?id=[actor_id]`
*   **Breadcrumb**: Cast > [Actor Name]
*   **Back Navigation**: Returns to referring Movie/Series details.
*   **Click Behaviors**:
    *   *Filmography Card* → Routes back to Details Page of that specific movie.

---

## 3. Playback Engine (Tier 3 - Immersive Level)

### 3.1 Custom Movie Player
*   **Path**: `/pages/movies/movie-player.html`
*   **Parent Page**: Movie Details
*   **Child Pages**: None
*   **URL Parameters**: `?id=[movie_id]` (Required for resume memory)
*   **Breadcrumb**: None (Fullscreen Immersive UI)
*   **Back Navigation**: On-screen Back arrow (`<i class="fas fa-arrow-left"></i>`) executes `history.back()` to return exactly to `movie-details.html`.
*   **Click Behaviors**:
    *   *Settings Gear* → Opens local Subtitle/Audio overlay.
    *   *Skip Intro* → `video.currentTime = 30;`

### 3.2 Episode Player
*   **Path**: `/pages/series/episode-player.html`
*   **Parent Page**: Series Details
*   **URL Parameters**: `?series_id=[s_id]&season=[num]&ep=[num]`
*   **Back Navigation**: Returns to Series Details
*   **Click Behaviors**:
    *   *Next Episode Button* → Routes to `/episode-player.html?series_id=[s_id]&season=[num]&ep=[num+1]`

---

## 4. User State & Profile (Tier 1.5 - Account Level)

### 4.1 Watchlist / Favorites
*   **Path**: `/pages/profile/watchlist.html`
*   **Parent Page**: Profile Dashboard
*   **URL Parameters**: None (Reads from `LocalStorage['sf_watchlist']`)
*   **Breadcrumb**: Profile > My Watchlist
*   **Back Navigation**: Profile Dashboard
*   **Click Behaviors**:
    *   *Movie Card* → Routes to `movie-details.html?id=[id]`

### 4.2 Continue Watching
*   **Path**: `/pages/profile/continue-watching.html`
*   **Parent Page**: Profile Dashboard
*   **URL Parameters**: None (Reads from `LocalStorage['sf_history']`)
*   **Breadcrumb**: Profile > Continue Watching
*   **Click Behaviors**:
    *   *Resume Button* → Routes directly to `movie-player.html?id=[id]` (Player reads time memory and auto-seeks).

---

## 5. Specialized Content (Tier 2 - Niche Level)

### 5.1 Live TV / Sports
*   **Path**: `/pages/live/live-tv.html` | `/pages/sports/sports.html`
*   **Parent Page**: Home
*   **URL Parameters**: `?category=[news|sports]`
*   **Click Behaviors**:
    *   *Channel Card* → Routes to `/pages/live/tv-player.html?channel=[id]`

### 5.2 Genre / Collection View
*   **Path**: `/pages/category/genre.html`
*   **Parent Page**: Originating Catalog
*   **URL Parameters**: `?genre=[id]` OR `?collection=[id]`
*   **Click Behaviors**:
    *   Displays 100% dynamic grid of `Engine.filterContent(url_param)`. Card clicks route to Details.

---

## 6. Global Navigation Rules

1. **Dead End Prevention**: Every page has a top Navbar or a dedicated "Back Arrow" (for immersive pages like the Player).
2. **State Memory**: `history.back()` is strictly used for contextual return (e.g., returning from Player to Details, or Details to Search) to ensure filter states are preserved.
3. **Deep Linking Protocol**: 100% of entity pages rely on `?id=` parameters. This ensures that sharing a URL like `http://streamflix.com/pages/movies/movie-details.html?id=mov_045` with a friend will open the exact data instantly.
