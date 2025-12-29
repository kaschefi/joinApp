// frontend/homepage/script.js

const STORAGE_KEY_USER = 'joinapp.currentUser';

// >>> HIER kannst du den Text ändern:
const LABEL_JOIN = 'Joinen';
const LABEL_CANCEL = 'Canceln'; // <- wenn du lieber "Stornieren" willst: "Stornieren"

// --- User Helper ---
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
  if (user) localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  else localStorage.removeItem(STORAGE_KEY_USER);
}

// --- Navbar UI ---
function updateNavbar() {
  const user = getCurrentUser();

  const hello = document.getElementById('nav-hello');
  const login = document.getElementById('login-link');
  const signup = document.getElementById('signup-link');
  const logout = document.getElementById('logout-link');

  if (!hello || !login || !signup || !logout) return;

  if (user) {
    hello.style.display = 'inline';
    hello.textContent = `Hallo, ${user.username}!`;

    login.style.display = 'none';
    signup.style.display = 'none';

    logout.style.display = 'inline-block';
  } else {
    hello.style.display = 'none';
    hello.textContent = '';

    login.style.display = 'inline-block';
    signup.style.display = 'inline-block';

    logout.style.display = 'none';
  }
}

function setupLogout() {
  const logout = document.getElementById('logout-link');
  if (!logout) return;

  logout.addEventListener('click', async (e) => {
    e.preventDefault();
    setCurrentUser(null);
    updateNavbar();
    await loadEvents();
  });
}

// --- Category → Icon mapping ---
const CATEGORY_MAP = {
  sport:    { label: 'Sport', icon: 'assets/sport.svg' },
  music:    { label: 'Musik', icon: 'assets/music.svg' },
  musik:    { label: 'Musik', icon: 'assets/music.svg' },
  gaming:   { label: 'Gaming', icon: 'assets/gaming.svg' },
  learning: { label: 'Lernen', icon: 'assets/learn.svg' },
  lernen:   { label: 'Lernen', icon: 'assets/learn.svg' },
  culture:  { label: 'Kunst & Kultur', icon: 'assets/culture.svg' },
  'kunst & kultur': { label: 'Kunst & Kultur', icon: 'assets/culture.svg' }
};

// --- Join State (Prototype) ---
function joinKey(userId, eventId) {
  return `joinapp.joined.${userId}.${eventId}`;
}
function isJoined(userId, eventId) {
  return localStorage.getItem(joinKey(userId, eventId)) === '1';
}
function setJoined(userId, eventId, value) {
  localStorage.setItem(joinKey(userId, eventId), value ? '1' : '0');
}

// --- Favorites ---
async function addFavorite(eventId, userId) {
  await fetch(`/users/${userId}/${eventId}/favorites`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
}

async function deleteFavorite(eventId, userId) {
  await fetch(`/users/${userId}/${eventId}/favorites`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' }
  });
}

