const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '../data/json');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

// ─── UTILITIES ─────────────────────────────────────────────
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max) => (Math.random() * (max - min) + min).toFixed(1);
const randArr = (arr, num) => [...arr].sort(() => 0.5 - Math.random()).slice(0, num);
const randItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pad = (num, size) => ('000000000' + num).substr(-size);

// ─── DATA POOLS (INDIAN CONTEXT) ───────────────────────────
const indianLanguages = ["Hindi", "Gujarati", "Tamil", "Telugu", "Kannada", "Malayalam", "Marathi", "Punjabi", "Bengali", "Odia", "Assamese", "Urdu", "Bhojpuri", "English", "Konkani"];
const genreNames = ["Action", "Adventure", "Comedy", "Crime", "Thriller", "Mystery", "Drama", "Romance", "Fantasy", "Animation", "Sci-Fi", "Historical", "Biography", "Family", "War", "Sports", "Music", "Documentary", "Horror", "Masala", "Mythological"];
const studioNames = ["Yash Raj Films", "Dharma Productions", "Red Chillies Entertainment", "T-Series", "Eros International", "Balaji Motion Pictures", "Viacom18 Studios", "Lyca Productions", "Sun Pictures", "Geetha Arts", "Hombale Films", "Zee Studios", "Reliance Entertainment"];
const firstNames = ["Aarav", "Vihaan", "Aditya", "Arjun", "Sai", "Ayaan", "Krishna", "Ishaan", "Shaurya", "Atharva", "Aadhya", "Diya", "Kavya", "Sanya", "Isha", "Neha", "Riya", "Ananya", "Meera", "Pooja", "Raj", "Rahul", "Vijay", "Surya", "Yash", "Ram", "Prabhas", "Allu", "NTR"];
const lastNames = ["Sharma", "Verma", "Gupta", "Patel", "Singh", "Kumar", "Rao", "Reddy", "Nair", "Menon", "Bhatt", "Chauhan", "Iyer", "Deshmukh", "Joshi", "Kapoor", "Khan", "Bachchan", "Roshan", "Chopra", "Daggubati", "Konidela"];
const collectionNames = ["Republic Day", "Independence Day", "Holi", "Diwali", "Navratri", "Ganesh Chaturthi", "Raksha Bandhan", "Janmashtami", "Mahashivratri", "Durga Puja", "Christmas", "Eid", "New Year", "Onam", "Pongal", "Baisakhi", "Family Entertainment", "Weekend Binge", "Late Night Thrillers"];
const sectionsPool = ["hero-banner", "trending-india", "top10-india", "popular", "new-releases", "recently-added", "coming-soon", "award-winners", "top-imdb", "editors-choice", "bollywood", "south-indian", "hindi", "tamil", "telugu", "action", "festival-diwali", "recommended", "featured", "weekend-binge"];
const platforms = ["Netflix", "Prime Video", "JioHotstar", "Sony LIV", "ZEE5", "Sun NXT", "Aha", "StreamFlix"];
const qualities = ["4K", "FHD", "HD", "SD"];
const badgesPool = ["Trending", "Top Rated", "Popular", "Latest", "New Release", "Coming Soon", "Editor's Choice", "IMDb Top", "Award Winner", "Premium", "4K", "HDR", "Dolby Vision", "Dolby Atmos", "Exclusive"];
const awardNames = ["National Film Award", "Filmfare Award", "IIFA", "Zee Cine Award", "SIIMA", "Nandi Award", "State Film Award", "Screen Award"];

const generateName = () => `${randItem(firstNames)} ${randItem(lastNames)}`;
const generateSlug = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// ─── GENERATE BASE RELATIONAL DATA ──────────────────────────

const generateLanguages = () => indianLanguages.map((l, i) => ({ id: `lang_${pad(i+1,3)}`, name: l, code: l.substring(0,2).toLowerCase() }));
const generateGenres = () => genreNames.map((g, i) => ({ id: `gen_${pad(i+1,3)}`, name: g, slug: generateSlug(g) }));
const generateStudios = (count) => Array.from({length: count}).map((_, i) => ({ id: `std_${pad(i+1,3)}`, name: studioNames[i % studioNames.length] + (i >= studioNames.length ? ` ${i}` : ''), founded: randInt(1950, 2010), headquarter: "Mumbai" }));
const generatePeople = (prefix, count) => Array.from({length: count}).map((_, i) => ({
    id: `${prefix}_${pad(i+1,3)}`,
    name: generateName(),
    image: `assets/images/${prefix}s/${prefix}-${pad(i+1,3)}.webp`,
    biography: `Biography of this famous Indian ${prefix}. Born in ${randItem(["Mumbai", "Chennai", "Hyderabad", "Delhi", "Bangalore"])}.`,
    birth_date: `${randInt(1960, 2000)}-0${randInt(1,9)}-1${randInt(0,9)}`,
    nationality: "Indian"
}));
const generateCollections = () => collectionNames.map((c, i) => ({ id: `col_${pad(i+1,3)}`, name: c, slug: generateSlug(c) }));
const generateAwards = () => awardNames.map((a, i) => ({ id: `awd_${pad(i+1,3)}`, name: a, category: randItem(["Best Film", "Best Actor", "Best Director"]) }));

