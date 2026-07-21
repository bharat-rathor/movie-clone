/**
 * Data Service Utility
 * Handles fetching dummy JSON data and interacting with LocalStorage.
 */

const DataService = {
    // Initializer to load JSON into LocalStorage once (simulating a database)
    init: async function() {
        if (!localStorage.getItem('db_initialized')) {
            try {
                const response = await fetch('../../data/json/dummy.json');
                const data = await response.json();
                
                // Store in local storage
                localStorage.setItem('movies', JSON.stringify(data.movies));
                localStorage.setItem('series', JSON.stringify(data.series));
                localStorage.setItem('db_initialized', 'true');
                console.log('Database initialized in LocalStorage');
            } catch (error) {
                console.error('Failed to initialize dummy data:', error);
            }
        }
    },

    getMovies: function() {
        return JSON.parse(localStorage.getItem('movies')) || [];
    },

    getSeries: function() {
        return JSON.parse(localStorage.getItem('series')) || [];
    },

    getMovieById: function(id) {
        const movies = this.getMovies();
        return movies.find(m => m.id === id);
    },

    // User Data Management
    getUser: function() {
        return JSON.parse(localStorage.getItem('current_user'));
    },

    setUser: function(user) {
        localStorage.setItem('current_user', JSON.stringify(user));
    },

    logout: function() {
        localStorage.removeItem('current_user');
    }
};

export default DataService;
