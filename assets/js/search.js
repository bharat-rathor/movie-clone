const Search = {
    timer: null,
    
    init: () => {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                clearTimeout(Search.timer);
                Search.timer = setTimeout(() => {
                    Search.performSearch(e.target.value);
                }, 500);
            });
        }
    },

    performSearch: async (query) => {
        const resultsContainer = document.getElementById('search-results');
        if (!resultsContainer) return;
        
        if (!query || query.length < 2) {
            resultsContainer.innerHTML = '';
            return;
        }

        try {
            const data = await fetchTMDB(`/search/multi?query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`);
            if (data && data.results) {
                const results = data.results.filter(item => item.poster_path || item.profile_path);
                
                if (results.length === 0) {
                    resultsContainer.innerHTML = '<div style="grid-column: 1/-1; text-align:center; color: #888;">No results found.</div>';
                    return;
                }
                
                const html = results.map(item => {
                    if (item.media_type === 'person') return ''; // Skip people for now to keep UI simple
                    return `
                        <div class="movie-card" onclick="App.openMovieDetails(${item.id}, '${item.media_type}')" style="aspect-ratio:2/3; position:relative; overflow:hidden; border-radius:8px; cursor:pointer;">
                            <img src="${API.IMAGE_W500}${item.poster_path}" style="width:100%; height:100%; object-fit:cover;" class="skeleton">
                            <div style="position:absolute; bottom:0; left:0; width:100%; padding:10px; background:linear-gradient(transparent, rgba(0,0,0,0.9));">
                                <h4 style="font-size:14px; margin:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.title || item.name}</h4>
                            </div>
                        </div>
                    `;
                }).join('');
                
                resultsContainer.innerHTML = html;
            }
        } catch (e) {
            console.error("Search error", e);
        }
    }
};
