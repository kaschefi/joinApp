const STORAGE_KEY_USER = 'joinapp.currentUser';
const STORAGE_KEY_TOKEN = 'joinapp_token';

// --- UTILS ---
function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY_USER);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function setFavButtonState(btn, isFav) {
  btn.dataset.fav = isFav ? 'true' : 'false';
  btn.textContent = isFav ? '★ Entfernen' : '☆ Zu Favorites';
}

function formatCalDate(dateInput) {
  const date = new Date(dateInput);
  return date.toISOString().replace(/-|:|\.\d+/g, "");
}

// --- API & DATA ---
async function fetchEventData(eventId) {
  const response = await fetch(`/events/${eventId}`);
  if (!response.ok) throw new Error("Event nicht gefunden");
  return await response.json();
}

async function getAllParticipants(eventId) {
  const response = await fetch(`/events/${eventId}/participants`);
  if (!response.ok) throw new Error("Event nicht gefunden");
  return await response.json();
}

async function isUserParticipant(eventId) {
  const user = getCurrentUser();
  if (!user) return false;

  try {
    const response = await fetch(`/events/${eventId}/participants`);
    if (!response.ok) return false;

    const participants = await response.json();

    // .some() returns true if at least one element matches the condition
    return participants.some(p => String(p.id) === String(user.id));
  } catch (err) {
    console.error("Error checking participants:", err);
    return false;
  }
}

// --- UI UPDATERS ---
function setJoinButtonUI(joinBtn, isJoined) {
  // Klassen sicherstellen (damit er nicht "weiß" wird)
  joinBtn.classList.add('btn-primary', 'btn-join');

  // State togglen
  joinBtn.classList.toggle('state-cancel', isJoined);
  joinBtn.classList.toggle('state-join', !isJoined);

  
  joinBtn.innerHTML = `
    <span class="join-plus" aria-hidden="true">${isJoined ? '✕' : '+'}</span>
    <span class="join-label" data-i18n="${isJoined ? 'btn_cancel' : 'btn_join'}">
      ${isJoined ? window.i18n('btn_cancel') : window.i18n('btn_join')}
    </span>
  `;
}

async function renderEventDetails(event) {
  const user = getCurrentUser();
  const lang = localStorage.getItem('joinapp_lang') || 'de';
  const locale = lang === 'de' ? 'de-AT' : 'en-US';
  // Update text fields
  document.getElementById('event-title').textContent = event.title;
  document.getElementById('event-description').textContent = event.description;
  // Translate category (uses cat_ prefix keys from translation file)

  document.getElementById('event-address').textContent = event.location;
  document.getElementById('event-organizer').textContent = event.organizer_name;

  document.getElementById('event-price').textContent = event.price === 0
    ? window.i18n('free')
    : `${event.price}€`;

  document.getElementById('event-date').textContent = new Date(event.event_date).toLocaleString(locale, {
    dateStyle: 'long',
    timeStyle: 'short'
  });

  document.getElementById('event-participants').textContent = `${event.current_participants} / ${event.max_participants}`;
  document.getElementById('event-duration').textContent = event.duration;

  // Update Join Button State
  const joinBtn = document.getElementById('join-btn');
  if (joinBtn && user) {
    const joinKey = `joinapp.join.${user.id}.${event.id}`;
    const isJoinedServer = await isUserParticipant(event.id);
    const isJoinedLocal = localStorage.getItem(joinKey) === '1';

    const isJoined = isJoinedServer;
    setJoinButtonUI(joinBtn, isJoined);

  }
  const tagsContainer = document.getElementById('event-tags-container');
  if (tagsContainer && event.tags) {
    // Clear previous tags first
    tagsContainer.innerHTML = '';

    event.tags.forEach(tag => {
      const tagSpan = document.createElement('span');
      tagSpan.className = 'tag-badge';
      tagSpan.textContent = `#${tag}`;
      tagsContainer.appendChild(tagSpan);
    });
  }
}

// --- ACTIONS ---

