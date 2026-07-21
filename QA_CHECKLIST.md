# StreamFlix Global QA & Production Checklist

No module or page may be pushed to production without passing 100% of the tests in this document. This ensures enterprise-grade stability, accessibility, and performance across all devices.

---

## 1. Functional Testing

### Navigation & Routing
- [ ] Navbar links resolve to correct URLs without 404s.
- [ ] Back button in browser maintains state (e.g., returning to search preserves the search string).
- [ ] Deep linking (`?id=mov_123`) loads the exact expected entity.
- [ ] Invalid deep links (`?id=invalid`) trigger the 404 Empty State, not a JS crash.

### Search, Filter & Sort
- [ ] Fuse.js fuzzy search returns results for typos (e.g., "Pthan" returns "Pathaan").
- [ ] Autocomplete dropdown disappears when clicking outside the search box.
- [ ] "All Genres" or "All Languages" resets the grid to the full dataset.
- [ ] Sorting by "Latest" accurately parses date strings and orders descending.

### Video Playback & State
- [ ] `<video>` source loads correctly across `.mp4` and `.m3u8` formats.
- [ ] Progress is saved to `sf_history` in LocalStorage every 5 seconds.
- [ ] Returning to a video automatically seeks to the exact saved timestamp.
- [ ] Subtitle dropdown accurately reflects the JSON `subtitle_ids` mapping.

### Buttons & Interactions
- [ ] Watchlist toggle writes to `sf_watchlist` and updates the UI instantly.
- [ ] Hovering over Movie Cards triggers a CSS scale and shadow increase.
- [ ] Play buttons initiate the loading overlay immediately to signal activity.

---

## 2. UI/UX & Responsive Testing

### Devices & Viewports
- [ ] **Mobile (320px - 480px)**: 
  - Navbar collapses into a hamburger menu.
  - Movie grids collapse to 2 columns minimum.
  - Video player controls scale down so touch targets are reachable.
- [ ] **Tablet (768px - 1024px)**:
  - Swiper.js carousels show 4-6 slides.
- [ ] **Desktop (1024px+)**:
  - Hover states are fully active.
  - Cinematic background images cover `100vw`.

### Images & Media
- [ ] All `<img>` tags include `loading="lazy"` (except Hero banners).
- [ ] All `<img>` tags include `onerror="this.src='...'"` fallbacks.
- [ ] All `<img>` tags contain descriptive `alt` tags for screen readers.

---

## 3. Performance & Stability

### Loading & States
- [ ] Skeleton UI (Shimmer) mounts instantly on DOM load before JSON fetch.
- [ ] No Cumulative Layout Shift (CLS) occurs when JSON data hydrates the grid.
- [ ] Heavy DOM grids (100+ items) use pagination or slicing to maintain 60 FPS scrolling.

### Error Handling & LocalStorage
- [ ] Disconnecting Wi-Fi triggers the Offline Overlay. Reconnecting removes it.
- [ ] Injecting corrupt JSON string into `sf_history` does not crash the app (Recovery Protocol fires).
- [ ] Missing JSON fields (e.g., a movie with no `imdb_rating`) fall back safely without throwing `undefined` errors.

### Accessibility (A11y) & Keyboard
- [ ] User can navigate the entire Navbar using `Tab`.
- [ ] Pressing `Enter` on a focused Movie Card acts as a click.
- [ ] Contrast ratio between text (`#fff`) and background (`#08090F`) exceeds WCAG AA standards.

### Cross Browser Compatibility
- [ ] Chrome / Edge (Blink Engine) - 100% parity.
- [ ] Safari (WebKit) - Ensure `backdrop-filter: blur()` contains `-webkit-` prefixes.
- [ ] Firefox (Gecko) - Verify Swiper.js touch swiping behaves correctly.
