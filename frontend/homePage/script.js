// frontend/homepage/script.js
const CANCEL_TEXT = window.i18n('btn_cancel');

function getCurrentUser() {
  return window.JoinAppAuth?.getCurrentUser?.() || null;
}
// --- Category → Icon mapping ---
const CATEGORY_MAP = {
  sport: { label: window.i18n('cat_sport'), icon: '/assets/sport.svg' },
  musik: { label: window.i18n('cat_music'), icon: '/assets/music.svg' },
  music: { label: window.i18n('cat_music'), icon: '/assets/music.svg' },
  gaming: { label: window.i18n('cat_gaming'), icon: '/assets/gaming.svg' },
  lernen: { label: window.i18n('cat_learn'), icon: '/assets/learn.svg' },
  learning: { label: window.i18n('cat_learn'), icon: '/assets/learn.svg' },
  culture: { label: window.i18n('cat_culture'), icon: '/assets/culture.svg' },
  'kunst & kultur': { label: window.i18n('cat_culture'), icon: '/assets/culture.svg' }
};
function createEventCard(event) {
  const rawCategory = String(event.category ?? '').trim().toLowerCase();
  const category = CATEGORY_MAP[rawCategory] ?? {
    label: rawCategory || 'Unbekannt',
    icon: '/assets/music.svg'
  };
  getCurrentUser();
  const card = document.createElement('article');
  card.className = 'event-card';
  const user = getCurrentUser();
  // HEADER
  const header = document.createElement('div');
  header.className = 'event-media';

  const editBtn = document.createElement('button');
  editBtn.className = 'event-fav edit-btn'; // Use the same base class 'event-fav' for styling
  editBtn.type = 'button';
  editBtn.setAttribute('aria-label', 'Edit Event');

  const editIcon = document.createElement('img');
  editIcon.src = '../assets/icons/edit.svg';
  editIcon.style.width = '20px';
  editIcon.style.height = '20px';
  editBtn.appendChild(editIcon);

  editBtn.addEventListener('click', () => {
    window.location.href = `/editEvent/index.html?eventId=${event.id}`;
  })

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'event-fav delete-btn'; // gleiche Basis wie fav/edit
  deleteBtn.type = 'button';
  deleteBtn.setAttribute('aria-label', 'Event löschen');
  deleteBtn.title = 'Löschen';

  const deleteIcon = document.createElement('img');
  deleteIcon.src = '/assets/trash.svg';
  deleteIcon.style.width = '20px';
  deleteIcon.style.height = '20px';
  deleteBtn.appendChild(deleteIcon);

deleteBtn.addEventListener('click', async (e) => {
  e.preventDefault();
  e.stopPropagation();

  const user = getCurrentUser();
  const isOwn = user && String(user.id) === String(event.organizer_id);
  const isAdmin = user && user.role === 'ADMIN';

  if (!user || (!isAdmin && !isOwn)) {
    alert('Du hast keine Berechtigung, dieses Event zu löschen.');
    return;
  }

  const confirmed = confirm('Event wirklich löschen?');
  if (!confirmed) return;

  const response = await fetch(`/events/${event.id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: user.id })
  });

  if (response.ok) {
    loadEvents();
  } else {
    alert('Fehler beim Löschen des Events.');
  }
});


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
      alert('Bitte einloggen um Favoriten zu speichern.');
      window.location.href = '/login';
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

  const controlsContainer = document.createElement('div');
  controlsContainer.className = 'event-controls';

  const isOwn = user?.id === event.organizer_id;
  const isAdmin = user?.role === 'ADMIN';

  // Add classes
  controlsContainer.appendChild(favBtn);

  if (isAdmin || isOwn) {
    controlsContainer.appendChild(editBtn);
    controlsContainer.appendChild(deleteBtn);
  }


  header.appendChild(controlsContainer)
  header.appendChild(icon);
  header.appendChild(badge);
  /*
    controlsContainer.appendChild(favBtn);
    if (user?.id === event.organizer_id) {
      controlsContainer.appendChild(editBtn);
    }
    header.appendChild(controlsContainer)
    header.appendChild(icon);
    header.appendChild(badge);
  */

  // BODY
  const body = document.createElement('div');
  body.className = 'event-body';

  const title = document.createElement('h3');
  title.className = 'event-title';
  title.textContent = event.title;

  const meta = document.createElement('ul');
  meta.className = 'event-meta';

  const d = new Date(event.event_date);

  const dateOnly = d.toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeOnly = d.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' });

  // location split: "Straße 9/17, 1220 Wien" => ["Straße 9/17", "1220 Wien"]
  const locationRaw = String(event.location || '').trim();
  const [streetPart, cityPart] = locationRaw.split(',').map(s => s?.trim()).filter(Boolean);

  const street = streetPart || locationRaw;          // fallback
  const city = cityPart || '';                       // fallback leer

  const currentParticipants = event.current_participants ?? 0;

  meta.innerHTML = `
    <li class="meta-item">
      <span class="meta-label">${window.i18n('label_date')}</span>
      <span class="meta-value">${dateOnly}</span>
    </li>

    <li class="meta-item">
      <span class="meta-label">Uhrzeit</span>
      <span class="meta-value">${timeOnly}</span>
    </li>

    <li class="meta-item">
      <span class="meta-label">${window.i18n('label_location')}</span>
      <span class="meta-value meta-city">${city || '-'}</span>
    </li>

    <li class="meta-item">
      <span class="meta-label">Adresse</span>
      <span class="meta-value meta-street" title="${street}">${street || '-'}</span>
    </li>

    <li class="meta-item">
      <span class="meta-label">${window.i18n('label_participants')}</span>
      <span class="meta-value">${currentParticipants}/${event.max_participants}</span>
    </li>

    <li class="meta-item">
      <span class="meta-label">${window.i18n('label_price')}</span>
      <span class="meta-value">${event.price === 0 ? window.i18n('free') : `${event.price} €`}</span>
    </li>

    <li class="meta-item">
      <span class="meta-label">${window.i18n('label_duration')}</span>
      <span class="meta-value">${event.duration} min</span>
    </li>
  `;


  /*const description = document.createElement('p');
  description.textContent = event.description;*/

  // ACTIONS
  const actions = document.createElement('div');
  actions.className = 'event-actions';


  //Details Button
  const detailsButton = document.createElement('button');
  detailsButton.type = 'button';
  detailsButton.className = 'btn-primary btn-details';

  detailsButton.innerHTML = `
    <span class="details-icon-wrap" aria-hidden="true">
      <img class="details-icon" src="/assets/info.svg" alt="">
    </span>
    <span>Details</span>
  `;

  detailsButton.addEventListener('click', () => {
    window.location.href = `/eventPage/index.html?id=${event.id}`;
  }); 
  
  actions.appendChild(detailsButton);

  const chatButton = document.createElement('button');
  chatButton.type = 'button';
  chatButton.className = 'btn-chat-icon';
  chatButton.setAttribute('aria-label', 'Chat');

  chatButton.innerHTML = `<img src="/assets/chat.svg" alt="">`;

  chatButton.addEventListener('click', () => {
    const user = getCurrentUser();

    //Wenn NICHT eingeloggt -> zum Login schicken
    if (!user) {
      alert('Bitte logge dich ein, um den Chat zu verwenden.');
      window.location.href = '/login';
      return;
    }

    //Eingeloggt -> Chat öffnen
    window.location.href = `/chatRoom/index.html?eventId=${event.id}`;
  });

  actions.appendChild(chatButton);

  

  body.appendChild(title);
  body.appendChild(meta);
  //body.appendChild(description);
  body.appendChild(actions);

  card.appendChild(header);
  card.appendChild(body);

  return card;
}

async function loadEvents() {
  const listElement = document.getElementById('event-list');
  if (!listElement) return;

  listElement.textContent = window.i18n('loading_events');

  try {
    const response = await fetch('/events');
    if (!response.ok) throw new Error('HTTP error ' + response.status);

    const events = await response.json();
    listElement.textContent = '';

    if (!events.length) {
      listElement.textContent = 'No events found.';
      return;
    }

    events
      .filter(e => new Date(e.event_date) >= new Date())
      .sort((a, b) => new Date(a.event_date) - new Date(b.event_date))
      .slice(0, 6)
      .forEach((event) => listElement.appendChild(createEventCard(event)));

  } catch (err) {
    console.error(err);
    listElement.textContent = window.i18n('no_events_found');
  }
}

async function addFavorite(eventId, userId) {
  const token = window.JoinAppAuth?.getToken?.() || localStorage.getItem('joinapp_token');
  const res = await fetch(`/users/${userId}/${eventId}/favorites`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ userId, eventId })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

async function deleteFavorite(eventId, userId) {
  const token = window.JoinAppAuth?.getToken?.() || localStorage.getItem('joinapp_token');
  const res = await fetch(`/users/${userId}/${eventId}/favorites`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ userId, eventId })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await syncFavoritesToLocalStorage();
  } catch (e) {
    console.warn("Favorites sync failed:", e.message);
  }

  
  if (window.location.pathname.startsWith('/all-events')) return;

  loadEvents();
});


async function fetchFavoritesForUser(userId) {
  const token = window.JoinAppAuth?.getToken?.() || localStorage.getItem('joinapp_token');

  const res = await fetch(`/users/${userId}/favorites`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  const data = await res.json().catch(() => ([]));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data; // array of events
}

async function syncFavoritesToLocalStorage() {
  const user = getCurrentUser();
  if (!user) return;

  const favEvents = await fetchFavoritesForUser(user.id);
  const favSet = new Set(favEvents.map(e => String(e.id)));

  // 1) alle bestehenden fav keys dieses users löschen/auf 0 setzen
  const prefix = `joinapp.fav.${user.id}.`;
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) localStorage.removeItem(k);
  }

  // 2) die DB favorites als "1" setzen
  for (const eventId of favSet) {
    localStorage.setItem(`${prefix}${eventId}`, '1');
  }
}

