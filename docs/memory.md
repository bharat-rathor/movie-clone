# Antigravity Memory Bank (MovieVerse)

> **AI Assistant Instructions**: Always refer to this file when asked to debug, add features, or modify the MovieVerse project. This contains the core operating rules and architecture quirks of the project.

## 1. Project Context & Architecture
- **Name**: MovieVerse
- **Type**: Single Page Application (SPA)
- **Tech Stack**: Vanilla JavaScript (ES6+), Vanilla CSS3, HTML5. **NO** React, Vue, or Tailwind.
- **Data Persistence**: `localStorage` (No backend database currently).

### Core Files
- `js/store.js`: The "brain" of the app. Manages global state (user, watchlists, theme). Notifies the app of changes via a Publisher/Subscriber model.
- `js/router.js`: Handles all navigation via Hash routing (e.g., `#/detail/movie/123`). Fetches HTML fragments from `/pages/`.
- `js/api-service.js`: The sole communicator with external APIs. All `fetch` logic belongs here.
- `js/app.js`: The bootstrapper. Binds global UI events (modals, search bar, theme toggles) and initializes the app.
- `js/components.js`: Reusable UI templates (movie cards, review widgets).

## 2. Rules for Development & Debugging

### A. State Management & UI Updates
- **RULE**: NEVER manually mutate the DOM for global data (like user login state, watchlists, or themes).
- **HOW TO FIX**: Always update the state inside `store.js` (e.g., `store.toggleWatchlist(id)`). `app.js` is subscribed to these changes (`store.subscribe()`) and will automatically re-render the necessary UI components.

### B. Routing & Navigation
- **RULE**: The app uses Hash Routing. All internal links MUST start with `#/`.
- **EXAMPLE**: `<a href="#/movies">Movies</a>` (Correct) vs `<a href="/movies">Movies</a>` (Incorrect).
- **DEBUGGING**: If a page is blank, check if the route matches the hash in `router.js` and ensure the corresponding HTML file exists in `/pages/`.

### C. API Integrations
- **RULE**: The app connects to 10+ APIs (TMDB, OMDb, Watchmode, Jikan, etc.).
- **HOW IT WORKS**: All API methods in `api-service.js` are wrapped in `try/catch` and return `null` on failure.
- **DEBUGGING**: If a movie detail is missing, do not let the app crash. Ensure the UI degrades gracefully (e.g., if `trailerUrl` is `null`, hide the trailer button). If an API call fails consistently, check if the API key in `localStorage` (`movieverse_settings`) has expired.

### D. CSS & Theming
- **RULE**: Do not use hardcoded colors in JS or CSS.
- **HOW TO FIX**: Use the CSS variables defined in `css/index.css` (e.g., `var(--bg-dark)`, `var(--accent-primary)`).
- **THEMING**: The theme is controlled by the `data-theme` attribute on the `<html>` tag. Toggling this triggers light/dark modes automatically via CSS overrides.

### E. Modals & Overlays
- **RULE**: Modals (like trailers or reviews) are part of `index.html` and are hidden/shown via CSS (`display: none` or CSS classes). 
- **DEBUGGING**: If a modal won't close, check the global event listeners in `app.js` that bind the `close-btn` clicks.

## 3. Current Limitations (Pending Work)
- No actual backend (User accounts are mocked/stored locally).
- No global error reporting service (Sentry). Errors are currently only caught via `console.warn` or local `try/catch`.
- API rate limits may cause sudden data missing issues (especially YouTube or Watchmode).
