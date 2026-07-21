export const helper = {
  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  },

  getYear(dateStr) {
    return dateStr ? dateStr.substring(0, 4) : 'N/A';
  },

  formatRating(rating) {
    return rating ? parseFloat(rating).toFixed(1) : 'NR';
  },

  truncateText(text, length = 150) {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  },

  debounce(func, wait = 300) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }
};
