async function search(term) {
    try {
        const response = await fetch(`/events/search/${encodeURIComponent(term)}`);
        if (!response.ok) return []; // Return empty array if no events found
        return await response.json(); 
    } catch (error) {
        console.error("Search error:", error);
        return [];
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize map centered on Vienna
    const map = L.map('all-events-map').setView([48.2082, 16.3738], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Initial load of map markers
    try {
        const response = await fetch('/events');
        const events = await response.json();
        const markers = [];

        events.forEach(event => {
            if (event.latitude && event.longitude) {
                const marker = L.marker([event.latitude, event.longitude]).addTo(map);
                
                const popupContent = `
                    <div class="popup-card">
                        <h3>${event.title}</h3>
                        <p><b>Kategorie:</b> ${event.category}</p>
                        <p><b>Datum:</b> ${new Date(event.event_date).toLocaleDateString('de-AT')}</p>
                        <a href="/event?id=${event.id}" class="popup-link">Details ansehen →</a>
                    </div>
                `;
                
                marker.bindPopup(popupContent);
                markers.push(marker);
            }
        });

        if (markers.length > 0) {
            const group = new L.featureGroup(markers);
            map.fitBounds(group.getBounds().pad(0.1));
        }
    } catch (err) {
        console.error("Error loading events for map:", err);
    }

    // SEARCH LOGIC
    const searchInput = document.getElementById('event-search-input');
    const resultContainer =document.querySelector('.result');
    
    if (searchInput) {
        searchInput.addEventListener('input', async () => {
            const term = searchInput.value.trim();
            
            // Clear previous results
            resultContainer.innerHTML = '';

            if (term.length > 0) {
                const foundedEvents = await search(term);
                
                foundedEvents.forEach(e => {
                    if (typeof createEventCard === 'function') {
                        resultContainer.appendChild(createEventCard(e));
                    }
                });
            }
        });
    }
});