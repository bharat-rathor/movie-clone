const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '../data/json');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

// ─── UTILITIES ─────────────────────────────────────────────
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max) => (Math.random() * (max - min) + min).toFixed(1);
const randArr = (arr, num) => {
    if (num <= 0) return [];
    return [...arr].sort(() => 0.5 - Math.random()).slice(0, num);
};
const randItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pad = (num, size) => ('000000000' + num).substr(-size);
const getIds = (arr, num) => randArr(arr, num).map(x => x.id);

// ─── DATA POOLS ────────────────────────────────────────────
const indianLanguages = ["Hindi", "Gujarati", "Tamil", "Telugu", "Kannada", "Malayalam", "Marathi", "Punjabi", "Bengali", "Odia", "Assamese", "Urdu", "Bhojpuri", "English", "Konkani"];
const genreNames = ["Action", "Comedy", "Romance", "Crime", "Thriller", "Mystery", "Drama", "Adventure", "Fantasy", "Science Fiction", "Biography", "History", "War", "Sports", "Kids", "Animation", "Reality Show", "Stand-up Comedy", "Documentary", "Mythology", "Devotional"];
const studioNames = ["Yash Raj Films", "Dharma Productions", "Red Chillies Entertainment", "T-Series", "Eros International", "Balaji Motion Pictures", "Viacom18 Studios", "Lyca Productions", "Sun Pictures", "Geetha Arts", "Hombale Films", "Zee Studios", "Reliance Entertainment"];
const firstNames = ["Aarav", "Vihaan", "Aditya", "Arjun", "Sai", "Ayaan", "Krishna", "Ishaan", "Shaurya", "Atharva", "Aadhya", "Diya", "Kavya", "Sanya", "Isha", "Neha", "Riya", "Ananya", "Meera", "Pooja", "Raj", "Rahul", "Vijay", "Surya", "Yash", "Ram", "Prabhas", "Allu", "NTR"];
const lastNames = ["Sharma", "Verma", "Gupta", "Patel", "Singh", "Kumar", "Rao", "Reddy", "Nair", "Menon", "Bhatt", "Chauhan", "Iyer", "Deshmukh", "Joshi", "Kapoor", "Khan", "Bachchan", "Roshan", "Chopra", "Daggubati", "Konidela"];
const collectionNames = ["Republic Day", "Independence Day", "Holi", "Diwali", "Navratri", "Ganesh Chaturthi", "Raksha Bandhan", "Janmashtami", "Mahashivratri", "Durga Puja", "Christmas", "Eid", "New Year", "Onam", "Pongal", "Baisakhi", "Family Entertainment", "Weekend Binge", "Late Night Thrillers"];
const sectionsPool = ["hero-banner", "trending-india", "top10-india", "recommended", "popular", "latest", "bollywood", "hindi", "action", "festival-diwali", "family", "editor-choice", "new-releases", "top-rated"];
const qualities = ["4K", "FHD", "HD", "SD"];
const awardNames = ["National Film Award", "Filmfare Award", "IIFA", "Zee Cine Award", "SIIMA", "Nandi Award", "State Film Award", "Screen Award"];
const countryNames = ["India", "USA", "UK", "Canada", "Australia", "UAE", "Singapore"];

const generateName = () => `${randItem(firstNames)} ${randItem(lastNames)}`;
const generateSlug = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// ─── 1. BASE RELATIONAL DATA ──────────────────────────────

const languages = indianLanguages.map((l, i) => ({ id: `lang_${pad(i+1,3)}`, name: l, code: l.substring(0,2).toLowerCase() }));
const audioLanguages = [...languages]; // Same pool
const subtitles = [...languages]; // Same pool

const genres = genreNames.map((g, i) => ({ id: `gen_${pad(i+1,3)}`, name: g, slug: generateSlug(g) }));
const countries = countryNames.map((c, i) => ({ id: `cou_${pad(i+1,3)}`, name: c, code: c.substring(0,2).toUpperCase() }));

