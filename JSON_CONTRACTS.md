# StreamFlix JSON Schema Contracts

This document strictly defines the schema contracts for the entire StreamFlix JSON Database. The frontend rendering engine (`engine.js`) relies on these exact schemas. If the structure breaks, the UI will fallback safely, but these contracts guarantee a 1:1 mapping when the transition to a REST API occurs.

---

## 1. Content Entities

### 1.1 `movies.json`
*   **Purpose**: Stores all metadata for VOD Movies.
*   **Primary Key**: `id` (String, e.g., `mov_001`)
*   **Relationships**: `genre_ids` (-> genres.json), `actor_ids` (-> actors.json), `language_ids` (-> languages.json).
*   **Required Fields**: `id`, `title`, `type` ('movie'), `poster_path`, `backdrop_path`, `sections` (Array).
*   **Optional Fields**: `imdb_rating`, `runtime`, `trailer_url`, `video_path`.
*   **Arrays**: `genre_ids`, `actor_ids`, `language_ids`, `sections`.
*   **Validation Rules**: `id` must start with `mov_`. `sections` array must not be empty.
*   **Future API**: `GET /api/v1/content/movies`
*   **Example Record**:
```json
{
  "id": "mov_001",
  "title": "Pathaan",
  "type": "movie",
  "overview": "An Indian spy races against time...",
  "release_year": 2023,
  "runtime": 146,
  "imdb_rating": 5.9,
  "poster_path": "../../assets/images/movies/pathaan-poster.jpg",
  "backdrop_path": "../../assets/images/movies/pathaan-bg.jpg",
  "genre_ids": ["gen_001", "gen_004"],
  "actor_ids": ["act_012", "act_045"],
  "sections": ["hero-banner", "trending-india", "bollywood"]
}
```

### 1.2 `series.json`
*   **Purpose**: Stores metadata for Web Series (Show level).
*   **Primary Key**: `id` (String, e.g., `ser_001`)
*   **Relationships**: Same as movies. Contains nested episodes.
*   **Required Fields**: `id`, `title`, `type` ('series'), `seasons` (Number).
*   **Nested Objects**: `episodes` (Array of Episode objects).
*   **Future API**: `GET /api/v1/content/series`
*   **Example Record**:
```json
{
  "id": "ser_001",
  "title": "The Family Man",
  "type": "series",
  "seasons": 2,
  "genre_ids": ["gen_001", "gen_012"],
  "sections": ["top10-india", "amazon-originals"],
  "episodes": [
    {
      "episode_id": "ep_001",
      "season_number": 1,
      "episode_number": 1,
      "title": "The Family Man",
      "runtime": 45,
      "video_path": "../../assets/videos/series/famman_s1e1.mp4"
    }
  ]
}
```

---

## 2. Relational Entities

### 2.1 `actors.json`
*   **Purpose**: Stores profile data for Cast and Crew.
*   **Primary Key**: `id` (String, e.g., `act_001`)
*   **Relationships**: Movies/Series reference this ID in their `actor_ids` array.
*   **Required Fields**: `id`, `name`, `profile_path`.
*   **Optional Fields**: `biography`, `date_of_birth`, `nationality`, `award_ids`.
*   **Future API**: `GET /api/v1/people/actors`

### 2.2 `genres.json`
*   **Purpose**: Stores global category definitions for dynamic filtering.
*   **Primary Key**: `id` (String, e.g., `gen_001`)
*   **Required Fields**: `id`, `name`.
*   **Future API**: `GET /api/v1/taxonomy/genres`
*   **Example Record**:
```json
{
  "id": "gen_001",
  "name": "Action"
}
```

### 2.3 `live-tv.json`
*   **Purpose**: Stores Electronic Program Guide (EPG) metadata for live streams.
*   **Primary Key**: `id` (String, e.g., `chn_001`)
*   **Required Fields**: `id`, `name`, `category`, `logo_url`, `stream_url`.
*   **Optional Fields**: `current_program`, `next_program`.
*   **Future API**: `GET /api/v1/live/channels`

---

## 3. Data Integrity & Validation

*   **Versioning**: All JSON structures are currently `v1.0`. Any schema changes require incrementing the version in the future REST endpoints (e.g., `/api/v2/movies`).
*   **Null Safety**: The frontend rendering engine (`api-service.js` and `engine.js`) enforces strict fallback logic. If `poster_path` is null, a placeholder is injected. If `actor_ids` is missing, it defaults to `[]`. The UI will never crash due to a missing optional field.
