document.addEventListener('DOMContentLoaded', async () => {
    // Event ID aus der URL holen (z.B. ?id=5)
    const params = new URLSearchParams(window.location.search);
    const eventId = params.get('id');

    if (!eventId) {
        window.location.href = '/all-events';
        return;
    }

    try {
        //  Daten vom Backend abrufen
        const response = await fetch(`/events/${eventId}`);
        if (!response.ok) throw new Error("Event nicht gefunden");
        
        const event = await response.json();

        //  UI mit Daten füllen
        document.getElementById('event-title').textContent = event.title;
        document.getElementById('event-description').textContent = event.description;
        document.getElementById('event-category').textContent = event.category;
        document.getElementById('event-address').textContent = event.location;
        document.getElementById('event-organizer').textContent = event.organizer_name;
        document.getElementById('event-price').textContent = event.price === 0 ? 'Kostenlos' : `${event.price}€`;
        document.getElementById('event-date').textContent = new Date(event.event_date).toLocaleString('de-AT', { dateStyle: 'long', timeStyle: 'short' });
        document.getElementById('event-participants').textContent = `${event.current_participants} / ${event.max_participants}`;
        document.getElementById('event-duration').textContent = event.duration;

        //  Karte initialisieren (Leaflet)
        if (event.latitude && event.longitude) {
            const map = L.map('event-map').setView([event.latitude, event.longitude], 15);

            // OpenStreetMap Kacheln laden 
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);

            // Pin setzen
            L.marker([event.latitude, event.longitude]).addTo(map)
                .bindPopup(`<b>${event.title}</b><br>${event.location}`)
                .openPopup();
        } else {
            document.getElementById('event-map').style.display = 'none';
        }

        //  Chat Link anzeigen
        const chatLink = document.getElementById('chat-link');
        chatLink.href = `/chatRoom?id=${event.id}`;
        chatLink.style.display = 'block';

    } catch (err) {
        console.error("Fehler beim Laden:", err);
        alert("Das Event konnte nicht geladen werden.");
    }
});