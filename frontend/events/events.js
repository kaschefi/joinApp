document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    let currentCategoryKey = params.get('category') || 'all';

    const eventList = document.getElementById('event-list');
    const heroTitle = document.getElementById('dynamic-hero-title');
    const filterButtons = document.querySelectorAll('.cat.filter-chip');
    const searchInput = document.getElementById('event-search-input');
    const categoriesLink = document.getElementById('nav-categories-link');

    let searchTimeout;

    // MAPPING: URL-Key -> Datenbank-Wert & Anzeige
    const CATEGORY_MAP = {
        'musik': 'Musik',
        'sport': 'Sport',
        'lernen': 'Lernen',
        'gaming': 'Gaming',
        'culture': 'Kunst & Kultur'
    };

    // --- SEARCH FUNCTION ---
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.trim();

            clearTimeout(searchTimeout);

            if (!searchTerm) {
                loadEvents();
                return;
            }

            searchTimeout = setTimeout(async () => {
                eventList.innerHTML = `<div class="loader">${window.i18n('search_loading')}</div>`;
                try {
                    const response = await fetch(`/events/search/${encodeURIComponent(searchTerm)}`);
                    if (!response.ok) throw new Error('Search Error');

                    const results = await response.json();

                    const titleText = window.i18n('search_results_for', { term: searchTerm });
                    renderEvents(results, titleText);

                    filterButtons.forEach(btn => btn.classList.remove('active'));
                } catch (err) {
                    console.error("Fehler bei der Suche:", err);
                    eventList.innerHTML = `<p class="error-message">${window.i18n('error_search')}</p>`;
                }
            }, 300);
        });
    }

    // Categories
    if (categoriesLink) {
        categoriesLink.addEventListener('click', (e) => {
            e.preventDefault();

            const currentParams = window.location.search;
            const baseUrl = "/all-events";

            const targetUrl = `${baseUrl}${currentParams}#categories`;

            window.location.href = targetUrl;
        });
    }

    // --- RENDERING HELPER ---
    function renderEvents(events, titleText) {
        if (heroTitle && titleText) heroTitle.textContent = titleText;

        eventList.innerHTML = '';
        if (events.length === 0) {
            eventList.innerHTML = `<p class="no-results">${window.i18n('no_results')}</p>`;
        } else {
            events.forEach(e => eventList.appendChild(createEventCard(e)));
        }
    }

    // --- HAUPTFUNKTION ---
    async function loadEvents() {
        eventList.innerHTML = `<div class="loader">${window.i18n('loading_events')}</div>`;

        // Titel-Anzeige aktualisieren
        if (heroTitle) {
            if (currentCategoryKey === 'all') {
                heroTitle.innerHTML = window.i18n('events_title');
            } else {
                heroTitle.textContent = window.i18n(`cat_${currentCategoryKey}`);
            }
        }

        try {
            const response = await fetch('/events');
            const events = await response.json();

            // Filtern
            const filtered = currentCategoryKey === 'all'
                ? events
                : events.filter(e => e.category === CATEGORY_MAP[currentCategoryKey]);

            eventList.innerHTML = '';

            if (filtered.length === 0) {
                eventList.innerHTML = `<p class="no-results">${window.i18n('no_events_cat')}</p>`;
            } else {
                filtered.forEach(e => eventList.appendChild(createEventCard(e)));
            }

            filterButtons.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.cat === currentCategoryKey);
            });

        } catch (err) {
            console.error("Fehler:", err);
            eventList.innerHTML = `<p>${window.i18n('error_fetch')}</p>`;
        }
    }

    // --- FILTER-KLICKS ---
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentCategoryKey = btn.dataset.cat;
            const newUrl = currentCategoryKey === 'all' ? '/all-events' : `/all-events?category=${currentCategoryKey}`;
            window.history.pushState({}, '', newUrl);
            if (searchInput) searchInput.value = '';
            loadEvents();
        });
    });

    loadEvents();
});