async function handleJoinClick(event) {
  const joinConfirmation = document.getElementById('join-confirmation');
  if (joinConfirmation) joinConfirmation.style.display = 'block';
  if (joinConfirmation) joinConfirmation.style.display = 'none';

  if (!isEventClose(event)) {
    const user = getCurrentUser();
    if (!user) return alert("Bitte logge dich ein.");

    const key = `joinapp.join.${user.id}.${event.id}`;
    const isJoinedServer = await isUserParticipant(event.id);
    const isJoinedLocal = localStorage.getItem(key) === '1';
    const currentlyJoined =isJoinedServer;
    const url = currentlyJoined ? `/events/${event.id}/cancel` : `/events/${event.id}/join`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        alert(data.error || 'Fehler beim Teilnehmen.');
        return;
      }// Join / Cancel confirmation text
      if (joinConfirmation) {
        joinConfirmation.style.display = currentlyJoined ? 'none' : 'block';
      }
      
      // 1. Update Local Storage
      localStorage.setItem(key, currentlyJoined ? '0' : '1');

      // 2. Refresh only the data and UI (No page reload!)
      const updatedEvent = await fetchEventData(event.id);
      renderEventDetails(updatedEvent);
    } catch (err) {
      console.error(err);
    }
  } else {
    alert('Anmeldung schließt 1h vor Start.')
  }
}

