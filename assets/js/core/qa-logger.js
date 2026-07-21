/**
 * StreamFlix QA & Diagnostic Logger
 * A runtime script designed to automatically test the DOM against QA_CHECKLIST.md requirements.
 * Should be disabled in production via config.
 */

const QA_CONFIG = {
    enabled: true,
    logLevel: 'warn' // 'info', 'warn', 'error'
};

class QADiagnostics {
    constructor() {
        if (!QA_CONFIG.enabled) return;
        
        console.log('%c[StreamFlix QA] Diagnostics Initialized.', 'color: #10B981; font-weight: bold;');
        
        window.addEventListener('load', () => {
            this.measurePerformance();
            this.testAccessibility();
            this.testImageFallbacks();
            this.testDeadLinks();
        });
    }

    /**
     * QA Check: Performance & Loading
     */
    measurePerformance() {
        setTimeout(() => {
            const perfData = window.performance.timing;
            const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
            
            if (pageLoadTime > 2000) {
                console.warn(`[QA Warning] High Load Time: ${pageLoadTime}ms. Target is < 2000ms.`);
            } else {
                console.info(`[QA Info] Performance Pass: Load Time ${pageLoadTime}ms`);
            }
        }, 0);
    }

    /**
     * QA Check: Accessibility (A11y)
     */
    testAccessibility() {
        const images = document.querySelectorAll('img');
        let missingAlt = 0;
        
        images.forEach(img => {
            if (!img.hasAttribute('alt') || img.getAttribute('alt').trim() === '') {
                missingAlt++;
                img.style.border = '2px solid red'; // Highlight in UI for dev
            }
        });

        if (missingAlt > 0) {
            console.error(`[QA Error] Accessibility Failure: Found ${missingAlt} <img> tags missing 'alt' attributes.`);
        } else {
            console.info('[QA Info] Accessibility Pass: All images have alt attributes.');
        }
    }

    /**
     * QA Check: Image Fallbacks (onerror)
     */
    testImageFallbacks() {
        const images = document.querySelectorAll('img:not(.no-fallback)');
        let missingFallback = 0;
        
        images.forEach(img => {
            if (!img.hasAttribute('onerror')) {
                missingFallback++;
            }
        });

        if (missingFallback > 0) {
            console.warn(`[QA Warning] Robustness Issue: Found ${missingFallback} <img> tags missing 'onerror' fallbacks.`);
        }
    }

    /**
     * QA Check: Dead Links (href="#")
     */
    testDeadLinks() {
        const links = document.querySelectorAll('a');
        let deadLinks = 0;

        links.forEach(link => {
            const href = link.getAttribute('href');
            if (!href || href === '#' || href.includes('undefined')) {
                deadLinks++;
            }
        });

        if (deadLinks > 0) {
            console.error(`[QA Error] Navigation Failure: Found ${deadLinks} dead or undefined links (href="#").`);
        }
    }
}

// Auto-instantiate if included in the HTML
export const QALogger = new QADiagnostics();
