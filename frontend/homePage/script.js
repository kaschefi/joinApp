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
  editIcon.src = 'assets/edit.svg';
  editIcon.style.width = '20px';
  editIcon.style.height = '20px';
  editBtn.appendChild(editIcon);

  editBtn.addEventListener('click', () => {
    window.location.href = `/editEvent/index.html?eventId=${event.id}`;
  })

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

  const date = new Date(event.event_date).toLocaleString('de-AT', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const currentParticipants = event.current_participants ?? 0;

  meta.innerHTML = `
  <li class="meta-item"><span class="meta-label">${window.i18n('label_date')}</span><span class="meta-value">${date}</span></li>
  <li class="meta-item"><span class="meta-label">${window.i18n('label_location')}</span><span class="meta-value">${event.location}</span></li>
  <li class="meta-item"><span class="meta-label">${window.i18n('label_participants')}</span><span class="meta-value">${currentParticipants}/${event.max_participants}</span></li>
  <li class="meta-item"><span class="meta-label">${window.i18n('label_price')}</span><span class="meta-value">${event.price === 0 ? window.i18n('free') : `${event.price} €`}</span></li>
  <li class="meta-item"><span class="meta-label">${window.i18n('label_duration')}</span><span class="meta-value">${event.duration} min</span></li>
`;

  const description = document.createElement('p');
  description.textContent = event.description;

  // ACTIONS
  const actions = document.createElement('div');
  actions.className = 'event-actions';


  const joinKey = user ? `joinapp.join.${user.id}.${event.id}` : null;
  const isJoined = joinKey ? localStorage.getItem(joinKey) === '1' : false;

  const joinButton = document.createElement('button');
  joinButton.className = 'btn-primary btn-join';
  joinButton.type = 'button';
  joinButton.textContent = isJoined ? CANCEL_TEXT : 'Joinen';

  joinButton.addEventListener('click', async () => {
    window.location.href = `/eventPage/index.html?id=${event.id}`;
    /*
    
        const user = getCurrentUser();
        if (!user) {
          alert('Bitte melde dich an, um einem Event beizutreten.');
          window.location.href = '/login';
          return;
        }
    
        const key = `joinapp.join.${user.id}.${event.id}`;
        const currentlyJoined = localStorage.getItem(key) === '1';
    
        const url = currentlyJoined ? `/events/${event.id}/cancel` : `/events/${event.id}/join`;
    
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id })
        });
    
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          alert(data.error || 'Fehler.');
          return;
        }
    
        localStorage.setItem(key, currentlyJoined ? '0' : '1');
        await loadEvents();
    */
  });

  const chatButton = document.createElement('button');
  chatButton.type = 'button';
  chatButton.textContent = 'Chat';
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


  actions.appendChild(joinButton);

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

  actions.appendChild(chatButton);

  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(description);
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

    events.forEach((event) => listElement.appendChild(createEventCard(event)));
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