const studios = Array.from({length: 100}).map((_, i) => ({ id: `std_${pad(i+1,3)}`, name: studioNames[i % studioNames.length] + (i >= studioNames.length ? ` ${i}` : ''), logo: `assets/images/studios/studio-${pad(i+1,3)}.webp` }));

const generatePeople = (prefix, count) => Array.from({length: count}).map((_, i) => ({
    id: `${prefix}_${pad(i+1,3)}`,
    name: generateName(),
    image: `assets/images/${prefix}s/${prefix}-${pad(i+1,3)}.webp`,
    biography: `Detailed biography of this prominent Indian ${prefix}. Known for defining cinema in their era.`,
    birth_date: `${randInt(1960, 2000)}-0${randInt(1,9)}-1${randInt(0,9)}`,
    nationality: "Indian"
}));

const actors = generatePeople('actor', 500);
const directors = generatePeople('director', 200);
const writers = generatePeople('writer', 150);
const producers = generatePeople('producer', 100);

const collections = collectionNames.map((c, i) => ({ id: `col_${pad(i+1,3)}`, name: c, slug: generateSlug(c), image: `assets/images/collections/col-${pad(i+1,3)}.webp` }));
const awards = awardNames.map((a, i) => ({ id: `awd_${pad(i+1,3)}`, name: a, category: randItem(["Best Film", "Best Actor", "Best Director", "Best Music"]) }));

const videos = Array.from({length: 2000}).map((_, i) => ({ id: `vid_${pad(i+1,4)}`, title: `Full Video ${i+1}`, type: "Feature", path: `assets/videos/movies/movie-${pad(i+1,4)}.mp4`, resolution: randItem(qualities) }));
const trailers = Array.from({length: 1500}).map((_, i) => ({ id: `trl_${pad(i+1,4)}`, title: `Official Trailer ${i+1}`, path: `assets/videos/trailers/trailer-${pad(i+1,4)}.mp4` }));

// ─── 2. GENERATE MOVIES ────────────────────────────────────

const generateMovies = (count, startIndex=1) => Array.from({length: count}).map((_, i) => {
    const idx = startIndex + i;
    const id = `mov_${pad(idx, 4)}`;
    const title = `Indian Blockbuster ${idx}`;
    const year = randInt(2000, 2026);
    return {
        id,
        slug: generateSlug(title),
        title,
        original_title: title,
        description: `An epic Indian tale spanning generations. Movie ${idx} follows the incredible journey of a protagonist dealing with complex themes.`,
        short_description: `An epic Indian tale of love and revenge.`,
        poster_path: `assets/images/posters/movie-${pad(idx,3)}.webp`,
        backdrop_path: `assets/images/backdrops/movie-${pad(idx,3)}.webp`,
        thumbnail_path: `assets/images/thumbnails/movie-${pad(idx,3)}.webp`,
        logo_path: `assets/images/logos/movie-${pad(idx,3)}.webp`,
        trailer_id: randItem(trailers).id,
        video_id: randItem(videos).id,
        runtime: randInt(90, 180),
        imdb_rating: parseFloat(randFloat(5.0, 9.5)),
        user_rating: randInt(60, 99),
        release_date: `${year}-0${randInt(1,9)}-1${randInt(0,9)}`,
        release_year: year,
        country_id: randItem(countries).id,
        language_ids: getIds(languages, randInt(1, 3)),
        genre_ids: getIds(genres, randInt(1, 3)),
        actor_ids: getIds(actors, randInt(3, 8)),
        director_id: randItem(directors).id,
        writer_ids: getIds(writers, randInt(1, 2)),
        producer_ids: getIds(producers, randInt(1, 2)),
        studio_id: randItem(studios).id,
        collection_ids: getIds(collections, randInt(0, 2)),
        award_ids: getIds(awards, randInt(0, 3)),
        subtitle_ids: getIds(subtitles, randInt(2, 5)),
        audio_language_ids: getIds(audioLanguages, randInt(1, 4)),
        quality: randItem(qualities),
        resolution: "3840x2160",
        hdr: Math.random() > 0.5,
        dolby_vision: Math.random() > 0.5,
        dolby_atmos: Math.random() > 0.5,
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
        view_count: randInt(10000, 5000000),
        like_count: randInt(1000, 500000),
        share_count: randInt(100, 50000),
        bookmark_count: randInt(500, 100000),
        search_keywords: ["bollywood", "superhit", "drama", "action"],
        tags: ["blockbuster", "emotional"],
        sections: randArr(sectionsPool, randInt(3, 7))
    };
});

