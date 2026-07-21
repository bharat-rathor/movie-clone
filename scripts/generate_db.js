const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '../data/json');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randArr(arr, num) { return [...arr].sort(() => 0.5 - Math.random()).slice(0, num); }
function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ==========================================
// CORE DATA DICTIONARIES
// ==========================================
const baseMovies = ["Pushpa", "RRR", "KGF", "Kantara", "Leo", "Jawan", "Pathaan", "Animal", "Stree", "12th Fail", "Drishyam", "Brahmastra", "Singham", "Baahubali", "Dangal", "War", "Tiger 3", "Salaar", "Vikram", "Kaithi"];
const baseSeries = ["The Family Man", "Mirzapur", "Scam 1992", "Panchayat", "Aspirants", "Farzi", "Sacred Games", "Rocket Boys", "Special OPS", "Delhi Crime", "Kota Factory", "TVF Pitchers", "Asur", "Made in Heaven", "The Railway Men", "Gullak", "CID", "Crime Patrol", "Taarak Mehta"];
const baseAnime = ["Shinchan", "Doraemon", "Pokemon", "Naruto", "One Piece", "Dragon Ball", "Death Note", "Attack on Titan", "Demon Slayer", "Jujutsu Kaisen"];
const baseActors = ["Shah Rukh Khan", "Prabhas", "Allu Arjun", "Yash", "Ram Charan", "N.T.R.", "Vijay", "Ranbir Kapoor", "Salman Khan", "Hrithik Roshan", "Deepika Padukone", "Alia Bhatt", "Samantha", "Nayanthara", "Manoj Bajpayee", "Pankaj Tripathi", "Nawazuddin Siddiqui"];
const baseDirectors = ["S. S. Rajamouli", "Prashanth Neel", "Atlee", "Sandeep Reddy Vanga", "Siddharth Anand", "Lokesh Kanagaraj", "Rajkumar Hirani", "Nitesh Tiwari", "Anurag Kashyap", "Raj & DK"];
const baseStudios = ["Red Chillies Entertainment", "Hombale Films", "Lyca Productions", "Yash Raj Films", "Dharma Productions", "Geetha Arts", "Mythri Movie Makers", "T-Series", "Zee Studios", "Viacom18 Studios"];
const baseLangs = ["English", "Hindi", "Telugu", "Tamil", "Malayalam", "Kannada", "Marathi", "Bengali", "Punjabi", "Gujarati", "Bhojpuri", "Odia", "Urdu", "Assamese", "Spanish", "Korean", "Japanese", "French", "German", "Arabic"];
const baseGenres = ["Action", "Adventure", "Comedy", "Crime", "Drama", "Fantasy", "Sci-Fi", "Thriller", "Romance", "Animation", "Documentary", "Horror", "Mystery", "Family", "History", "Music", "War", "Western", "Biography", "Sport", "Kids"];
const ottPlatforms = ["Netflix", "Prime Video", "Disney+ Hotstar", "JioCinema", "Sony LIV", "ZEE5", "Aha"];

const videoTrailer = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4";
const videoMain = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

// ==========================================
// GENERATORS
// ==========================================

const languages = Array.from({length: 25}).map((_, i) => {
    const name = baseLangs[i] || `Language ${i}`;
    return { id: `lan_${i.toString().padStart(3, '0')}`, name, code: name.substring(0, 2).toLowerCase() };
});

const genres = Array.from({length: 50}).map((_, i) => {
    const name = baseGenres[i] || `Genre ${i}`;
    return { id: `gen_${i.toString().padStart(3, '0')}`, name };
});

const studios = Array.from({length: 50}).map((_, i) => {
    const name = baseStudios[i] || `Studio ${i}`;
    return { id: `stu_${i.toString().padStart(3, '0')}`, name };
});

