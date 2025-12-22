// frontend/homePage/script.js

// Key für localStorage
const STORAGE_KEY_USER = 'joinapp.currentUser';

// --- Login Helper ---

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
  const statusEl = document.getElementById('login-status');
  const usernameInput = document.getElementById('login-username');
  const loginButton = document.getElementById('login-button');

  if (!statusEl || !usernameInput || !loginButton) return;

  const user = getCurrentUser();

  if (user) {
    statusEl.textContent = `Logged in as ${user.username} (${user.role})`;
    loginButton.textContent = 'Logout';
    usernameInput.style.display = 'none';
  } else {
    statusEl.textContent = '';
    loginButton.textContent = 'Login';
    usernameInput.style.display = 'inline-block';
  }
}

function setupLoginHandlers() {
  const loginButton = document.getElementById('login-button');
  const usernameInput = document.getElementById('login-username');

  if (!loginButton || !usernameInput) return;

  loginButton.addEventListener('click', async () => {
    const current = getCurrentUser();

    // Logout
    if (current) {
      setCurrentUser(null);
      return;
    }

    // Login
    const username = usernameInput.value.trim();
    if (!username) {
      alert('Please enter a username.');
      return;
    }

    try {
      const response = await fetch('/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Login failed');
        return;
      }

      // data = { id, username, role }
      setCurrentUser(data);
    } catch (err) {
      console.error(err);
      alert('Error while logging in');
    }
  });
}

// --- Event Cards ---

// Function to build the Event Card
function createEventCard(event) {
  const card = document.createElement('div');
  card.className = 'event-card';

  const title = document.createElement('div');
  title.className = 'event-title';
  title.textContent = event.title;

  const meta = document.createElement('div');
  meta.className = 'event-meta';

  const date = new Date(event.event_date);
  const dateString = date.toLocaleString('de-AT', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const currentParticipants = event.current_participants ?? 0;

  meta.textContent =
    `${event.category} | ${event.location} | ${dateString} | ` +
    `Spots: ${currentParticipants}/${event.max_participants} | ` +
    (event.price === 0 ? 'Free' : `${event.price} €`) +
    ` | Duration: ${event.duration} min | ` +
    `Organizer: ${event.organizer_name || 'Unknown'}`;

  const description = document.createElement('p');
  description.textContent = event.description;

  const joinButton = document.createElement('button');
  joinButton.textContent = 'Join';
  joinButton.style.marginTop = '0.5rem';

  const cancelButton = document.createElement('button');
  cancelButton.textContent = 'Cancel participation';
  cancelButton.style.marginTop = '0.5rem';
  cancelButton.style.marginLeft = '0.5rem';

  const deleteButton = document.createElement('button');
  deleteButton.textContent = 'Delete Event';
  deleteButton.style.marginTop = '0.5rem';
  deleteButton.style.marginLeft = '0.5rem';

  // Join-Logik
  joinButton.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!user) {
      alert('Please login before joining an event.');
      return;
    }

    try {
      const response = await fetch(`/events/${event.id}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: user.id })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Could not join event');
        return;
      }

      await loadEvents();
    } catch (err) {
      console.error(err);
      alert('Error while joining event');
    }
  });

  // Cancel-Logik
  cancelButton.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!user) {
      alert('Please login before cancelling participation.');
      return;
    }

    try {
      const response = await fetch(`/events/${event.id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: user.id })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Could not cancel participation');
        return;
      }

      await loadEvents();
    } catch (err) {
      console.error(err);
      alert('Error while cancelling participation');
    }
  });
  // Delete-Logik (Admin only)
  deleteButton.addEventListener('click', async () => {
    const user = getCurrentUser();

    if (!user || user.role !== 'ADMIN') {
      alert('You do not have permission to delete this event.');
      return;
    }

    try {
      const response = await fetch(`/events/${event.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: user.id })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Could not delete event');
        return;
      }

      await loadEvents();
    } catch (err) {
      console.error(err);
      alert('Error while deleting event');
    }
  });

  card.appendChild(title);
  card.appendChild(meta);
  card.appendChild(description);
  card.appendChild(joinButton);
  card.appendChild(cancelButton);
  if (getCurrentUser()?.role === 'ADMIN') {
    card.appendChild(deleteButton);
  }
  return card;
}

// Function to load events from Backend
async function loadEvents() {
  const listElement = document.getElementById('event-list');

  if (!listElement) {
    console.error('Error: Container #event-list not found in HTML');
    return;
  }

  listElement.textContent = 'Loading events...';

  try {
    const response = await fetch('/events');

    if (!response.ok) {
      throw new Error('HTTP error ' + response.status);
    }

    const events = await response.json();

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
    listElement.textContent = 'Error loading events. Check console.';
  }
}

// Start when page loads
document.addEventListener('DOMContentLoaded', () => {
  setupLoginHandlers();
  updateLoginUI();
  loadEvents();
});
