# StreamFlix LocalStorage State Architecture

Since this platform operates entirely without a backend server initially, `LocalStorage` acts as our primary database for user state. This document defines the strict schema and CRUD (Create, Read, Update, Delete) operations for every local state object to guarantee zero data loss.

---

## 1. State Schemas

### 1.1 Watchlist
*   **Key Name**: `sf_watchlist`
*   **Structure**: `Array<String>` (e.g., `["mov_001", "ser_045"]`)
*   **Write**: Pushes `id` to array if it doesn't exist.
*   **Read**: Parses JSON array. Default: `[]`.
*   **Delete**: Filters array `id !== targetId`.
*   **Sync**: Emits custom `sf-watchlist-updated` window event.

### 1.2 Continue Watching (History)
*   **Key Name**: `sf_history`
*   **Structure**: `Object<id, { time: Number, total: Number, timestamp: Number }>`
*   **Write**: Updates specific `id` key every 5 seconds during playback.
*   **Read**: Parses JSON object. Default: `{}`.
*   **Delete**: `delete obj[id]`.
*   **Recovery**: If JSON parsing fails (corruption), fails over to an empty object `{}` rather than crashing the player.

### 1.3 Favorites
*   **Key Name**: `sf_favorites`
*   **Structure**: `Array<String>`
*   **Write**: Pushes `id` to array.
*   **Read**: Parses JSON array. Default: `[]`.

### 1.4 Playback Settings
*   **Key Name**: `sf_playback_prefs`
*   **Structure**: `Object { autoplay: boolean, quality: string, speed: number }`
*   **Write**: Merges new settings with existing object.
*   **Read**: Returns default `{ autoplay: true, quality: 'auto', speed: 1 }` if missing.

### 1.5 App Preferences (Theme & Language)
*   **Key Name**: `sf_app_prefs`
*   **Structure**: `Object { theme: string, lang: string }`
*   **Write**: Overwrites specific property.
*   **Read**: Default `{ theme: 'dark', lang: 'en' }`.

### 1.6 Search History
*   **Key Name**: `sf_search_history`
*   **Structure**: `Array<String>` (Max length: 10)
*   **Write**: Unshifts new term to front, slices array at index 10 to prevent memory bloating.
*   **Read**: Parses JSON array. Default: `[]`.

### 1.7 Notifications
*   **Key Name**: `sf_notifications`
*   **Structure**: `Object<id, { read: boolean }>`
*   **Write**: Marks notification ID as `read: true`.

---

## 2. Universal Data Protocols

1. **Recovery Protocol (Never Lose Data)**: Every `JSON.parse()` operation is wrapped in a `try/catch` block. If a user's LocalStorage becomes corrupted (e.g., string interpolation error), the system will safely wipe that specific key and restore the default schema without crashing the platform.
2. **Size Optimization**: To prevent exceeding the browser's 5MB LocalStorage limit, History records rely exclusively on lightweight `ID` strings and numbers. Massive metadata objects (posters, titles) are *never* saved to LocalStorage; they are dynamically queried from `movies.json` using the saved IDs.
3. **Reactivity**: Writes to LocalStorage instantly trigger custom `window.dispatchEvent` signals, allowing UI components (like the Navbar badge or Watchlist toggle) to update synchronously across the active session.
