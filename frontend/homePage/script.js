// frontend/homepage/script.js

const STORAGE_KEY_USER = 'joinapp.currentUser';

// ---------- Auth Helpers ----------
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

  updateNavbarAuthUI();
}

function clearJoinFlagsForUser(userId) {
  // optional: join/cancel flags für diesen user wegwerfen
  const prefix = `joinapp.joined.${userId}.`;
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) keysToRemove.push(k);
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
}

function updateNavbarAuthUI() {
  const user = getCurrentUser();

  const greeting = document.getElementById('user-greeting');
  const loginLink = document.getElementById('login-link');
  const signupLink = document.getElementById('signup-link');
  const logoutLink = document.getElementById('logout-link');

  if (!greeting || !loginLink || !signupLink || !logoutLink) return;

  if (user) {
    greeting.style.display = 'inline-block';
    greeting.textContent = `Hallo, ${user.username}!`;

    loginLink.style.display = 'none';
    signupLink.style.display = 'none';

    logoutLink.style.display = 'inline-block';
  } else {
    greeting.style.display = 'none';
    greeting.textContent = '';

    loginLink.style.display = 'inline-block';
    signupLink.style.display = 'inline-block';

    logoutLink.style.display = 'none';
  }
}

function setupLogoutHandler() {
  const logoutLink = document.getElementById('logout-link');
  if (!logoutLink) return;

  logoutLink.addEventListener('click', async (e) => {
    e.preventDefault();

    const user = getCurrentUser();
    if (user) clearJoinFlagsForUser(user.id);

    setCurrentUser(null);
    await loadEvents();
  });
}

// ---------- Category → Icon mapping ----------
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

// ---------- Join-State (Prototype) ----------
function joinKey(userId, eventId) {
  return `joinapp.joined.${userId}.${eventId}`;
}

function isJoinedLocal(userId, eventId) {
  return localStorage.getItem(joinKey(userId, eventId)) === '1';
}

function setJoinedLocal(userId, eventId, joined) {
  localStorage.setItem(joinKey(userId, eventId), joined ? '1' : '0');
}

// ---------- UI: Event Card ----------
function createEventCard(event) {
  const rawCategory = String(event.category ?? '').trim().toLowerCase();
  const category = CATEGORY_MAP[rawCategory] ?? { label: rawCategory || 'Unbekannt', icon: 'assets/music.svg' };

  const card = document.createElement('article');
  card.className = 'event-card';

  // ----- HEADER -----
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
      alert('Bitte melde dich an, um Favoriten zu speichern.');
      return;
    }

    const isActive = favBtn.classList.contains('active');

    try {
      if (isActive) {
        favBtn.classList.remove('active');
        localStorage.setItem(favKey, '0');
        await deletefavorite(event.id, user.id);
      } else {
        favBtn.classList.add('active');
        localStorage.setItem(favKey, '1');
        await addFavorite(event.id, user.id);
      }
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
      alert('Something went wrong updating your favorites.');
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

  // ----- BODY -----
  const body = document.createElement('div');
  body.className = 'event-body';

  const title = document.createElement('h3');
  title.className = 'event-title';
  title.textContent = event.title;

  const meta = document.createElement('ul');
  meta.className = 'event-meta';

  const date = new Date(event.event_date).toLocaleString('de-AT', { dateStyle: 'medium', timeStyle: 'short' });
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
  description.textContent = event.description;

  // ----- ACTIONS -----
  const actions = document.createElement('div');
  actions.className = 'event-actions';

  const joinButton = document.createElement('button');
  joinButton.className = 'btn-primary';
  joinButton.type = 'button';
  joinButton.textContent = 'Joinen';

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.textContent = 'Canceln';
  cancelButton.className = 'btn-secondary-action';

  const chatButton = document.createElement('button');
  chatButton.type = 'button';
  chatButton.textContent = 'Chat';

  function refreshJoinCancelButtons() {
    const user = getCurrentUser();
    if (!user) {
      joinButton.style.display = 'block';
      cancelButton.style.display = 'none';
      return;
    }

    const joined = isJoinedLocal(user.id, event.id);
    joinButton.style.display = joined ? 'none' : 'block';
    cancelButton.style.display = joined ? 'block' : 'none';
  }

  joinButton.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!user) {
      alert('Bitte melde dich an, um einem Event beizutreten.');
      return;
    }

    const response = await fetch(`/events/${event.id}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id })
    });

    if (response.ok) {
      setJoinedLocal(user.id, event.id, true);
      await loadEvents();
    } else {
      const data = await response.json().catch(() => ({}));
      alert(data.error || 'Join fehlgeschlagen.');
    }
  });

  cancelButton.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!user) {
      alert('Bitte melde dich an, um zu canceln.');
      return;
    }

    const response = await fetch(`/events/${event.id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id })
    });

    if (response.ok) {
      setJoinedLocal(user.id, event.id, false);
      await loadEvents();
    } else {
      const data = await response.json().catch(() => ({}));
      alert(data.error || 'Canceln fehlgeschlagen.');
    }
  });

  chatButton.addEventListener('click', () => {
    window.location.href = `/chatRoom/index.html?eventId=${event.id}`;
  });

  // Admin delete
  if (getCurrentUser()?.role === 'ADMIN') {
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';

    deleteButton.addEventListener('click', async () => {
      const user = getCurrentUser();
      if (!user || user.role !== 'ADMIN') {
        alert('Du hast keine Berechtigung, dieses Event zu löschen.');
        return;
      }

      const response = await fetch(`/events/${event.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });

      if (response.ok) loadEvents();
    });

    actions.appendChild(deleteButton);
  }

  actions.appendChild(joinButton);
  actions.appendChild(cancelButton);
  actions.appendChild(chatButton);

  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(description);
  body.appendChild(actions);

  card.appendChild(header);
  card.appendChild(body);

  // beim Rendern richtig setzen
  refreshJoinCancelButtons();

  return card;
}

// ---------- Backend Calls ----------
async function loadEvents() {
  const listElement = document.getElementById('event-list');
  if (!listElement) return;

  listElement.textContent = 'Loading events...';

  try {
    const response = await fetch('/events');
    if (!response.ok) throw new Error('HTTP error ' + response.status);

    const events = await response.json();
    listElement.textContent = '';

    if (events.length === 0) {
      listElement.textContent = 'No events found.';
      return;
    }

    events.forEach(event => listElement.appendChild(createEventCard(event)));
  } catch (err) {
    console.error(err);
    listElement.textContent = 'Error loading events. Check console.';
  }
}

async function addFavorite(eventId, userId) {
  await fetch(`/users/${userId}/${eventId}/favorites`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
}

async function deletefavorite(eventId, userId) {
  await fetch(`/users/${userId}/${eventId}/favorites`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' }
  });
}

// ---------- Start ----------
document.addEventListener('DOMContentLoaded', async () => {
  updateNavbarAuthUI();
  setupLogoutHandler();
  await loadEvents();
});
