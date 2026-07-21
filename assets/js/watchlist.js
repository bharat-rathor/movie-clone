const Watchlist = {
    render: () => {
        const container = document.getElementById('watchlist-items');
        if (!container) return;

        const watchlist = Storage.getWatchlist();
        
        if (watchlist.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding: 40px 0; color: #888;">
                    <i class="fas fa-bookmark" style="font-size: 48px; margin-bottom: 16px; opacity: 0.5;"></i>
                    <p>Your watchlist is empty.</p>
                </div>
            `;
            return;
        }

        const html = watchlist.map(movie => `
            <div style="display: flex; gap: 16px; margin-bottom: 16px; background: rgba(255,255,255,0.05); padding: 8px; border-radius: 8px;">
                <img src="${API.IMAGE_W500}${movie.poster_path}" style="width: 80px; height: 120px; object-fit: cover; border-radius: 4px;">
                <div style="flex: 1; display: flex; flex-direction: column; justify-content: center;">
                    <h4 style="margin: 0 0 8px; font-size: 16px;">${movie.title || movie.name}</h4>
                    <div style="display: flex; gap: 8px;">
                        <button onclick="App.openMovieDetails(${movie.id}, '${movie.title ? 'movie' : 'tv'}')" style="padding: 6px 12px; background: var(--text-primary); color: #000; border-radius: 4px; font-size: 12px; font-weight: 600;">View</button>
                        <button onclick="Watchlist.remove(${movie.id})" style="padding: 6px 12px; background: rgba(255,255,255,0.1); border-radius: 4px; font-size: 12px;"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    toggle: (movie) => {
        if (Storage.isInWatchlist(movie.id)) {
            Storage.removeFromWatchlist(movie.id);
            UI.showToast("Removed from Watchlist");
        } else {
            Storage.addToWatchlist(movie);
            UI.showToast("Added to Watchlist");
        }
        Watchlist.render();
        App.updateWatchlistBtn(movie.id);
    },
    
    remove: (id) => {
        Storage.removeFromWatchlist(id);
        UI.showToast("Removed from Watchlist");
        Watchlist.render();
    }
};
