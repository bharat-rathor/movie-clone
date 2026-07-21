import { storage } from './storage.js';
import { ui } from './ui.js';
import { slider } from './slider.js';

export const continueWatching = {
  init() {
    const container = document.getElementById('row-continue-watching');
    if (!container) return;
    
    const items = storage.getContinueWatching();
    if (items.length > 0) {
      ui.renderRow('row-continue-watching', 'Continue Watching', items);
      slider.initRowSliders();
    }
  }
};