function exportToIcs(input) {
  // Ensuring we have an array (handles single event or list of events)
  const events = Array.isArray(input) ? input : [input];
  if (events.length === 0) return;

  //  Helper to escape characters that break .ics files
  const escapeICA = (str) => {
    return String(str || '')
      .replace(/[\\;,]/g, (match) => `\\${match}`) // Escape \, ; and ,
      .replace(/(?:\r\n|\r|\n)/g, '\\n');        // Escape newlines
  };

  // Map through each event to create individual VEVENT blocks
  const veventBlocks = events.map(event => {
    const startTime = formatCalDate(event.event_date);
    
    // Calculate end time (use event.duration or default to 120 mins)
    const durationMinutes = event.duration || 120;
    const endDate = new Date(new Date(event.event_date).getTime() + (durationMinutes * 60 * 1000));
    const endTime = formatCalDate(endDate);

    // Create a unique ID for this specific export
    const uid = `${event.id}-${new Date(event.event_date).getTime()}@joinapp.com`;

    return [
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${formatCalDate(new Date())}`,
      `DTSTART:${startTime}`,
      `DTEND:${endTime}`,
      `SUMMARY:${escapeICA(event.title)}`,
      `DESCRIPTION:${escapeICA(event.description || 'No description provided.')}`,
      `LOCATION:${escapeICA(event.location || 'No location provided')}`,
      "STATUS:CONFIRMED",
      "SEQUENCE:0",
      "END:VEVENT"
    ].join("\r\n");
  }).join("\r\n");

  //  Wrap in VCALENDAR container with proper metadata
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JoinApp//Event Export//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    veventBlocks,
    "END:VCALENDAR"
  ].join("\r\n");

  // Create and trigger download
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  
  link.href = url;
  link.download = events.length === 1 
    ? `event_${events[0].id}.ics` 
    : `joined_events_${Date.now()}.ics`;
    
  document.body.appendChild(link); // Required for some browsers
  link.click();
  
  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function isEventClose(event) {
  const now = new Date();
  const eventTime = new Date(event.event_date);

  // Calculate the difference in milliseconds
  const diff = eventTime - now;

  // 3600000 ms = 1 hour
  return diff > 0 && diff <= 3600000;
}

function formatGoogleDate(dateInput) {
  const date = new Date(dateInput);
  
  // Extract parts manually to avoid the 'Z' from .toISOString()
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const h = String(date.getUTCHours()).padStart(2, '0');
  const min = String(date.getUTCMinutes()).padStart(2, '0');
  const s = String(date.getUTCSeconds()).padStart(2, '0');

  return `${y}${m}${d}T${h}${min}${s}Z`; // Google handles UTC best with a 'Z' at the end of the whole range
}

function openInGoogleCalendar(event) {
    // 1. Format dates correctly for URL
    const start = formatGoogleDate(event.event_date);
    const durationMs = (event.duration || 120) * 60 * 1000;
    const end = formatGoogleDate(new Date(new Date(event.event_date).getTime() + durationMs));

    // 2. Build the URL
    // Note: The 'dates' parameter is Start/End
    const baseUrl = "https://calendar.google.com/calendar/render";
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: event.title,
        dates: `${start}/${end}`, // Format: YYYYMMDDTHHMMSSZ/YYYYMMDDTHHMMSSZ
        details: event.description || 'No description provided.',
        location: event.location || '',
        sf: 'true',
        output: 'xml'
    });

    const url = `${baseUrl}?${params.toString()}`;

    window.open(url, '_blank');
}

async function report(reason, eventId) {
  try {
    const user = getCurrentUser();
    const response = await fetch(`/events/${eventId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Packe Grund und UserID in ein Objekt
      body: JSON.stringify({ reason: reason, userId: user.id })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || 'Fehler beim Melden des Events.');
    }

    alert("Vielen Dank. Das Event wurde gemeldet.");
  } catch (error) {
    console.error("Report Error:", error);
    alert(error.message);
  }
}


const params = new URLSearchParams(window.location.search);
const eventId = params.get('id');

// --- MAIN INITIALIZATION ---

document.addEventListener('DOMContentLoaded', async () => {

  if (!eventId) {
    window.location.href = '/all-events';
    return;
  }

  try {
    const event = await fetchEventData(eventId);
    const user = getCurrentUser();

    // Initial Render
    await renderEventDetails(event);
    const chatBtn = document.getElementById('chat-btn');
      if (chatBtn) {
        chatBtn.addEventListener('click', () => {
          const user = getCurrentUser();
          if (!user) {
            alert('Bitte logge dich ein, um den Chat zu verwenden.');
            window.location.href = '/login';
            return;
          }
          window.location.href = `/chatRoom/index.html?eventId=${eventId}`;
        });
      }


    await handleParticipantListDisplay(event);

    // Favorites Logic
    const favBtn = document.getElementById('fav-btn');
    if (favBtn && user) {
      const favs = await api(`/users/${user.id}/favorites`);
      const isFav = favs.some(f => String(f.id) === String(event.id));
      setFavButtonState(favBtn, isFav);

      favBtn.onclick = async () => {
        const isCurrentlyFav = favBtn.dataset.fav === 'true';
        const method = isCurrentlyFav ? 'DELETE' : 'POST';
        await api(`/users/${user.id}/${event.id}/favorites`, { method });
        setFavButtonState(favBtn, !isCurrentlyFav);
      };
    } else if (favBtn) {
      favBtn.style.display = 'none';
    }

    // Map Setup (Leaflet)
    if (event.latitude && event.longitude) {
      const map = L.map('event-map').setView([event.latitude, event.longitude], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
      const purpleIcon = L.divIcon({
        html: `<svg width="35" height="35" viewBox="0 0 24 24" fill="none"><path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#7c3aed" stroke="white" stroke-width="1"/><circle cx="12" cy="9" r="2.5" fill="white"/></svg>`,
        className: 'custom-marker', iconSize: [50, 50], iconAnchor: [25, 50]
      });
      L.marker([event.latitude, event.longitude], { icon: purpleIcon }).addTo(map).bindPopup(event.title);
    }

    // Event Listeners
    document.getElementById('join-btn').addEventListener('click', () => handleJoinClick(event));
    const reportBtn = document.getElementById('report-btn');
    document.getElementById('export-btn').addEventListener('click', () => exportToIcs(event));
    document.getElementById('google-cal-btn').addEventListener('click', () => openInGoogleCalendar(event));
    const chatLink = document.getElementById('chat-link');
    const reportInput = document.getElementById('report-input');


    const handleReportSubmission = () => {
      const reason = reportInput.value.trim();

      if (!reason) {
        alert("Bitte gib einen Grund für die Meldung ein.");
        return;
      }

      report(reason, eventId, user.id);

      // Clear the input after sending
      reportInput.value = '';
    };

    // Trigger when clicking the "melden" button
    if (reportBtn) {
      reportBtn.onclick = (e) => {
        e.preventDefault();
        handleReportSubmission();
      };
    }

    // Trigger when pressing "Enter" inside the input field
    if (reportInput) {
      reportInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleReportSubmission();
        }
      });
    }
    chatLink.style.display = 'block';
    async function handleParticipantListDisplay(event) {
      const participantListContainer = document.getElementById('participants-list');
      const participantSection = document.getElementById('participants-list-box');

      const isJoined = await isUserParticipant(event.id);

      if (isJoined && isEventClose(event)) {

        const participants = await getAllParticipants(event.id);

        if (participants.length > 0) {
          participantSection.style.display = 'block';
          participantListContainer.innerHTML = '';

          participants.forEach(p => {
            const li = document.createElement('li');
            li.className = 'participant-item';
            li.textContent = p.username;
            participantListContainer.appendChild(li);
          });
        }
      } else {
        participantSection.style.display = 'none';
      }
    }
  } catch (err) {
    console.error("Fehler beim Laden:", err);
  }
});