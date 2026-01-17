// frontend/navbar.js
(() => {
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

  function setCurrentUser(user) {
    if (user) localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY_USER);
    updateNavbar();
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    updateNavbar();
    window.location.href = '/';
  }

  function updateNavbar() {
    const user = getCurrentUser();
    const userMenu = document.getElementById('user-menu-container');
    const loginEl = document.getElementById('login-link');
    const signupEl = document.getElementById('signup-link');
    const greetingEl = document.getElementById('user-greeting');

    if (user) {
      if (userMenu) userMenu.style.display = 'inline-block';
      if (greetingEl) {
        greetingEl.textContent = window.i18n ? window.i18n('nav_hello', { username: user.username }) : `Hallo, ${user.username}!`;
        greetingEl.style.display = 'inline-block';
      }
      if (loginEl) loginEl.style.display = 'none';
      if (signupEl) signupEl.style.display = 'none';
    } else {
      if (userMenu) userMenu.style.display = 'none';
      if (greetingEl) greetingEl.style.display = 'none';
      if (loginEl) loginEl.style.display = 'inline-block';
      if (signupEl) signupEl.style.display = 'inline-block';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('dropdown-btn');
    const menu = document.getElementById('user-dropdown');
    const logoutBtn = document.getElementById('logout-link-new');

    if (btn && menu) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.classList.toggle('show');
      });
    }

    // Schließen beim Klick außerhalb
    window.addEventListener('click', () => {
      if (menu) menu.classList.remove('show');
    });

    // Logout-Funktion für den neuen Link
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.JoinAppAuth.logout();
      });
    }

    updateNavbar();
  });
      // Language switcher: active button markieren
    const lang = (localStorage.getItem('joinapp_lang') || 'de').toLowerCase();
    document.querySelectorAll('.lang-switcher button').forEach((btn) => {
      const btnLang = (btn.textContent || '').trim().toLowerCase();
      btn.classList.toggle('active', btnLang === lang);
    });


  window.JoinAppAuth = { getCurrentUser, getToken, setCurrentUser, updateNavbar, logout };
})();
