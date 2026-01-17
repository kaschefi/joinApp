document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    let currentCategoryKey = params.get('category') || 'all';

    const eventList = document.getElementById('event-list');
    const heroTitle = document.getElementById('dynamic-hero-title');
    const filterButtons = document.querySelectorAll('.cat.filter-chip');
    const searchInput = document.getElementById('event-search-input');
    const categoriesLink = document.getElementById('nav-categories-link');


    // Categories link
    if (categoriesLink) {
    categoriesLink.addEventListener('click', (e) => {
        e.preventDefault();
        
        const currentParams = window.location.search;
        const baseUrl = "/all-events";
        
        const targetUrl = `${baseUrl}${currentParams}#categories`;
        
        window.location.href = targetUrl;
    });
}

    // MAPPING: URL-Key -> Datenbank-Wert & Anzeige
    const CATEGORY_MAP = {
        'musik': 'Musik',
        'sport': 'Sport',
        'lernen': 'Lernen',
        'gaming': 'Gaming',
        'culture': 'Kunst & Kultur'
    };

    // --- SUCHFUNKTION ---
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const allCards = document.querySelectorAll('.event-card');

        allCards.forEach(card => {
            const title = card.querySelector('.event-title').textContent.toLowerCase();
            card.style.display = title.includes(searchTerm) ? 'flex' : 'none';
        });
    });

    // --- HAUPTFUNKTION ---
    async function loadEvents() {
        eventList.innerHTML = `<div class="loader">${window.i18n('loading_events')}</div>`;

        // Titel-Anzeige aktualisieren
        if (heroTitle) {
            if (currentCategoryKey === 'all') {
                heroTitle.innerHTML = 'Alle <span class="accent">Events</span>';
            } else {
                // Zeigt den Namen der Kategorie (z.B. Musik) direkt an
               heroTitle.textContent = CATEGORY_MAP[currentCategoryKey].label;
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