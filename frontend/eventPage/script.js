const STORAGE_KEY_USER = 'joinapp.currentUser';
const STORAGE_KEY_TOKEN = 'joinapp_token';

function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY_USER);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
function getToken() {
  return localStorage.getItem(STORAGE_KEY_TOKEN) || null;
}
function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
async function api(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...authHeaders(),
      ...(options.body ? { "Content-Type": "application/json" } : {})
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
function setFavButtonState(btn, isFav) {
  btn.dataset.fav = isFav ? 'true' : 'false';
  btn.textContent = isFav ? '★ Entfernen' : '☆ Zu Favorites';
}

function formatCalDate(dateInput) {
  const date = new Date(dateInput);

  // Example result: 20260115T143000Z
  return date.toISOString().replace(/-|:|\.\d+/g, "");
}
function exportToIcs(events) {

  //  Map through each event to create individual VEVENT blocks
  const veventBlocks = events.map(event => {
    const startTime = formatCalDate(event.event_date);

    // Set end time to 2 hours after start by default
    const endDate = new Date(new Date(event.event_date).getTime() + 2 * 60 * 60 * 1000);
    const endTime = formatCalDate(endDate);

    return [
      "BEGIN:VEVENT",
      `UID:${event.id}@joinapp.com`,
      `DTSTAMP:${formatCalDate(new Date())}`,
      `DTSTART:${startTime}`,
      `DTEND:${endTime}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description || 'No description provided.'}`,
      `LOCATION:${event.location || 'No location provided'}`,
      "END:VEVENT"
    ].join("\r\n");
  }).join("\r\n");

  // Wrap all blocks in a single VCALENDAR container
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JoinApp//Event Export//EN",
    veventBlocks,
    "END:VCALENDAR"
  ].join("\r\n");

  // Create the download link (Same as before)
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `all_events_${new Date().getTime()}.ics`; // Generic name for multiple events
  link.click();

  // Cleanup
  URL.revokeObjectURL(url);
}


function openInGoogleCalendar(event) {
  const start = formatCalDate(event.event_date);
  const end = formatCalDate(new Date(new Date(event.event_date).getTime() + 2 * 60 * 60 * 1000));

  const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${start}/${end}&details=${encodeURIComponent(event.description || '')}&location=${encodeURIComponent(event.location)}`;

  window.open(url, '_blank');
}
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
    // ===== FAVORITES SETUP =====
    const user = getCurrentUser();
    const favBtn = document.getElementById('fav-btn');

    if (favBtn) {
      if (!user) {
        favBtn.style.display = 'none';
      } else {
        // check ob event bereits Favorit ist
        const favs = await api(`/users/${user.id}/favorites`);
        const isFav = favs.some(f => String(f.id) === String(event.id));
        setFavButtonState(favBtn, isFav);

        favBtn.addEventListener('click', async () => {
          try {
            if (favBtn.dataset.fav === 'true') {
              await api(`/users/${user.id}/${event.id}/favorites`, { method: 'DELETE' });
              setFavButtonState(favBtn, false);
            } else {
              await api(`/users/${user.id}/${event.id}/favorites`, { method: 'POST' });
              setFavButtonState(favBtn, true);
            }

            // optional: Profil-Page "triggern"
            localStorage.setItem('joinapp.favsUpdatedAt', Date.now().toString());
          } catch (err) {
            alert(`Favorite Fehler: ${err.message}`);
          }
        });
      }
    }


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
      const purpleIcon = L.divIcon({
        html: `
                 <svg width="35" height="35" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                 <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#7c3aed" stroke="white" stroke-width="1"/>
                 <circle cx="12" cy="9" r="2.5" fill="white"/>
                 </svg>`,
        className: 'custom-marker',
        iconSize: [50, 50],
        iconAnchor: [25, 50],
        popupAnchor: [0, -50]
      });
      const map = L.map('event-map').setView([event.latitude, event.longitude], 15);

      // OpenStreetMap Kacheln laden 
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      // Pin setzen
      L.marker([event.latitude, event.longitude], { icon: purpleIcon }).addTo(map)
        .bindPopup(`<b>${event.title}</b><br>${event.location}`)
        .openPopup();
    } else {
      document.getElementById('event-map').style.display = 'none';
    }

    //  Chat Link anzeigen
    const chatLink = document.getElementById('chat-link');
    chatLink.href = `/chatRoom?id=${event.id}`;
    chatLink.style.display = 'block';

    const exportBtn = document.getElementById('export-btn');
    exportBtn.addEventListener('click', () => {
      exportToIcs(event);
    })
    document.getElementById('google-cal-btn').addEventListener('click', () => {
      openInGoogleCalendar(event);
    });

  } catch (err) {
    console.error("Fehler beim Laden:", err);
    alert("Das Event konnte nicht geladen werden.");
  }
});