// frontend/profile/script.js
const STORAGE_KEY_USER = 'joinapp.currentUser';
const STORAGE_KEY_TOKEN = 'joinapp_token';


let adminUsersCache = [];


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
  const lang = localStorage.getItem('joinapp_lang') || 'de';
  const locale = lang === 'de' ? 'de-AT' : 'en-US';
  try {
    return new Date(d).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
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
  return date.toISOString().replace(/-|:|\.\d+/g, "");
}

function exportToIcs(events) {
  const veventBlocks = events.map(event => {
    const startTime = formatCalDate(event.event_date);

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

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JoinApp//Event Export//EN",
    veventBlocks,
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `all_events_${new Date().getTime()}.ics`;
  link.click();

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

  if ((u.role || user.role) === 'ADMIN') {
    await loadAdminPanel();
  }
}

async function loadJoined() {

  const user = getCurrentUser();
  const box = document.getElementById('joined-list');
  box.innerHTML = `<p class="muted">${window.i18n('msg_loading')}</p>`;

  const joined = await apiGet(`/users/${user.id}/joined`);
  if (!joined || joined.length === 0) {
    box.innerHTML = `<p class="muted">${window.i18n('msg_no_joined')}</p>`;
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
    box.textContent = window.i18n('nofav_msg');
    return;
  }
  box.innerHTML = favs.map(eventItemHtml).join('');
}

document.getElementById('reload-favs').addEventListener('click', () => loadFavs().catch(console.error));

// Auto-Reload wenn irgendwo Favorites geändert wurden
window.addEventListener('storage', (e) => {
  if (e.key === 'joinapp.favsChanged') loadFavs().catch(console.error);
  if (e.key === 'joinapp.joinChanged') loadJoined().catch(console.error);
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

    const updatedUser = { ...user, username: result.username || newUsername };
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updatedUser));
    window.JoinAppAuth?.updateNavbar?.();

    msg.textContent = window.i18n('success_username_saved');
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
    msg.textContent = window.i18n('success_password_saved');
    document.getElementById('old-password').value = '';
    document.getElementById('new-password').value = '';
  } catch (err) {
    msg.textContent = `Fehler: ${err.message}`;
  }
});

// Account löschen
document.getElementById('btn-delete').addEventListener('click', async () => {
  const user = getCurrentUser();
  if (!confirm(window.i18n('confirm_delete_account'))) return;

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

// -------- ADMIN PANEL ----------
async function loadAdminPanel() {
  const panel = document.getElementById('admin-panel');
  if (panel) panel.style.display = 'block';

  await loadAdminStats();
  await loadAdminUsers();
}

async function loadAdminStats() {
  const box = document.getElementById('admin-stats');
  if (!box) return;

  try {
    const stats = await apiGet('/users/admin/stats');
    box.innerHTML = `
      <div class="info-item"><span>Users</span><b>${stats.users_count}</b></div>
      <div class="info-item"><span>Events</span><b>${stats.events_count}</b></div>
      <div class="info-item"><span>Participations</span><b>${stats.participations_count}</b></div>
      <div class="info-item"><span>Favorites</span><b>${stats.favorites_count}</b></div>
      <div class="info-item"><span>Chat Messages</span><b>${stats.messages_count}</b></div>
    `;
  } catch (err) {
    box.innerHTML = `<p class="muted">Fehler: ${err.message}</p>`;
  }
}

async function loadAdminUsers() {
  const box = document.getElementById('admin-users');
  if (!box) return;

  try {
    const users = await apiGet('/users');
    adminUsersCache = users;
    renderAdminUsers(users);
    wireAdminUserButtons();


    box.querySelectorAll('button[data-userid]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const userId = btn.dataset.userid;
        const wantBlock = btn.dataset.block === '1';

        try {
          const url = wantBlock ? `/users/${userId}/block` : `/users/${userId}/unblock`;
          await apiSend(url, 'PUT');
          await loadAdminUsers();
        } catch (err) {
          alert(`Fehler: ${err.message}`);
        }
      });
    });

  } catch (err) {
    box.innerHTML = `<p class="muted">Fehler: ${err.message}</p>`;
  }
}

function renderAdminUsers(users) {
  const box = document.getElementById('admin-users');
  if (!box) return;

  box.innerHTML = users.map(u => `
    <div class="item">
      <div class="item-top">
        <div class="title">${u.username} (ID: ${u.id})</div>
        <div class="pill">${u.role}</div>
      </div>
      <div class="meta">
        <span>📧 ${u.email || '–'}</span>
        <span>${u.is_blocked ? '⛔ Blocked' : '✅ Active'}</span>
      </div>
      <div class="actions">
        ${u.role === 'ADMIN' ? '<span class="muted">Admin kann nicht blockiert werden</span>' : `
          <button class="btn-outline small" data-userid="${u.id}" data-block="${u.is_blocked ? '0' : '1'}">
            ${u.is_blocked ? 'Unblock' : 'Block'}
          </button>
        `}
      </div>
    </div>
  `).join('');

  if (!users.length) {
    box.innerHTML = `<p class="muted">Keine Treffer.</p>`;
  }
}

function wireAdminUserButtons() {
  const box = document.getElementById('admin-users');
  if (!box) return;

  box.querySelectorAll('button[data-userid]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const userId = btn.dataset.userid;
      const wantBlock = btn.dataset.block === '1';

      try {
        const url = wantBlock ? `/users/${userId}/block` : `/users/${userId}/unblock`;
        await apiSend(url, 'PUT');
        await loadAdminUsers(); // refresh list
      } catch (err) {
        alert(`Fehler: ${err.message}`);
      }
    });
  });
}

const search = document.getElementById('admin-user-search');
if (search && !search.dataset.bound) {
  search.dataset.bound = '1';
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();

    const filtered = adminUsersCache.filter(u => {
      const hay = `${u.username} ${u.email || ''} ${u.id}`.toLowerCase();
      return hay.includes(q);
    });

    renderAdminUsers(filtered);
    wireAdminUserButtons(); // weil neue DOM Buttons
  });
}

