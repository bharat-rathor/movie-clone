# StreamFlix Global Error Handling Architecture

To maintain a premium, uninterrupted experience, StreamFlix assumes that networks will fail, URLs will be mistyped, and data will eventually be missing. This document outlines the strict fail-safes and fallback UIs to ensure the application never crashes or displays raw stack traces.

---

## 1. Network & Data Level Errors

### 1.1 Network Failure (Offline / Timeout)
*   **Detection**: `fetch()` throws a TypeError or `response.ok` is false.
*   **Fallback UI**: Full-screen "No Internet Connection" overlay with an animated disconnected icon.
*   **Retry**: "Tap to Retry" button executes `location.reload()`.
*   **Recovery**: Platform listens to `window.addEventListener('online')` to auto-recover.
*   **Logging**: `[ErrorManager] Network unreachable.`
*   **User Message**: "You appear to be offline. Please check your connection and try again."

### 1.2 Missing / Invalid JSON
*   **Detection**: `response.json()` throws a SyntaxError, or 404 Not Found on the endpoint.
*   **Fallback UI**: The `api-service.js` intercepts this, logs it, and returns an empty array `[]` or default schema `{}`.
*   **Retry**: Silently attempted on next page navigation via cache bypass.
*   **Recovery**: Render "Empty State" UI (e.g., "No content available right now").
*   **User Message**: None (Fail silently to avoid alerting the user to technical backend issues).

---

## 2. Content Rendering Errors

### 2.1 Movie / Actor Not Found
*   **Detection**: URL param `?id=mov_999` is parsed, but `movies.find()` returns `undefined`.
*   **Fallback UI**: Cinematic "404 Content Not Found" page displaying a shattered screen icon.
*   **Retry**: "Return to Home" button.
*   **Recovery**: Automatically redirects to `home.html` after 5 seconds.
*   **Logging**: `[ErrorManager] Entity mov_999 requested but not found in cache.`
*   **User Message**: "The content you're looking for doesn't exist or has been removed."

### 2.2 Poster / Image Missing (Broken Link)
*   **Detection**: `<img>` tag fires the `onerror` HTML attribute.
*   **Fallback UI**: Replaces `src` with a local, branded placeholder image (`assets/images/placeholders/poster.jpg`).
*   **Recovery**: Happens instantly without layout shift.
*   **User Message**: None. (Seamless recovery).

### 2.3 Empty Collection / No Search Results
*   **Detection**: `array.length === 0` after filtering/searching.
*   **Fallback UI**: A sleek empty state box inside the grid area (Magnifying glass icon).
*   **Retry**: Clear filters button / Input focus.
*   **User Message**: "We couldn't find anything matching your search. Try a different keyword."

---

## 3. Media Playback Errors

### 3.1 Video Missing / Cannot Play
*   **Detection**: `<video>` tag fires the `error` event.
*   **Fallback UI**: Video player screen turns black, overlays a "Playback Error" warning.
*   **Retry**: "Try Alternate Server" or "Reload Video" button.
*   **Logging**: `[MediaError] Source file corrupt or missing: ${video.src}`
*   **User Message**: "We're having trouble playing this video right now. Please try again later."

### 3.2 Subtitle Missing
*   **Detection**: `fetch('subtitles.json')` fails, or the VTT track fails to load.
*   **Fallback UI**: The Subtitle toggle button in the player settings is grayed out / disabled.
*   **Recovery**: Hides the subtitle menu gracefully.
*   **User Message**: Toast notification: "Subtitles are currently unavailable for this title."

---

## 4. Parameter & State Errors

### 4.1 Invalid URL Parameters
*   **Detection**: Accessing `movie-details.html` without `?id=`.
*   **Fallback UI**: None. Immediate redirect.
*   **Recovery**: `window.location.href = '../home/home.html'`
*   **Logging**: `[RoutingError] Missing required URL parameters.`

### 4.2 LocalStorage Corruption
*   **Detection**: `JSON.parse(localStorage.getItem())` throws an error.
*   **Fallback UI**: None.
*   **Recovery**: Wipes the corrupted key and resets to default (e.g., `[]`), preventing a total app freeze.
*   **User Message**: Toast notification: "Your session was reset due to a sync error." (Only if user state is noticeably wiped).
