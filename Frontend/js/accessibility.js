// js/accessibility.js — attach to HTML elements already in the page

(function () {

    const state = {
        fontSize:  parseFloat(localStorage.getItem('a11y-fontsize') || '1'),
        colorMode: localStorage.getItem('a11y-color') || 'normal',
    };

    // Apply saved preferences immediately
    applyFontSize(state.fontSize);
    applyColorMode(state.colorMode);

    // Wait for DOM (handles both inline and deferred loading)
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    function init() {
        injectSVGFilters();

        const toggle    = document.getElementById('a11y-toggle');
        const panel     = document.getElementById('a11y-panel');
        const fontUp    = document.getElementById('a11y-font-up');
        const fontDown  = document.getElementById('a11y-font-down');
        const fontReset = document.getElementById('a11y-font-reset');

        if (!toggle || !panel) return; // page doesn't have the panel

        // Toggle panel open/close
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            panel.classList.toggle('hidden');
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!panel.contains(e.target) && e.target !== toggle) {
                panel.classList.add('hidden');
            }
        });

        // Font size buttons
        if (fontUp)    fontUp.addEventListener('click',    () => changeFontSize(0.1));
        if (fontDown)  fontDown.addEventListener('click',  () => changeFontSize(-0.1));
        if (fontReset) fontReset.addEventListener('click', () => resetFontSize());

        // Color mode buttons
        document.querySelectorAll('.a11y-color-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.colorMode = btn.dataset.mode;
                localStorage.setItem('a11y-color', state.colorMode);
                applyColorMode(state.colorMode);
                syncUI();
            });
        });

        syncUI();
    }

    // ── Font size ────────────────────────────────────────────────────────────────
    function changeFontSize(delta) {
        state.fontSize = Math.min(1.6, Math.max(0.7, +(state.fontSize + delta).toFixed(1)));
        applyFontSize(state.fontSize);
        localStorage.setItem('a11y-fontsize', state.fontSize);
        syncUI();
    }

    function resetFontSize() {
        state.fontSize = 1;
        applyFontSize(1);
        localStorage.setItem('a11y-fontsize', 1);
        syncUI();
    }

    function applyFontSize(scale) {
        document.documentElement.style.fontSize = (scale * 16) + 'px';
    }

    // ── Color modes ──────────────────────────────────────────────────────────────
    const FILTERS = {
        normal:          'none',
        protanopia:      'url(#protanopia)',
        deuteranopia:    'url(#deuteranopia)',
        tritanopia:      'url(#tritanopia)',
        grayscale:       'grayscale(100%)',
        'high-contrast': 'none',
    };

    function applyColorMode(mode) {
        document.body.classList.remove('a11y-high-contrast');
        if (mode === 'high-contrast') {
            document.body.classList.add('a11y-high-contrast');
            document.body.style.filter = 'none';
        } else {
            document.body.style.filter = FILTERS[mode] || 'none';
        }
    }

    function injectSVGFilters() {
        if (document.getElementById('a11y-svg-filters')) return;
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.id = 'a11y-svg-filters';
        svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
        svg.innerHTML = `
            <defs>
                <filter id="protanopia">
                    <feColorMatrix type="matrix" values="
                        0.567 0.433 0     0 0
                        0.558 0.442 0     0 0
                        0     0.242 0.758 0 0
                        0     0     0     1 0"/>
                </filter>
                <filter id="deuteranopia">
                    <feColorMatrix type="matrix" values="
                        0.625 0.375 0   0 0
                        0.7   0.3   0   0 0
                        0     0.3   0.7 0 0
                        0     0     0   1 0"/>
                </filter>
                <filter id="tritanopia">
                    <feColorMatrix type="matrix" values="
                        0.95  0.05  0     0 0
                        0     0.433 0.567 0 0
                        0     0.475 0.525 0 0
                        0     0     0     1 0"/>
                </filter>
            </defs>`;
        document.body.appendChild(svg);
    }

    // ── Sync UI state ────────────────────────────────────────────────────────────
    function syncUI() {
        const label = document.getElementById('a11y-font-label');
        if (label) label.textContent = Math.round(state.fontSize * 100) + '%';
        document.querySelectorAll('.a11y-color-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === state.colorMode);
        });
    }

})();
