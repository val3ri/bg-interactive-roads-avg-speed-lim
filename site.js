// Shared behaviour of all pages: light/dark theme and the mobile menu.
// The theme is applied before the first paint by a small inline script in each page's <head>.
(function () {
    const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    const root = document.documentElement;
    const themeButton = document.getElementById('theme-button');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

    function storedTheme() {
        try {
            return localStorage.getItem('theme');
        } catch (error) {
            return null;
        }
    }

    function applyTheme(theme) {
        const changed = root.dataset.theme !== theme;
        root.dataset.theme = theme;
        themeButton.innerHTML = theme === 'dark' ? SUN : MOON;
        if (changed) {
            document.dispatchEvent(new CustomEvent('themechange'));
        }
    }

    // The system theme is followed until the visitor picks one
    const syncTheme = () => applyTheme(storedTheme() || (systemDark.matches ? 'dark' : 'light'));

    themeButton.addEventListener('click', () => {
        const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try {
            localStorage.setItem('theme', theme);
        } catch (error) {
            // Private mode: the choice lasts until the page is closed
        }
        applyTheme(theme);
    });
    systemDark.addEventListener('change', syncTheme);
    // Going "back" restores the page from memory with the theme it had then
    window.addEventListener('pageshow', (event) => event.persisted && syncTheme());
    syncTheme();

    const menu = document.getElementById('mobile-menu');
    const menuButton = document.getElementById('menu-button');
    const isOpen = () => menu.classList.contains('open');

    function setMenu(open) {
        menu.classList.toggle('open', open);
        menuButton.setAttribute('aria-expanded', open);
    }

    menuButton.addEventListener('click', () => setMenu(!isOpen()));
    // A tap outside the menu only closes it
    document.addEventListener('click', (event) => {
        if (!isOpen() || menu.contains(event.target) || menuButton.contains(event.target)) return;
        setMenu(false);
        event.preventDefault();
        event.stopPropagation();
    }, true);
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !isOpen()) return;
        setMenu(false);
        menuButton.focus();
        event.stopImmediatePropagation();
    });
})();
