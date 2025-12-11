// client/index.js

// --- Simple Login handling (frontend only) ---

const STORAGE_KEY_USER = 'joinapp.currentUser';

function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY_USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY_USER);
  }
  
  updateLoginUI();
}

function updateLoginUI() {
  const loginStatus = document.getElementById('login-status');
  const usernameInput = document.getElementById('username-input');
  const loginButton = document.getElementById('login-button');

  if (!loginStatus || !usernameInput || !loginButton) return;

  const user = getCurrentUser();

  if (user) {
    loginStatus.textContent = `Logged in as ${user.name}`;
    loginButton.textContent = 'Logout';
    usernameInput.style.display = 'none';
  } else {
    loginStatus.textContent = '';
    loginButton.textContent = 'Login';
    usernameInput.style.display = 'inline-block';
  }
}

// Funktion, um ein Event-Card-Element zu bauen
function createEventCard(event) {
  const card = document.createElement('div');
  card.className = 'event-card';

  const title = document.createElement('div');
  title.className = 'event-title';
  title.textContent = event.title;

  const meta = document.createElement('div');
  meta.className = 'event-meta';

  const date = new Date(event.startTime);
  const dateString = date.toLocaleString('de-AT', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  meta.textContent =
  `${event.category} | ${event.city} | ${dateString} | ` +
  `Spots: ${event.currentParticipants}/${event.maxParticipants} | ` +
  (event.price === 0 ? 'Free' : `${event.price} €`) +
  ` | Organizer: ${event.organizerName}`;

const description = document.createElement('p');
description.textContent = event.description;

// Join-Button
const joinButton = document.createElement('button');
joinButton.textContent = 'Join';
joinButton.style.marginTop = '0.5rem';

  joinButton.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!user) {
      alert('Please login before joining an event.');
      return;
    }

    try {
      const response = await fetch(`/api/events/${event.id}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || 'Could not join event');
        return;
      }

      // Bei Erfolg Events neu laden, damit die Spots-Zahl aktualisiert wird
      await loadEvents();
    } catch (err) {
      console.error(err);
      alert('Error while joining event');
    }
  });


card.appendChild(title);
card.appendChild(meta);
card.appendChild(description);
card.appendChild(joinButton);

return card;
}


// Events vom Backend laden und in die Seite einsetzen
async function loadEvents() {
  const listElement = document.getElementById('event-list');

  // Sicherheits-Check
  if (!listElement) {
    console.error('Container #event-list not found');
    return;
  }

  // Optional: Lade-Text anzeigen
  listElement.textContent = 'Loading events...';

  try {
    const response = await fetch('/api/events');
    if (!response.ok) {
      throw new Error('HTTP error ' + response.status);
    }

    const events = await response.json();

    // Liste leeren
    listElement.textContent = '';

    if (events.length === 0) {
      listElement.textContent = 'No events found.';
      return;
    }

    events.forEach(event => {
      const card = createEventCard(event);
      listElement.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    listElement.textContent = 'Error loading events.';
  }
}

// Wenn die Seite geladen ist, Login-UI initialisieren, Formular verbinden und Events holen
document.addEventListener('DOMContentLoaded', () => {
  const loginButton = document.getElementById('login-button');
  const usernameInput = document.getElementById('username-input');
  const createEventForm = document.getElementById('create-event-form');

  if (loginButton && usernameInput) {
    loginButton.addEventListener('click', () => {
      const currentUser = getCurrentUser();

      // Wenn eingeloggt -> Logout
      if (currentUser) {
        setCurrentUser(null);
        return;
      }

      // Einloggen
      const name = usernameInput.value.trim();
      if (!name) {
        alert('Please enter a name to login.');
        return;
      }

      // Für den Prototyp machen wir einfach einen Fake-User mit fester ID
      const user = { id: 1, name };
      setCurrentUser(user);
    });
  }

  if (createEventForm) {
    createEventForm.addEventListener('submit', handleCreateEventFormSubmit);
  }

  updateLoginUI();
  loadEvents();
});

// Neues Event aus dem Formular erstellen
async function handleCreateEventFormSubmit(event) {
  event.preventDefault(); // verhindert Seiten-Reload

  const user = getCurrentUser();
  if (!user) {
    alert('Please login before creating an event.');
    return;
  }

  const titleInput = document.getElementById('event-title');
  const descriptionInput = document.getElementById('event-description');
  const categorySelect = document.getElementById('event-category');
  const cityInput = document.getElementById('event-city');
  const addressInput = document.getElementById('event-address');
  const startTimeInput = document.getElementById('event-startTime');
  const maxParticipantsInput = document.getElementById('event-maxParticipants');
  const priceInput = document.getElementById('event-price');

  const newEvent = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    category: categorySelect.value,
    city: cityInput.value.trim(),
    address: addressInput.value.trim(),
    startTime: startTimeInput.value, // wird als ISO-String geschickt
    maxParticipants: maxParticipantsInput.value,
    price: priceInput.value,
    organizerName: user.name
  };

  if (!newEvent.title || !newEvent.city || !newEvent.startTime) {
    alert('Please fill out at least title, city and start time.');
    return;
  }

  try {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newEvent)
    });

    if (!response.ok) {
      const errorData = await response.json();
      alert(errorData.error || 'Could not create event');
      return;
    }

    // Formular leeren
    event.target.reset();

    // Events neu laden, damit das neue Event erscheint
    await loadEvents();
  } catch (err) {
    console.error(err);
    alert('Error while creating event');
  }
}