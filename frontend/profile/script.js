// frontend/profile/script.js
const STORAGE_KEY_USER = 'joinapp.currentUser';
const STORAGE_KEY_TOKEN = 'joinapp_token';

const $ = (id) => document.getElementById(id);

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function getToken() {
  return localStorage.getItem(STORAGE_KEY_TOKEN) || null;
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY_USER);
  if (!raw) return null;

  try {
    const u = JSON.parse(raw);

    // id aus storage versuchen
    let id = Number.parseInt(u?.id ?? u?.userId ?? u?.user_id, 10);

    // fallback: id aus token
    if (!Number.isFinite(id)) {
      const token = getToken();
      const payload = token ? decodeJwtPayload(token) : null;
      id = Number.parseInt(payload?.id ?? payload?.userId ?? payload?.user_id, 10);

      if (Number.isFinite(id)) {
        const fixed = { ...u, id };
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(fixed));
        return fixed;
      }
      return null;
    }

    return { ...u, id };
  } catch {
    return null;
  }
}

function fmtDate(d) {
  try {
    return new Date(d).toLocaleString('de-AT', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return d;
  }
}

function formatCalDate(dateInput) {
  const date = new Date(dateInput);

  // Example result: 20260115T143000Z
  return date.toISOString().replace(/-|:|\.\d+/g, "");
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

// --- APIs ---
async function apiGet(url) {
  const res = await fetch(url, { headers: { ...authHeaders() } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

async function apiSend(url, method, body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
async function addFavorite(eventId, userId) {
  const token = getToken();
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
  const confirmed = confirm('Möchtest du dieses Event wirklich aus deiner Favoritenliste entfernen?');
  if (!confirmed) return;
  const token = getToken();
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
  localStorage.removeItem(`joinapp.fav.${eventId}`);
  localStorage.removeItem(`joinapp.fav.${userId}.${eventId}`);
  return data;
}

// --- UI render helpers ---
function eventItemHtml(e, showFavBtn = false) {
  const topAction = showFavBtn ? `
    <button class="event-fav active" data-id="${e.id}" type="button" aria-label="Favorit">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>
      </svg>
    </button>
  ` : `<div class="pill">${e.category}</div>`;

  return `
    <div class="item">
      <div class="item-top">
        <div class="title">${e.title}</div>
        ${topAction}
      </div>
      <div class="meta">
        <span>📅 ${fmtDate(e.event_date)}</span>
        <span>📍 ${e.location}</span>
      </div>
      <div class="meta">
        <span>💶 ${e.price ?? 0}€</span>
        <span>👥 ${e.current_participants ?? 0}/${e.max_participants ?? '-'}</span>
      </div>
      <div class="actions">
        <a class="btn-primary btn-details" id="event-btn" href="/eventPage/index.html?id=${e.id}">
          <span class="details-icon-wrap" aria-hidden="true"></span>
          <span>${window.i18n('show-event')}</span>
        </a>
      </div>
    </div>
  `;
}

// --- REPORTS ---

function renderReportItem(r) {
  const eventTitle = r.event_title ?? `Event #${r.event_id ?? '–'}`;
  const reporter = r.reporter_username ?? `User #${r.reporter_id ?? '–'}`;
  const date = r.sent_at ? fmtDate(r.sent_at) : '–';
  const text = r.report_text ?? '–';

  return `
    <div class="item">
      <div class="item-top">
        <div class="title">${eventTitle}</div>
      </div>
      <div class="meta">
        <span> ${text}</span>
      </div>
      <div class="meta">
        <span>Reporter ID: ${r.reporter_id}</span>
        <button type="button" class="btn-primary btn-show-event" data-id="${r.event_id}">
          <span class="details-icon-wrap" aria-hidden="true"></span>
          <span>${window.i18n('show-event')}</span>
        </button>
      </div>
    </div>
  `;
}
function wireReportButtons(container) {
  // Use the class name from the HTML above
  container.querySelectorAll('.btn-show-event').forEach(btn => {
    btn.addEventListener('click', () => {
      const eventId = btn.getAttribute('data-id');
      // This will redirect to the event page with the correct ID
      window.location.href = `/event?id=${eventId}`;
    });
  });
}
function wireFavoriteButtons(container) {
  container.querySelectorAll('.event-fav').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const eventId = btn.getAttribute('data-id');
      const user = getCurrentUser();
      if (!user) return;

      try {
        await deleteFavorite(eventId, user.id); // Call API to remove
        // Update LocalStorage to match main script sync logic
        localStorage.removeItem(`joinapp.fav.${user.id}.${eventId}`);

        // Refresh the profile UI to remove the item from the list
        await loadProfile();
      } catch (err) {
        console.error(err);
        alert(`Fehler: ${err.message}`);
      }
    });
  });
}
async function loadReports() {
  const token = localStorage.getItem('joinapp_token');

  try {
    const response = await fetch('/events/reports', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      if (response.status === 403) throw new Error("Zugriff verweigert: Nur Admins!");
      throw new Error(data.error || "Fehler beim Laden der Meldungen.");
    }

    // IMPORTANT: Return the data so loadAdminReports can use it!
    return await response.json();

  } catch (error) {
    console.error("Report Error:", error);
    showError(error.message);
    return []; // Return empty array on error to prevent map() crashes
  }
}
async function loadAdminReports() {
  const box = $('reports-list');
  if (!box) return;

  box.innerHTML = `<p class="muted">Lade…</p>`;

  // Now this will actually contain the data
  const reports = await loadReports();

  if (!Array.isArray(reports) || reports.length === 0) {
    box.innerHTML = `<p class="muted">Keine Reports vorhanden.</p>`;
    return;
  }

  // Render the items
  box.innerHTML = reports.map(renderReportItem).join('');
  wireReportButtons(box);
}

// --- ADMIN USERS ---
function renderUserItem(u) {
  const isAdminUser = (u.role === 'ADMIN');
  const isBlocked = u.is_blocked === true;

  const statusText = isBlocked ? 'Blocked' : 'Active';
  const statusIcon = isBlocked ? '⛔' : '✅';

  const btn = isAdminUser
    ? `<button class="btn-mini" disabled>Admin kann nicht blockiert werden</button>`
    : (isBlocked
      ? `<button class="btn-mini success" data-action="unblock" data-id="${u.id}">Unblock</button>`
      : `<button class="btn-mini danger" data-action="block" data-id="${u.id}">Block</button>`
    );

  return `
    <div class="item">
      <div class="user-row">
        <div>
          <div class="item-top">
            <div class="title">${u.username} (ID: ${u.id})</div>
            <div class="pill">${u.role}</div>
          </div>
          <div class="user-small">
            <span>📧 ${u.email ?? '–'}</span>
            <span>${statusIcon} ${statusText}</span>
          </div>
        </div>
        <div>${btn}</div>
      </div>
    </div>
  `;
}

function wireAdminUserButtons(container) {
  container.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      const username = btn.closest('.item').querySelector('.title').textContent;

      // Confirmation Logic
      const message = action === 'block'
        ? `Bist du sicher, dass du "${username}" sperren möchtest?`
        : `Möchtest du "${username}" wieder freischalten?`;

      if (!confirm(message)) return; // Stop if the user clicks "Cancel"

      try {
        if (action === 'block') await apiSend(`/users/${id}/block`, 'PUT');
        if (action === 'unblock') await apiSend(`/users/${id}/unblock`, 'PUT');
        // Refresh the list to show updated status
        await loadAdminUsers();
      } catch (err) {
        alert(`Fehler: ${err.message}`);
      }
    });
  });
}

