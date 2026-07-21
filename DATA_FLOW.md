# StreamFlix Data Architecture & Flow

This document defines the exact lifecycle of data within the platform. The architecture ensures high performance, minimal memory footprint, and strict reactivity to user interactions.

---

## 1. The Global Data Flow Pipeline

Data strictly follows this one-way, non-blocking pipeline:

**1. Raw JSON Data** 
(Located in `/data/json/`. Simulates the Database.)
↓
**2. API Service Layer (`fetchData`)** 
(Handles async network requests, errors, and fallback dummy data.)
↓
**3. Memory Cache Layer** 
(Caches massive arrays so navigating between pages doesn't trigger duplicate network requests.)
↓
**4. Data Transformation / Parser** 
(Standardizes keys. e.g., mapping `release_date` to `release_year`.)
↓
**5. State Operators (Filter / Sort / Search)** 
(Applies URL parameters, Fuse.js fuzzy search, or dropdown filtering logic.)
↓
**6. UI Renderer / Component Injector** 
(Passes the final refined array into `Engine.createCard()` to generate DOM Strings.)
↓
**7. User Interaction (The Event)** 
(User clicks "Watchlist" or "Play". Triggered via `events.js`.)
↓
**8. LocalStorage Persister** 
(Data is saved silently to the browser's persistent storage.)
↓
**9. Reactive UI Update (Re-render)** 
(Only the specific DOM node changes. e.g., The Watchlist button turns green.)

---

## 2. Core Mechanisms

### 2.1 Caching (`Engine.Cache`)
*   **Input**: String (Filename, e.g., `'movies.json'`).
*   **Process**: Checks if `window.SF_CACHE['movies.json']` exists. If yes, return immediately. If no, fetch via HTTP, store in RAM, and return.
*   **Output**: JSON Array. Prevents the 1,000-record JSON from being downloaded every time the user navigates.

### 2.2 Relational Filtering (`Engine.filterContent`)
*   **Input**: `Array`, `FilterType` (e.g., 'genre'), `FilterID` (e.g., 'gen_action').
*   **Process**: Iterates over the Array checking if `item.genre_ids.includes('gen_action')`.
*   **Output**: Reduced Array.

### 2.3 Dynamic Sorting (`Engine.sortContent`)
*   **Input**: `Array`, `SortStrategy` ('latest', 'popular', 'rating').
*   **Process**: 
    *   `latest` -> Sorts by `release_date` (Descending).
    *   `popular` -> Sorts by `view_count` (Descending).
    *   `rating` -> Sorts by `imdb_rating` (Descending).
*   **Output**: Sequenced Array.

### 2.4 Pagination & Lazy Loading
*   **Input**: Array (1,000 items), `Page_Number` (1), `Limit` (24).
*   **Process**: `array.slice((page-1)*limit, page*limit)`.
*   **Output**: Array (24 items).
*   **Lazy Loading**: The `<img loading="lazy">` attribute is enforced globally on all generated component cards to defer loading off-screen posters, ensuring immediate Time-To-Interactive (TTI).

### 2.5 Smart Recommendations
*   **Input**: Current Movie ID (e.g., `mov_123`).
*   **Process**: Looks up the primary `genre_id` and `actor_ids` of `mov_123`. Scans the cached `movies.json` for other records matching those exact IDs. Excludes `mov_123` from the results. Sorts by popularity.
*   **Output**: Curated "More Like This" Array.

---

## 3. Strict Rules for Scalability
*   **No Global Variables**: Data only exists within the scope of the function execution (aside from the secure cache).
*   **No Direct DOM Manipulation**: Data strictly dictates the DOM. You do not write `<div>Card</div>` manually; you pass data to `createCard(data)`.
*   **Idempotency**: Given the exact same JSON input and URL parameters, the Engine will produce the exact same UI 100% of the time.