// ─── 3. GENERATE SERIES, SEASONS, EPISODES ─────────────────

const seriesArray = [];
const seasonsArray = [];
const episodesArray = [];
let seasonCount = 0;
let epCount = 0;

const totalSeries = 300;
const targetEpisodes = 5000;
const avgEpsPerSeries = Math.floor(targetEpisodes / totalSeries); // approx 16 eps per series (e.g. 2 seasons of 8)

for (let i = 1; i <= totalSeries; i++) {
    const sId = `ser_${pad(i,3)}`;
    const seasonsAmt = randInt(1, 4);
    const ssnIds = [];
    
    for (let s = 1; s <= seasonsAmt; s++) {
        seasonCount++;
        const ssnId = `ssn_${pad(seasonCount, 4)}`;
        ssnIds.push(ssnId);
        
        const epsAmt = randInt(5, 12);
        const epIds = [];
        for (let e = 1; e <= epsAmt; e++) {
            epCount++;
            const epId = `ep_${pad(epCount, 4)}`;
            epIds.push(epId);
            
            episodesArray.push({
                id: epId,
                season_id: ssnId,
                series_id: sId,
                episode_number: e,
                title: `Episode ${e}`,
                overview: `Detailed overview of episode ${e}.`,
                thumbnail_path: `assets/images/thumbnails/episode-${pad(epCount, 4)}.webp`,
                video_id: randItem(videos).id,
                runtime: randInt(30, 60),
                imdb_rating: parseFloat(randFloat(6.0, 9.5))
            });
            if (epCount >= targetEpisodes) break;
        }
        
        seasonsArray.push({
            id: ssnId,
            series_id: sId,
            season_number: s,
            title: `Season ${s}`,
            episode_ids: epIds,
            release_year: randInt(2015, 2026),
            trailer_id: randItem(trailers).id
        });
        if (epCount >= targetEpisodes) break;
    }

    seriesArray.push({
        id: sId,
        slug: generateSlug(`Indian Web Series ${i}`),
        title: `Indian Web Series ${i}`,
        original_title: `Indian Web Series ${i}`,
        description: `A gripping Indian web series exploring deep narratives.`,
        short_description: `Thrilling Indian original series.`,
        poster_path: `assets/images/posters/series-${pad(i,3)}.webp`,
        backdrop_path: `assets/images/backdrops/series-${pad(i,3)}.webp`,
        thumbnail_path: `assets/images/thumbnails/series-${pad(i,3)}.webp`,
        logo_path: `assets/images/logos/series-${pad(i,3)}.webp`,
        trailer_id: randItem(trailers).id,
        imdb_rating: parseFloat(randFloat(6.0, 9.8)),
        user_rating: randInt(60, 99),
        release_year: randInt(2015, 2026),
        country_id: randItem(countries).id,
        language_ids: getIds(languages, randInt(1, 3)),
        genre_ids: getIds(genres, randInt(1, 3)),
        actor_ids: getIds(actors, randInt(4, 10)),
        director_id: randItem(directors).id,
        writer_ids: getIds(writers, randInt(1, 2)),
        producer_ids: getIds(producers, randInt(1, 2)),
        studio_id: randItem(studios).id,
        season_ids: ssnIds,
        quality: randItem(qualities),
        hdr: Math.random() > 0.5,
        dolby_vision: Math.random() > 0.5,
        dolby_atmos: Math.random() > 0.5,
        age_rating: randItem(["U/A 13+", "U/A 16+", "A"]),
        premium: true,
        free: false,
        sections: randArr(sectionsPool, randInt(3, 7)),
        tags: ["web-series", "binge-watch"]
    });
}

// ─── 4. LIVE TV, SPORTS, ANIME, KIDS ───────────────────────

