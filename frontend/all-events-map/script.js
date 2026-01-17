// Global map to store markers by their event ID
const markerMap = {};

async function search(term) {
    try {
        const response = await fetch(`/events/search/${encodeURIComponent(term)}`);
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error("Search error:", error);
        return [];
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const map = L.map('all-events-map').setView([48.2082, 16.3738], 12);
    const resultContainer = document.querySelector('.result');

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Initial load of markers
    try {
        const response = await fetch('/events');
        const events = await response.json();

        events.forEach(event => {
            if (event.latitude && event.longitude) {
                const purpleIcon = L.divIcon({
                    html: `
                    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#7c3aed" stroke="white" stroke-width="1"/>
                        <circle cx="12" cy="9" r="2.5" fill="white"/>
                    </svg>`,
                    className: 'custom-marker',
                    iconSize: [50, 50],
                    iconAnchor: [25, 50],
                    popupAnchor: [0, -50]
                });

                const marker = L.marker([event.latitude, event.longitude], { icon: purpleIcon }).addTo(map);

                // Store marker in our map for later access
                markerMap[event.id] = marker;

                // HOVER ON MARKER -> Highlight result card
                /*
                marker.on('mouseover', () => {
                    const card = document.querySelector(`[data-event-id="${event.id}"]`);
                    if (card) {
                        card.classList.add('highlight');
                        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }
                });
                marker.on('mouseout', () => {
                    const card = document.querySelector(`[data-event-id="${event.id}"]`);
                    if (card) card.classList.remove('highlight');
                });
                */
                const lang = localStorage.getItem('joinapp_lang') || 'de';
                const dateLocale = lang === 'de' ? 'de-AT' : 'en-US';

                const popupContent = `
                    <div class="popup-card">
                        <h3>${event.title}</h3>
                        <p><b>${window.i18n('label_category')}:</b> ${event.category}</p>
                        <p><b>${window.i18n('label_date')}:</b> ${new Date(event.event_date).toLocaleDateString(dateLocale)}</p>
                        <a href="/event?id=${event.id}" class="popup-link">${window.i18n('btn_view_details')}</a>
                    </div>     
                `;
                marker.bindPopup(popupContent);
            }
        });

    } catch (err) {
        console.error("Error loading markers:", err);
    }

    // SEARCH LOGIC
    const searchInput = document.getElementById('event-search-input');


    if (searchInput && resultContainer) {
        searchInput.addEventListener('input', async () => {
            const term = searchInput.value.trim();
            resultContainer.innerHTML = '';

            if (term.length > 0) {
                const foundedEvents = await search(term);

                foundedEvents.forEach(e => {
                    const card = createEventCard(e);
                    // Add ID to the card so we can find it later
                    card.setAttribute('data-event-id', e.id);
                    // HOVER ON CARD -> Change Marker Color
                    card.addEventListener('mouseenter', () => {
                        const marker = markerMap[e.id];
                        if (marker) {
                            // Add CSS class to marker's element
                            marker._icon.classList.add('active-marker');
                            // Center map on the marker
                            map.panTo(marker.getLatLng());
                        }
                    });
                    card.addEventListener('mouseleave', () => {
                        const marker = markerMap[e.id];
                        if (marker) {
                            marker._icon.classList.remove('active-marker');
                        }
                    });
                    resultContainer.appendChild(card);
                });
            }
        });
    }
});