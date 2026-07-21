export const storage = {
  getWatchlist() {
    return JSON.parse(localStorage.getItem('sf_watchlist') || '[]');
  },

  isInWatchlist(id) {
    const list = this.getWatchlist();
    return list.some(item => String(item.id) === String(id));
  },

  toggleWatchlist(movie) {
    let list = this.getWatchlist();
    const existsIndex = list.findIndex(item => String(item.id) === String(movie.id));
    
    if (existsIndex > -1) {
      list.splice(existsIndex, 1);
    } else {
      list.push(movie);
    }
    localStorage.setItem('sf_watchlist', JSON.stringify(list));
    return existsIndex === -1; // true if added, false if removed
  },

  getContinueWatching() {
    return JSON.parse(localStorage.getItem('sf_continue_watching') || '[]');
  },

  addToContinueWatching(movie) {
    let list = this.getContinueWatching();
    list = list.filter(item => String(item.id) !== String(movie.id));
    list.unshift(movie);
    if (list.length > 20) list.pop();
    localStorage.setItem('sf_continue_watching', JSON.stringify(list));
  },

  getFavorites() {
    return JSON.parse(localStorage.getItem('sf_favorites') || '[]');
  },

  toggleFavorite(movie) {
    let list = this.getFavorites();
    const existsIndex = list.findIndex(item => String(item.id) === String(movie.id));
    
    if (existsIndex > -1) {
      list.splice(existsIndex, 1);
    } else {
      list.push(movie);
    }
    localStorage.setItem('sf_favorites', JSON.stringify(list));
    return existsIndex === -1;
  },
  
  getRecentlyViewed() {
    return JSON.parse(localStorage.getItem('sf_recently_viewed') || '[]');
  },
  
  addToRecentlyViewed(movie) {
    let list = this.getRecentlyViewed();
    list = list.filter(item => String(item.id) !== String(movie.id));
    list.unshift(movie);
    if (list.length > 50) list.pop();
    localStorage.setItem('sf_recently_viewed', JSON.stringify(list));
  }
};