// --- UI Card ---
function createEventCard(event) {
  const rawCategory = String(event.category ?? '').trim().toLowerCase();
  const category = CATEGORY_MAP[rawCategory] ?? {
    label: rawCategory || 'Unbekannt',
    icon: 'assets/music.svg'
  };

  const card = document.createElement('article');
  card.className = 'event-card';

  // HEADER
  const header = document.createElement('div');
  header.className = 'event-media';

  const favBtn = document.createElement('button');
  favBtn.className = 'event-fav';
  favBtn.type = 'button';
  favBtn.setAttribute('aria-label', 'Favorit');

  favBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>
    </svg>
  `;

  const favKey = `joinapp.fav.${event.id}`;
  favBtn.classList.toggle('active', localStorage.getItem(favKey) === '1');

  favBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const user = getCurrentUser();
    if (!user) {
      alert('Bitte zuerst einloggen, um Favoriten zu nutzen.');
      return;
    }

    const isActive = favBtn.classList.contains('active');
    try {
      if (isActive) {
        favBtn.classList.remove('active');
        localStorage.setItem(favKey, '0');
        await deleteFavorite(event.id, user.id);
      } else {
        favBtn.classList.add('active');
        localStorage.setItem(favKey, '1');
        await addFavorite(event.id, user.id);
      }
    } catch (err) {
      console.error(err);
      alert('Fehler beim Favorit speichern.');
    }
  });

  const icon = document.createElement('img');
  icon.className = 'event-cat-icon';
  icon.src = category.icon;
  icon.alt = category.label;

  const badge = document.createElement('span');
  badge.className = 'event-badge';
  badge.textContent = category.label;

  header.appendChild(favBtn);
  header.appendChild(icon);
  header.appendChild(badge);

  // BODY
  const body = document.createElement('div');
  body.className = 'event-body';

  const title = document.createElement('h3');
  title.className = 'event-title';
  title.textContent = event.title;

  const meta = document.createElement('ul');
  meta.className = 'event-meta';

  const date = new Date(event.event_date).toLocaleString('de-AT', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const currentParticipants = event.current_participants ?? 0;

  meta.innerHTML = `
    <li class="meta-item">
      <span class="meta-label">Datum</span>
      <span class="meta-value">${date}</span>
    </li>
    <li class="meta-item">
      <span class="meta-label">Ort</span>
      <span class="meta-value">${event.location}</span>
    </li>
    <li class="meta-item">
      <span class="meta-label">Teilnehmer</span>
      <span class="meta-value">${currentParticipants}/${event.max_participants}</span>
    </li>
    <li class="meta-item">
      <span class="meta-label">Preis</span>
      <span class="meta-value">${event.price === 0 ? 'Gratis' : `${event.price} €`}</span>
    </li>
    <li class="meta-item">
      <span class="meta-label">Dauer</span>
      <span class="meta-value">${event.duration} min</span>
    </li>
  `;

  const description = document.createElement('p');
  description.textContent = event.description || '';

  // ACTIONS
  const actions = document.createElement('div');
  actions.className = 'event-actions';

  const joinBtn = document.createElement('button');
  joinBtn.className = 'btn-primary';
  joinBtn.type = 'button';

  const chatBtn = document.createElement('button');
  chatBtn.type = 'button';
  chatBtn.textContent = 'Chat';

  // initial label
  const user = getCurrentUser();
  if (user && isJoined(user.id, event.id)) joinBtn.textContent = LABEL_CANCEL;
  else joinBtn.textContent = LABEL_JOIN;

  joinBtn.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!user) {
      alert('Bitte melde dich an, um zu joinen oder zu canceln.');
      return;
    }

    const currentlyJoined = isJoined(user.id, event.id);

    // disable button while processing
    joinBtn.disabled = true;

    try {
      if (!currentlyJoined) {
        // JOIN
        const r = await fetch(`/events/${event.id}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id })
        });

        const data = await r.json().catch(() => ({}));

        if (!r.ok) {
          // falls Backend sagt "already joined" -> local state fixen
          if ((data.error || '').toLowerCase().includes('already joined')) {
            setJoined(user.id, event.id, true);
          } else {
            throw new Error(data.error || 'Join fehlgeschlagen');
          }
        } else {
          setJoined(user.id, event.id, true);
        }

      } else {
        // CANCEL
        const r = await fetch(`/events/${event.id}/cancel`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id })
        });

        const data = await r.json().catch(() => ({}));

        if (!r.ok) {
          if ((data.error || '').toLowerCase().includes('not registered')) {
            setJoined(user.id, event.id, false);
          } else {
            throw new Error(data.error || 'Cancel fehlgeschlagen');
          }
        } else {
          setJoined(user.id, event.id, false);
        }
      }

      // update UI label
      joinBtn.textContent = isJoined(user.id, event.id) ? LABEL_CANCEL : LABEL_JOIN;

      await loadEvents();
    } catch (err) {
      console.error(err);
      alert('Fehler: ' + err.message);
    } finally {
      joinBtn.disabled = false;
    }
  });

  chatBtn.addEventListener('click', () => {
    window.location.href = `/chatRoom/index.html?eventId=${event.id}`;
  });

  actions.appendChild(joinBtn);

  // ADMIN delete
  if (getCurrentUser()?.role === 'ADMIN') {
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Delete';

    deleteBtn.addEventListener('click', async () => {
      const user = getCurrentUser();
      if (!user || user.role !== 'ADMIN') {
        alert('Du hast keine Berechtigung, dieses Event zu löschen.');
        return;
      }

      const r = await fetch(`/events/${event.id}`, { method: 'DELETE' });
      if (r.ok) loadEvents();
    });

    actions.appendChild(deleteBtn);
  }

  actions.appendChild(chatBtn);

  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(description);
  body.appendChild(actions);

  card.appendChild(header);
  card.appendChild(body);

  return card;
}

// Load events
async function loadEvents() {
  const listElement = document.getElementById('event-list');
  if (!listElement) return;

  listElement.textContent = 'Loading events...';

  try {
    const response = await fetch('/events');
    if (!response.ok) throw new Error('HTTP error ' + response.status);

    const events = await response.json();
    listElement.textContent = '';

    if (!events.length) {
      listElement.textContent = 'No events found.';
      return;
    }

    events.forEach(event => {
      listElement.appendChild(createEventCard(event));
    });
  } catch (err) {
    console.error(err);
    listElement.textContent = 'Error loading events. Check console.';
  }
}

// Start
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  setupLogout();
  loadEvents();
});
