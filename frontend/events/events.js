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
                eventList.innerHTML = '<div class="loader">Suche läuft...</div>';

                try {
                    const response = await fetch(`/events/search/${encodeURIComponent(searchTerm)}`);
                    if (!response.ok) throw new Error('Suchfehler');

                    const results = await response.json();

                    renderEvents(results, `Ergebnisse für "${searchTerm}"`);

                    filterButtons.forEach(btn => btn.classList.remove('active'));
                } catch (err) {
                    console.error("Fehler bei der Suche:", err);
                    eventList.innerHTML = '<p class="error-message">Fehler bei der Suche.</p>';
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
            eventList.innerHTML = '<p class="no-results">Keine Events gefunden.</p>';
        } else {
            // Wir nutzen die createEventCard Funktion (stelle sicher, dass diese global verfügbar ist)
            events.forEach(e => eventList.appendChild(createEventCard(e)));
        }
    }

    // --- HAUPTFUNKTION ---
    async function loadEvents() {
        eventList.innerHTML = '<div class="loader">Lade Events...</div>';

        // Titel-Anzeige aktualisieren
        if (heroTitle) {
            if (currentCategoryKey === 'all') {
                heroTitle.innerHTML = 'Alle <span class="accent">Events</span>';
            } else {
                // Zeigt den Namen der Kategorie (z.B. Musik) direkt an
                heroTitle.textContent = CATEGORY_MAP[currentCategoryKey];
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
                eventList.innerHTML = '<p class="no-results">Keine Events in dieser Kategorie gefunden.</p>';
            } else {
                filtered.forEach(e => eventList.appendChild(createEventCard(e)));
            }

            // Aktiven Chip markieren
            filterButtons.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.cat === currentCategoryKey);
            });

        } catch (err) {
            console.error("Fehler:", err);
            eventList.innerHTML = '<p>Fehler beim Abrufen der Events.</p>';
        }
    }

    // --- FILTER-KLICKS ---
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentCategoryKey = btn.dataset.cat;
            const newUrl = currentCategoryKey === 'all' ? '/all-events' : `/all-events?category=${currentCategoryKey}`;
            window.history.pushState({}, '', newUrl);
            if (searchInput) searchInput.value = ''; // Suche bei Filterwechsel leeren
            loadEvents();
        });
    });

loadEvents();
});