# Project Architecture Overview

## 1. Architectural Pattern
MovieVerse is structured as a **Single Page Application (SPA)** using Vanilla JavaScript. The architecture emphasizes a clear separation of concerns without relying on heavy frameworks like React or Vue. It heavily utilizes the **MVC (Model-View-Controller)** pattern conceptually:
- **Model (State)**: Managed by a centralized store (`js/store.js`).
- **View (UI)**: Dynamically rendered via component functions (`js/components.js`) and raw HTML files in the `/pages` directory.
- **Controller (Logic)**: Handled by the router (`js/router.js`) and the main bootstrapper (`js/app.js`).

## 2. Directory Structure Breakdown
- `/css`: Contains all styling. `index.css` holds the global design system, CSS variables, and core layout.
- `/js`: The core logic layer.
  - `app.js`: Initializes the app, binds global UI events, configures search (Fuse.js), and subscribes to state changes.
  - `store.js`: Manages the global state (user data, watchlists, theme). Interacts with `localStorage` for data persistence.
  - `router.js`: Handles hash-based navigation, dynamically fetching and injecting HTML templates from the `/pages` directory into the main container.
  - `api-service.js`: A master aggregator class responsible for communicating with external APIs (TMDB, OMDb, YouTube, Watchmode, Gemini, etc.).
  - `components.js`: Responsible for generating reusable UI snippets (movie cards, actor cards, review widgets).
- `/pages`: Contains modular HTML fragments that act as views for different routes (e.g., `home`, `movies`, `detail`, `profile`).

## 3. Data Flow
1. **User Action**: The user clicks a link (e.g., `#/detail/movie/123`).
2. **Routing**: `router.js` intercepts the hash change, fetches the required HTML view, and injects it into the DOM.
3. **Data Fetching**: The page-specific JS script requests data via `api-service.js`.
4. **State Management**: If the action mutates state (like "Add to Watchlist"), it updates `store.js`.
5. **UI Update**: The store triggers a state change subscription, updating global UI elements like the notification bell, header profile, or specific buttons dynamically.

## 4. Scalability & Modularity
The use of standard ES6 modules allows the codebase to remain scalable. API integrations are highly abstracted inside `api-service.js`, meaning that if an API changes, only one file needs modification without affecting the UI components.
