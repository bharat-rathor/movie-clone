# StreamFlix Event & Interaction Flow

This document strictly defines the event lifecycle for interactive elements across the platform. No interaction happens without a defined trigger, validation, and resulting UI/State update.

---

## 1. Global Interaction Guidelines

For every interactive component (Button, Card, Input), the following physical events are accounted for:
*   **Click / Touch**: Primary action trigger.
*   **Hover**: Initiates micro-animations (scale, glow, border color change).
*   **Focus / Keyboard**: `Tab` index highlighting for accessibility. `Enter` triggers primary action.
*   **Long Press / Right Click**: Typically disabled to prevent native browser context menus, overridden by custom modal previews if required.

---

## 2. Event Definitions by Element

### 2.1 Watchlist Toggle Button (Details Page / Cards)
*   **Trigger**: `onClick` / `onTouch`
*   **Validation**: Check if `movie_id` is non-null and valid.
*   **Action**: 
    *   If ID exists in `sf_watchlist`, remove it.
    *   If ID does not exist, push it.
*   **UI Update**: 
    *   Toggle CSS class `.active` (Changes icon from `<i class="fa-plus">` to `<i class="fa-check">`).
    *   Trigger micro-bounce animation on icon.
*   **LocalStorage Update**: Overwrite `localStorage.setItem('sf_watchlist', [...])`.
*   **Toast Message**: "Added to Watchlist" or "Removed from Watchlist".
*   **Analytics Event**: `track('watchlist_toggle', { movie_id: 'mov_123', state: 'added' })`.
*   **Future API Call**: `POST /api/v1/user/watchlist { id: 'mov_123' }`

### 2.2 Play Button (Hero / Player / Continue Watching)
*   **Trigger**: `onClick` / `Enter` (Keyboard)
*   **Validation**: Check if user has active Subscription (Mock validation: return true).
*   **Action**: Initiate navigation sequence.
*   **UI Update**: Show fullscreen loading overlay spinner.
*   **LocalStorage Update**: None on click (handled by player).
*   **Navigation**: `window.location.href = 'movie-player.html?id=[id]'`
*   **Analytics Event**: `track('play_initiated', { movie_id: 'mov_123' })`.
*   **Future API Call**: `GET /api/v1/stream/auth?id=mov_123`

### 2.3 Catalog Card (Movie / Series)
*   **Hover**: 
    *   Scale `transform: scale(1.05)`.
    *   Increase `box-shadow` depth.
*   **Click**: 
    *   Trigger: `onClick`.
    *   Navigation: Route to `movie-details.html?id=[id]`.
*   **Analytics Event**: `track('content_clicked', { source: 'trending_row', id: 'mov_123' })`.

### 2.4 Video Player Progress Bar
*   **Hover**: Display `.progress-thumb` (scrubber circle).
*   **Click**: 
    *   **Action**: Calculate `(clickX / totalWidth) * video.duration`.
    *   **UI Update**: Move fill bar to click position instantly.
    *   **Action**: `video.currentTime = calculatedTime`.
*   **LocalStorage Update**: Overwrite `sf_history` with new timestamp.
*   **Analytics Event**: `track('video_seek', { from: 10, to: 45 })`.

### 2.5 Filter Dropdown (`change` event)
*   **Trigger**: `onChange` (Dropdown selection).
*   **Validation**: Ensure value is not null.
*   **Action**: Execute `Engine.filterContent()`.
*   **UI Update**: Clear `#results-grid` -> Inject Shimmer Loader -> Inject New Filtered Cards.
*   **Toast Message**: None.
*   **Analytics Event**: `track('filter_applied', { genre: 'Action' })`.

---

## 3. The Global Event Manager

To make this architecture highly scalable and "changeable" (easily swapped to a real backend), all core events (Watchlist, History, Analytics) are routed through a central `EventManager` class located in `assets/js/core/events.js`. 

UI components do not write directly to APIs; they emit triggers to the `EventManager`, which handles the validation, Toast notifications, LocalStorage persistence, and mock Analytics formatting.
