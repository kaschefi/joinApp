// frontend/navbar.js
(() => {
  const STORAGE_KEY_USER = 'joinapp.currentUser';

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
    updateNavbar();
  }

  function logout() {
    setCurrentUser(null);
    window.location.href = '/';
  }

  function updateNavbar() {
    const user = getCurrentUser();

    const greetingEl = document.getElementById('user-greeting');
    const loginEl = document.getElementById('login-link');
    const signupEl = document.getElementById('signup-link');
    const logoutEl = document.getElementById('logout-link');

    if (user) {
      if (greetingEl) {
        greetingEl.textContent = `Hallo, ${user.username}!`;
        greetingEl.style.display = 'inline-block';
      }
      if (loginEl) loginEl.style.display = 'none';
      if (signupEl) signupEl.style.display = 'none';
      if (logoutEl) logoutEl.style.display = 'inline-block';
    } else {
      if (greetingEl) greetingEl.style.display = 'none';
      if (loginEl) loginEl.style.display = 'inline-block';
      if (signupEl) signupEl.style.display = 'inline-block';
      if (logoutEl) logoutEl.style.display = 'none';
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

  window.JoinAppAuth = { getCurrentUser, setCurrentUser, updateNavbar, logout };
})();
