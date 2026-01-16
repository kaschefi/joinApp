// frontend/profile/script.js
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

function fmtDate(d) {
  try {
    return new Date(d).toLocaleString('de-AT', { dateStyle: 'medium', timeStyle: 'short' });
  } catch { return d; }
}

function eventItemHtml(e) {
  return `
    <div class="item">
      <div class="item-top">
        <div class="title">${e.title}</div>
        <div class="pill">${e.category}</div>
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
        <a class="btn-outline small" href="/event?id=${e.id}">Öffnen</a>
      </div>
    </div>
  `;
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

async function loadProfile() {
  const user = getCurrentUser();
  const token = getToken();

  if (!user || !token) {
    window.location.href = '/login';
    return;
  }

  const u = await apiGet(`/users/${user.id}`);

  document.getElementById('p-id').textContent = u.id ?? user.id;
  document.getElementById('p-username').textContent = u.username ?? user.username;
  document.getElementById('p-email').textContent = u.email ?? '–';
  document.getElementById('p-role').textContent = u.role ?? user.role ?? '–';

  // localStorage username sync
  if (u.username && u.username !== user.username) {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify({ ...user, username: u.username }));
    window.JoinAppAuth?.updateNavbar?.();
  }

  await loadJoined();
  await loadFavs();
}

async function loadJoined() {
  const user = getCurrentUser();
  const box = document.getElementById('joined-list');
  box.innerHTML = `<p class="muted">Lade…</p>`;

  const joined = await apiGet(`/users/${user.id}/joined`);
  if (!joined || joined.length === 0) {
    box.innerHTML = `<p class="muted">Du hast noch keine Events gejoined.</p>`;
    return;
  }
  box.innerHTML = joined.map(eventItemHtml).join('');
}

async function loadFavs() {
  const user = getCurrentUser();
  const box = document.getElementById('fav-list');
  box.innerHTML = `<p class="muted">Lade…</p>`;

  const favs = await apiGet(`/users/${user.id}/favorites`);
  if (!favs || favs.length === 0) {
    box.innerHTML = `<p class="muted">Keine Favorites gespeichert.</p>`;
    return;
  }
  box.innerHTML = favs.map(eventItemHtml).join('');
}

document.getElementById('reload-favs').addEventListener('click', () => loadFavs().catch(console.error));

// Auto-Reload wenn irgendwo Favorites geändert wurden
window.addEventListener('storage', (e) => {
  if (e.key === 'joinapp.favsChanged') {
    loadFavs().catch(console.error);
  }
  if (e.key === 'joinapp.joinChanged') {
    loadJoined().catch(console.error);
  }
});

// Username ändern
document.getElementById('form-username').addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  const msg = document.getElementById('msg-username');
  msg.textContent = '';

  const newUsername = document.getElementById('new-username').value.trim();
  const password = document.getElementById('username-password').value;

  try {
    const result = await apiSend(`/users/${user.id}/change/username`, 'PUT', { newUsername, password });

    // localStorage + navbar updaten
    const updatedUser = { ...user, username: result.username || newUsername };
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updatedUser));
    window.JoinAppAuth?.updateNavbar?.();

    msg.textContent = 'Username gespeichert ✅';
    document.getElementById('new-username').value = '';
    document.getElementById('username-password').value = '';
    await loadProfile();
  } catch (err) {
    msg.textContent = `Fehler: ${err.message}`;
  }
});

// Passwort ändern
document.getElementById('form-password').addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  const msg = document.getElementById('msg-password');
  msg.textContent = '';

  const oldPassword = document.getElementById('old-password').value;
  const newPassword = document.getElementById('new-password').value;

  try {
    await apiSend(`/users/${user.id}/change/password`, 'PUT', { oldPassword, newPassword });
    msg.textContent = 'Passwort gespeichert ✅';
    document.getElementById('old-password').value = '';
    document.getElementById('new-password').value = '';
  } catch (err) {
    msg.textContent = `Fehler: ${err.message}`;
  }
});

// Account löschen
document.getElementById('btn-delete').addEventListener('click', async () => {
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

document.addEventListener('DOMContentLoaded', () => {
  loadProfile().catch(err => {
    console.error(err);
    alert(`Profil konnte nicht geladen werden: ${err.message}`);
  });

  const exportCalendarBtn = document.getElementById('export-cal'); 
  exportCalendarBtn.addEventListener('click', async () => {
    const user = getCurrentUser();
    const joined = await apiGet(`/users/${user.id}/joined`);
    exportToIcs(joined);
  });
});
