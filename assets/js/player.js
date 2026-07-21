const Player = {
    openTrailer: async (id, type) => {
        const modal = document.getElementById('player-modal');
        const iframe = document.getElementById('player-iframe');
        if (!modal || !iframe) return;

        try {
            const data = await fetchTMDB(`/${type}/${id}/videos?language=en-US`);
            if (data && data.results && data.results.length > 0) {
                // Find a trailer
                const trailer = data.results.find(v => v.type === 'Trailer' && v.site === 'YouTube') || data.results[0];
                if (trailer) {
                    iframe.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0&showinfo=0&modestbranding=1`;
                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                } else {
                    UI.showToast("Trailer not available", "info");
                }
            } else {
                UI.showToast("Trailer not available", "info");
            }
        } catch (e) {
            console.error("Error fetching trailer", e);
            UI.showToast("Error loading trailer", "info");
        }
    },

    closeTrailer: () => {
        const modal = document.getElementById('player-modal');
        const iframe = document.getElementById('player-iframe');
        if (modal) {
            modal.classList.remove('active');
            if (iframe) iframe.src = '';
            document.body.style.overflow = '';
        }
    }
};