const liveTv = Array.from({length: 300}).map((_, i) => ({
    id: `tv_${pad(i+1,3)}`,
    title: `Channel ${i+1} HD`,
    category: randItem(["News", "Sports", "Movies", "Music", "Kids", "Devotional"]),
    language_id: randItem(languages).id,
    logo_path: `assets/images/logos/tv-${pad(i+1,3)}.webp`,
    stream_url: `assets/videos/livetv/tv-${pad(i+1,3)}.m3u8`,
    is_live: true,
    sections: ["live-tv"]
}));

const sports = Array.from({length: 150}).map((_, i) => ({
    id: `spo_${pad(i+1,3)}`,
    title: `Match ${i+1}: India vs Opponent`,
    category: randItem(["IPL", "ICC Cricket", "Kabaddi", "Football", "Hockey"]),
    thumbnail_path: `assets/images/thumbnails/sports-${pad(i+1,3)}.webp`,
    video_id: randItem(videos).id,
    status: Math.random() > 0.5 ? "LIVE" : "HIGHLIGHTS",
    date: new Date().toISOString(),
    sections: ["sports", "trending-india"]
}));

const anime = generateMovies(100, 1000).map(a => ({...a, id: a.id.replace('mov', 'ani'), sections: ['anime', 'trending-india']}));
const kids = generateMovies(150, 1100).map(k => ({...k, id: k.id.replace('mov', 'kid'), age_rating: 'U', sections: ['kids', 'family']}));

// ─── 5. GENERATE STUBS (State, Config, User Data) ──────────

const generateStubs = (count, nameKey = 'title') => Array.from({length: count}).map((_, i) => ({ id: `stub_${pad(i+1,3)}`, [nameKey]: `Record ${i+1}` }));

const reviews = Array.from({length: 500}).map((_, i) => ({
    id: `rev_${pad(i+1,3)}`,
    user_id: `usr_${pad(randInt(1, 100),3)}`,
    movie_id: randItem(generateMovies(10)).id, // just random mock
    rating: randInt(1, 5),
    comment: "This is a great watch! Highly recommended.",
    date: new Date().toISOString()
}));

const users = generateStubs(100, 'name');
const profiles = generateStubs(100, 'profile_name');
const plans = [ {id: 'plan_1', title: 'Mobile', price: 149}, {id: 'plan_2', title: 'Premium', price: 999} ];

const stubsList = [
    'hero-slider.json', 'featured.json', 'trending.json', 'top-rated.json', 
    'recommended.json', 'latest.json', 'coming-soon.json', 'continue-watching.json', 
    'watch-history.json', 'watchlist.json', 'favorites.json', 'downloads.json', 
    'notifications.json', 'search.json', 'news.json', 'blogs.json'
];

// ─── 6. WRITE FILES ────────────────────────────────────────

const save = (name, data) => fs.writeFileSync(path.join(outDir, name), JSON.stringify(data, null, 2));

console.log("Saving relational metadata...");
save('languages.json', languages);
save('audio-languages.json', audioLanguages);
save('subtitles.json', subtitles);
save('genres.json', genres);
save('countries.json', countries);
save('studios.json', studios);
save('actors.json', actors);
save('directors.json', directors);
save('writers.json', writers);
save('producers.json', producers);
save('collections.json', collections);
save('awards.json', awards);
save('videos.json', videos);
save('trailers.json', trailers);

console.log("Saving primary content catalogs...");
save('movies.json', generateMovies(1000));
save('series.json', seriesArray);
save('seasons.json', seasonsArray);
save('episodes.json', episodesArray);
save('live-tv.json', liveTv);
save('sports.json', sports);
save('anime.json', anime);
save('kids.json', kids);

console.log("Saving user & config catalogs...");
save('reviews.json', reviews);
save('users.json', users);
save('profiles.json', profiles);
save('subscription-plans.json', plans);

console.log("Saving UI stubs...");
stubsList.forEach(file => save(file, generateStubs(50)));

console.log("COMPLETE ENTERPRISE-LEVEL DUMMY DATASET GENERATED SUCCESSFULLY.");