const languages = generateLanguages();
const genres = generateGenres();
const studios = generateStudios(100);
const actors = generatePeople('actor', 500);
const directors = generatePeople('director', 200);
const writers = generatePeople('writer', 150);
const producers = generatePeople('producer', 100);
const collections = generateCollections();
const awards = generateAwards();

const getIds = (arr, num) => randArr(arr, num).map(x => x.id);

// ─── GENERATE CONTENT ──────────────────────────────────────

const generateMovies = (count) => {
    return Array.from({length: count}).map((_, i) => {
        const id = `mov_${pad(i+1,3)}`;
        const title = `Indian Blockbuster ${i+1}`;
        const year = randInt(2000, 2026);
        return {
            id,
            type: "movie",
            title,
            original_title: title,
            slug: generateSlug(title),
            overview: `A spectacular Indian story filled with drama, action, and emotion. Movie ${i+1} follows the incredible journey of the protagonist.`,
            short_description: `An epic Indian tale of love and revenge.`,
            poster: `assets/images/posters/${id}.webp`,
            backdrop: `assets/images/backdrops/${id}.webp`,
            thumbnail: `assets/images/thumbnails/${id}.webp`,
            logo: `assets/images/logos/${id}.webp`,
            trailer_path: `assets/videos/trailers/${id}-trailer.mp4`,
            video_path: `assets/videos/movies/${id}.mp4`,
            duration: `${randInt(90, 180)} min`,
            imdb_rating: randFloat(5.0, 9.5),
            user_rating: randInt(60, 99),
            votes: randInt(1000, 500000),
            release_date: `${year}-0${randInt(1,9)}-1${randInt(0,9)}`,
            release_year: year,
            runtime: randInt(90, 180),
            country: "India",
            language_ids: getIds(languages, randInt(1, 3)),
            genre_ids: getIds(genres, randInt(1, 3)),
            actor_ids: getIds(actors, randInt(3, 8)),
            director_id: randItem(directors).id,
            writer_ids: getIds(writers, randInt(1, 2)),
            producer_ids: getIds(producers, randInt(1, 2)),
            studio_id: randItem(studios).id,
            collection_ids: getIds(collections, randInt(0, 2)),
            award_ids: getIds(awards, randInt(0, 3)),
            subtitle_ids: getIds(languages, randInt(2, 5)),
            audio_language_ids: getIds(languages, randInt(1, 4)),
            keywords: ["bollywood", "action", "romance", "superhit"],
            streaming_quality: randItem(qualities),
            hdr: Math.random() > 0.5,
            dolby_atmos: Math.random() > 0.5,
            dolby_vision: Math.random() > 0.5,
            age_rating: randItem(["U", "U/A 7+", "U/A 13+", "U/A 16+", "A"]),
            premium: Math.random() > 0.6,
            free: Math.random() > 0.8,
            featured: Math.random() > 0.8,
            trending: Math.random() > 0.7,
            popular: Math.random() > 0.6,
            top_rated: Math.random() > 0.8,
            recommended: Math.random() > 0.5,
            coming_soon: Math.random() > 0.9,
            editors_choice: Math.random() > 0.8,
            top_10: Math.random() > 0.9,
            continue_watching: Math.random() > 0.5,
            watch_progress: randInt(0, 100),
            view_count: randInt(10000, 5000000),
            like_count: randInt(1000, 500000),
            share_count: randInt(100, 50000),
            bookmark_count: randInt(500, 100000),
            sections: randArr(sectionsPool, randInt(3, 7)),
            badges: randArr(badgesPool, randInt(1, 3))
        };
    });
};

const generateSeries = (count) => {
    return Array.from({length: count}).map((_, i) => {
        const id = `ser_${pad(i+1,3)}`;
        const title = `Indian Web Series ${i+1}`;
        return {
            id,
            type: "series",
            title,
            original_title: title,
            slug: generateSlug(title),
            overview: `A gripping Indian web series exploring the dark underbelly of power.`,
            short_description: `Thrilling Indian original series.`,
            poster: `assets/images/posters/${id}.webp`,
            backdrop: `assets/images/backdrops/${id}.webp`,
            thumbnail: `assets/images/thumbnails/${id}.webp`,
            logo: `assets/images/logos/${id}.webp`,
            trailer_path: `assets/videos/trailers/${id}-trailer.mp4`,
            imdb_rating: randFloat(6.0, 9.8),
            seasons: randInt(1, 5),
            release_year: randInt(2015, 2026),
            language_ids: getIds(languages, randInt(1, 3)),
            genre_ids: getIds(genres, randInt(1, 3)),
            actor_ids: getIds(actors, randInt(4, 10)),
            director_id: randItem(directors).id,
            studio_id: randItem(studios).id,
            streaming_quality: randItem(qualities),
            age_rating: randItem(["U/A 13+", "U/A 16+", "A"]),
            premium: true,
            sections: randArr(sectionsPool, randInt(3, 7)),
            badges: randArr(badgesPool, randInt(1, 3))
        };
    });
};

