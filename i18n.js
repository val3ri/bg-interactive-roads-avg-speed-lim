(function () {
    const DEFAULT_LANGUAGE = 'bg';
    const SUPPORTED_LANGUAGES = ['bg', 'en'];

    // Each language has its own static pages; ?lang= only overrides the UI texts
    function resolveLanguage() {
        const urlLanguage = new URLSearchParams(window.location.search).get('lang');
        if (SUPPORTED_LANGUAGES.includes(urlLanguage)) {
            return urlLanguage;
        }

        return window.location.pathname.startsWith('/en/') ? 'en' : DEFAULT_LANGUAGE;
    }

    const currentLanguage = resolveLanguage();
    const translations = window.AppLocales[currentLanguage];
    const fallbackTranslations = window.AppLocales[DEFAULT_LANGUAGE];

    function lookup(dictionary, key) {
        return key.split('.').reduce(
            (value, part) => (value && Object.prototype.hasOwnProperty.call(value, part) ? value[part] : undefined),
            dictionary
        );
    }

    // t('detail.fasterHint', { time: '6:12' }) replaces {time} in the text
    function t(key, params = {}) {
        const text = lookup(translations, key) || lookup(fallbackTranslations, key) || key;
        return Object.entries(params).reduce((result, [name, value]) => result.replace(`{${name}}`, value), text);
    }

    function setMetaContent(selector, content) {
        const element = document.querySelector(selector);
        if (element && content) {
            element.setAttribute('content', content);
        }
    }

    function applyStaticTranslations() {
        const pageId = document.body.dataset.page;
        const metaPrefix = pageId ? `pages.${pageId}.meta` : 'meta';
        const pageTitle = t(`${metaPrefix}.title`);
        const pageDescription = t(`${metaPrefix}.description`);

        document.documentElement.lang = t('meta.htmlLang');
        document.title = pageTitle;

        setMetaContent('meta[name="title"]', pageTitle);
        setMetaContent('meta[name="description"]', pageDescription);
        setMetaContent('meta[name="language"]', t('meta.language'));
        setMetaContent('meta[property="og:title"]', pageTitle);
        setMetaContent('meta[property="og:description"]', pageDescription);
        setMetaContent('meta[property="og:locale"]', t('meta.ogLocale'));
        setMetaContent('meta[property="twitter:title"]', pageTitle);
        setMetaContent('meta[property="twitter:description"]', pageDescription);

        document.querySelectorAll('[data-i18n]').forEach((element) => {
            element.textContent = t(element.dataset.i18n);
        });

        document.querySelectorAll('[data-i18n-html]').forEach((element) => {
            element.innerHTML = t(element.dataset.i18nHtml);
        });

        // data-i18n-attr="aria-label:nav.menu;title:nav.menu"
        document.querySelectorAll('[data-i18n-attr]').forEach((element) => {
            element.dataset.i18nAttr.split(';').forEach((pair) => {
                const [attribute, key] = pair.split(':');
                element.setAttribute(attribute, t(key));
            });
        });
    }

    window.AppI18n = { currentLanguage, t };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyStaticTranslations);
    } else {
        applyStaticTranslations();
    }
})();
