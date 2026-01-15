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

    const greetingEl = document.getElementById('user-greeting');
    const loginEl = document.getElementById('login-link');
    const signupEl = document.getElementById('signup-link');
    const logoutEl = document.getElementById('logout-link');
    const profileEl = document.getElementById('profile-link');

    const createEventEl = document.getElementById('create-event-link');
    const heroCreateEl = document.getElementById('hero-create-link');
    const ctaCreateEl = document.getElementById('cta-create-link');

    if (user) {
      if (greetingEl) {
        greetingEl.textContent = `Hallo, ${user.username}!`;
        greetingEl.style.display = 'inline-block';
      }
      if (loginEl) loginEl.style.display = 'none';
      if (signupEl) signupEl.style.display = 'none';
      if (logoutEl) logoutEl.style.display = 'inline-block';
      if (profileEl) profileEl.style.display = 'inline-block';

      if (createEventEl) createEventEl.style.display = 'inline-block';
      if (heroCreateEl) heroCreateEl.style.display = 'inline-block';
      if (ctaCreateEl) ctaCreateEl.style.display = 'inline-block';
    } else {
      if (greetingEl) greetingEl.style.display = 'none';
      if (loginEl) loginEl.style.display = 'inline-block';
      if (signupEl) signupEl.style.display = 'inline-block';
      if (logoutEl) logoutEl.style.display = 'none';
      if (profileEl) profileEl.style.display = 'none';

      if (createEventEl) createEventEl.style.display = 'none';
      if (heroCreateEl) heroCreateEl.style.display = 'none';
      if (ctaCreateEl) ctaCreateEl.style.display = 'none';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const logoutEl = document.getElementById('logout-link');
    if (logoutEl) {
      logoutEl.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
      });
    }
    updateNavbar();
  });

  // global helper
  window.JoinAppAuth = { getCurrentUser, getToken, setCurrentUser, updateNavbar, logout };
})();
