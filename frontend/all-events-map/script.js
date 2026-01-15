document.addEventListener('DOMContentLoaded', async () => {
    // Initialize map centered on Vienna
    const map = L.map('all-events-map').setView([48.2082, 16.3738], 12);

    //  Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    try {
        const response = await fetch('/events');
        const events = await response.json();

        const markers = [];

        events.forEach(event => {
            if (event.latitude && event.longitude) {
                //Create a marker for each event
                const marker = L.marker([event.latitude, event.longitude]).addTo(map);
                
                //pop up of events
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

        // Automatically adjust zoom to show all markers
        if (markers.length > 0) {
            const group = new L.featureGroup(markers);
            map.fitBounds(group.getBounds().pad(0.1));
        }

    } catch (err) {
        console.error("Error loading events for map:", err);
    }
});