const generateEpisodes = (seriesList, totalEps) => {
    const episodes = [];
    let count = 0;
    for (const ser of seriesList) {
        for (let s = 1; s <= ser.seasons; s++) {
            const epsCount = randInt(5, 12);
            for (let e = 1; e <= epsCount; e++) {
                if (count >= totalEps) return episodes;
                const id = `ep_${pad(count+1, 4)}`;
                episodes.push({
                    id,
                    series_id: ser.id,
                    season: s,
                    episode_number: e,
                    title: `Episode ${e}: The Beginning`,
                    overview: `Episode ${e} overview details.`,
                    thumbnail: `assets/images/episodes/${id}.webp`,
                    video_path: `assets/videos/episodes/${id}.mp4`,
                    runtime: randInt(30, 60),
                    imdb_rating: randFloat(6.0, 9.5)
                });
                count++;
            }
        }
    }
    return episodes;
};

const generateLiveTV = (count) => Array.from({length: count}).map((_, i) => ({
    id: `tv_${pad(i+1,3)}`,
    title: `Channel ${i+1} HD`,
    category: randItem(["News", "Sports", "Movies", "Music", "Kids", "Devotional"]),
    language_id: randItem(languages).id,
    logo: `assets/images/logos/tv-${pad(i+1,3)}.webp`,
    stream_url: `assets/videos/livetv/tv-${pad(i+1,3)}.m3u8`,
    is_live: true,
    sections: randArr(["live-tv-collection", "hero-banner", "popular"], 2)
}));

const generateSports = (count) => Array.from({length: count}).map((_, i) => ({
    id: `spo_${pad(i+1,3)}`,
    title: `Match ${i+1}: India vs Opponent`,
    category: randItem(["IPL", "ICC Cricket", "Kabaddi", "Football", "Hockey"]),
    thumbnail: `assets/images/sports/spo-${pad(i+1,3)}.webp`,
    video_path: `assets/videos/sports/spo-${pad(i+1,3)}.mp4`,
    status: Math.random() > 0.5 ? "LIVE" : "HIGHLIGHTS",
    date: new Date().toISOString(),
    sections: randArr(["sports-collection", "trending-india"], 2)
}));

const generateReviews = (count) => Array.from({length: count}).map((_, i) => ({
    id: `rev_${pad(i+1,3)}`,
    user: `User ${generateName()}`,
    avatar: `assets/images/users/user-${pad(i+1,3)}.webp`,
    rating: randInt(1, 5),
    comment: "This is a great watch! Highly recommended.",
    date: new Date().toISOString(),
    likes: randInt(0, 500)
}));

console.log("Generating 1000 Movies...");
const movies = generateMovies(1000);
console.log("Generating 300 Series...");
const series = generateSeries(300);
console.log("Generating 5000 Episodes...");
const episodes = generateEpisodes(series, 5000);

const liveTv = generateLiveTV(300);
const sports = generateSports(150);
const anime = generateMovies(100).map(a => ({...a, type: 'anime', sections: ['anime-collection', 'trending-india']}));
const kids = generateMovies(100).map(a => ({...a, type: 'kids', age_rating: 'U', sections: ['kids-collection']}));
const reviews = generateReviews(500);

// Stub generations for requested arrays that don't need complex mocking right now
const generateStubs = (prefix, count) => Array.from({length: count}).map((_, i) => ({ id: `${prefix}_${pad(i+1,3)}`, title: `${prefix} title ${i+1}` }));
const news = generateStubs('news', 300);
const blog = generateStubs('blog', 100);

const save = (name, data) => fs.writeFileSync(path.join(outDir, name), JSON.stringify(data, null, 2));

console.log("Saving JSON files to disk...");
save('languages.json', languages);
save('genres.json', genres);
save('studios.json', studios);
save('actors.json', actors);
save('directors.json', directors);
save('writers.json', writers);
save('producers.json', producers);
save('collections.json', collections);
save('awards.json', awards);

save('movies.json', movies);
save('series.json', series);
save('episodes.json', episodes);
save('live-tv.json', liveTv);
save('sports.json', sports);
save('anime.json', anime);
save('kids.json', kids);
save('reviews.json', reviews);
save('news.json', news);
save('blog.json', blog);

console.log("Indian OTT Enterprise Content Library generated successfully.");