let ADMIN_USERS_CACHE = [];

function renderUsers(list) {
  const box = $('admin-users');
  if (!box) return;

  if (!list || list.length === 0) {
    box.innerHTML = `<p class="muted">Keine Users gefunden.</p>`;
    return;
  }

  box.innerHTML = list.map(renderUserItem).join('');
  wireAdminUserButtons(box);
}

async function loadAdminUsers() {
  const box = $('admin-users');
  if (!box) return;

  box.innerHTML = `<p class="muted">Lade…</p>`;
  const users = await apiGet('/users');
  ADMIN_USERS_CACHE = Array.isArray(users) ? users : [];
  renderUsers(ADMIN_USERS_CACHE);
}

function initUserSearch() {
  const input = $('admin-user-search');
  if (!input) return;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) return renderUsers(ADMIN_USERS_CACHE);

    const filtered = ADMIN_USERS_CACHE.filter(u => {
      const username = String(u.username ?? '').toLowerCase();
      const email = String(u.email ?? '').toLowerCase();
      const idStr = String(u.id ?? '');
      return username.includes(q) || email.includes(q) || idStr.includes(q);
    });

    renderUsers(filtered);
  });
}

// --- MAIN ---
async function loadProfile() {
  if (!$('p-id') || !$('p-username') || !$('p-role')) return;

  const user = getCurrentUser();
  const token = getToken();

  if (!user || !token) {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    window.location.href = '/login';
    return;
  }

  const u = await apiGet(`/users/${user.id}`);

  $('p-id').textContent = u.id ?? user.id;
  $('p-username').textContent = u.username ?? user.username;
  if ($('p-email')) $('p-email').textContent = u.email ?? '–';
  $('p-role').textContent = u.role ?? user.role ?? '–';

  // Joined
  if ($('joined-list')) {
    const joined = await apiGet(`/users/${user.id}/joined`);
    $('joined-list').innerHTML = (!joined || joined.length === 0)
      ? `<p class="muted">Du hast noch keine Events gejoined.</p>`
      : joined.map(e => eventItemHtml(e, false)).join('');
    const exportCalendarBtn = document.getElementById('export-cal');
    exportCalendarBtn.addEventListener('click', () => exportToIcs(joined));
  }

  // Favs
  if ($('fav-list')) {
    const favs = await apiGet(`/users/${user.id}/favorites`);
    const listElement = $('fav-list');
    listElement.innerHTML = (!favs || favs.length === 0)
      ? `<p class="muted">Keine Favorites gespeichert.</p>`
      : favs.map(e => eventItemHtml(e, true)).join(''); // Pass 'true' to show heart

    wireFavoriteButtons(listElement); // Wire the click listeners
  }

  const isAdmin = (u.role || user.role) === 'ADMIN';

  // Right admin panel
  if ($('admin-panel')) $('admin-panel').style.display = isAdmin ? 'block' : 'none';

  // Left reports block
  if ($('admin-reports-block')) $('admin-reports-block').style.display = isAdmin ? 'block' : 'none';
  if ($('admin-reports-divider')) $('admin-reports-divider').style.display = isAdmin ? 'block' : 'none';

  if (isAdmin) {
    // Stats (nur wenn vorhanden)
    const statsBox = $('admin-stats');
    if (statsBox) {
      const stats = await apiGet('/users/admin/stats');
      statsBox.innerHTML = `
        <div class="info-item"><span>Users</span><b>${stats.users_count ?? 0}</b></div>
        <div class="info-item"><span>Events</span><b>${stats.events_count ?? 0}</b></div>
        <div class="info-item"><span>Participations</span><b>${stats.participations_count ?? 0}</b></div>
        <div class="info-item"><span>Favorites</span><b>${stats.favorites_count ?? 0}</b></div>
        <div class="info-item"><span>Chat Messages</span><b>${stats.messages_count ?? 0}</b></div>
      `;
    }

    await loadAdminUsers();
    initUserSearch();
    await loadAdminReports();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadProfile().catch(err => {
    console.error(err);
    alert(`Profil konnte nicht geladen werden: ${err.message}`);
  });

  $('reload-favs')?.addEventListener('click', () => loadProfile().catch(console.error));
  $('reload-reports')?.addEventListener('click', () => loadAdminReports().catch(e => alert(e.message)));

  // Username ändern
  $('form-username')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    const msg = $('msg-username');
    if (msg) msg.textContent = '';

    const newUsername = $('new-username')?.value?.trim();
    const password = $('username-password')?.value;

    try {
      await apiSend(`/users/${user.id}/change/username`, 'PUT', { newUsername, password });
      if (msg) msg.textContent = 'Username gespeichert ✅';
      await loadProfile();
    } catch (err) {
      if (msg) msg.textContent = `Fehler: ${err.message}`;
    }
  });

  // Passwort ändern
  $('form-password')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    const msg = $('msg-password');
    if (msg) msg.textContent = '';

    const oldPassword = $('old-password')?.value;
    const newPassword = $('new-password')?.value;

    try {
      await apiSend(`/users/${user.id}/change/password`, 'PUT', { oldPassword, newPassword });
      if (msg) msg.textContent = 'Passwort gespeichert ✅';
    } catch (err) {
      if (msg) msg.textContent = `Fehler: ${err.message}`;
    }
  });

  // Account löschen
  $('btn-delete')?.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!confirm('Willst du deinen Account wirklich löschen?')) return;

    try {
      await apiSend(`/users/delete/account/${user.id}`, 'DELETE');
      localStorage.removeItem(STORAGE_KEY_USER);
      localStorage.removeItem(STORAGE_KEY_TOKEN);
      window.location.href = '/';
    } catch (err) {
      alert(`Fehler: ${err.message}`);
    }
  });
});