const actors = Array.from({length: 300}).map((_, i) => {
    const name = baseActors[i] || `Actor Name ${i}`;
    return {
        id: `act_${i.toString().padStart(3, '0')}`,
        name: name,
        profile_path: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=500`,
        biography: `This is a detailed biography for ${name}. They have worked in numerous blockbuster films across different industries.`,
        date_of_birth: `${randInt(1960, 2000)}-0${randInt(1,9)}-1${randInt(0,9)}`,
        nationality: "Indian",
        award_ids: Array.from({length: randInt(0, 5)}).map(() => `awd_${randInt(1, 20)}`),
        popularity: randInt(50, 100)
    };
});

const directors = Array.from({length: 100}).map((_, i) => {
    const name = baseDirectors[i] || `Director Name ${i}`;
    return {
        id: `dir_${i.toString().padStart(3, '0')}`,
        name: name,
        profile_path: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
        biography: `Biography of director ${name}.`,
        award_ids: Array.from({length: randInt(0, 5)}).map(() => `awd_${randInt(1, 20)}`)
    };
});

const generateContent = (count, type, baseList) => {
    return Array.from({length: count}).map((_, i) => {
        const id = `${type === 'movie' ? 'mov' : 'ser'}_${i.toString().padStart(4, '0')}`;
        const title = baseList[i] || `${type === 'movie' ? 'Movie' : 'Series'} ${i}`;
        const year = randInt(2015, 2024);
        
        return {
            id,
            type,
            title,
            original_title: `${title} (Original)`,
            tagline: `The epic saga of ${title}`,
            overview: `Full story and description of ${title}. It is an amazing journey full of twists and turns.`,
            short_description: `Short summary of ${title}.`,
            poster_path: `https://picsum.photos/seed/${id}_p/400/600`,
            backdrop_path: `https://picsum.photos/seed/${id}_b/1280/720`,
            logo_path: `https://ui-avatars.com/api/?name=${encodeURIComponent(title)}&background=transparent&color=fff&size=200`,
            trailer_url: videoTrailer,
            video_url: videoMain,
            imdb_rating: (Math.random() * 4 + 5).toFixed(1),
            user_rating: randInt(60, 99),
            votes: randInt(1000, 500000),
            release_date: `${year}-0${randInt(1,9)}-1${randInt(0,9)}`,
            release_year: year.toString(),
            runtime: type === 'movie' ? randInt(90, 180) : null,
            seasons: type === 'series' ? randInt(1, 5) : null,
            episodes: type === 'series' ? randInt(8, 50) : null,
            age_rating: randItem(["U", "U/A 13+", "U/A 16+", "A 18+"]),
            genre_ids: randArr(genres.map(g => g.id), randInt(1, 3)),
            language_ids: randArr(languages.map(l => l.id), randInt(1, 3)),
            country: "India",
            director_ids: randArr(directors.map(d => d.id), 1),
            actor_ids: randArr(actors.map(a => a.id), randInt(3, 8)),
            studio_id: randItem(studios.map(s => s.id)),
            quality: randItem(["4K", "HD 1080p"]),
            view_count: randInt(50000, 1000000),
            like_count: randInt(5000, 100000),
            trending_score: randInt(1, 100),
            ott_platform: randItem(ottPlatforms),
            badges: randArr(["Premium", "Trending", "New"], randInt(0, 2))
        };
    });
};

const moviesList = generateContent(100, 'movie', baseMovies);
const seriesList = generateContent(100, 'series', baseSeries);

// Generate Live TV
const liveTvList = Array.from({length: 100}).map((_, i) => ({
    id: `tv_${i.toString().padStart(3, '0')}`,
    name: `Live Channel ${i}`,
    logo_url: `https://ui-avatars.com/api/?name=CH${i}&background=random`,
    current_program: `Live News / Match ${i}`,
    category: randItem(["News", "Sports", "Movies", "Kids", "Music"]),
    stream_url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
}));

const write = (name, data) => fs.writeFileSync(path.join(outDir, `${name}.json`), JSON.stringify(data, null, 2));

write('movies', moviesList);
write('series', seriesList);
write('actors', actors);
write('directors', directors);
write('studios', studios);
write('genres', genres);
write('languages', languages);
write('live-tv', liveTvList);

// Create empty stubs for the rest so they exist
['reviews', 'collections', 'news', 'blogs', 'sports'].forEach(name => write(name, []));

console.log('Successfully generated complete OTT Production Database.');
