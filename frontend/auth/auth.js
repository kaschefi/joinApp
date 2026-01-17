// frontend/auth/auth.js

const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const submitBtn = document.getElementById('submit-btn');
const toggleText = document.getElementById('toggle-text');
const errorBox = document.getElementById('error-message');
const authContainer = document.querySelector('.auth-container');
const confirmPasswordGroup = document.getElementById('confirm-password-group');
const signupFields = document.getElementById('signup-fields');

const STORAGE_KEY_USER = 'joinapp.currentUser';
const STORAGE_KEY_TOKEN = 'joinapp_token';

const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('toggle-password');
const eyeIcon = document.getElementById('eye-icon');

const toggleConfirmPasswordBtn = document.getElementById('toggle-confirm-password');
const confirmPasswordInput = document.getElementById('confirm-password');
const eyeIconConfirm = document.getElementById('eye-icon-confirm');

const iconShow = "/assets/icons/eye-show.svg";
const iconHide = "/assets/icons/eye-hide.svg";

let isLoginMode = true;

// ---------- UI helpers ----------
function t(key, fallback) {
  // safe fallback, falls keys fehlen
  try {
    return window.i18n ? window.i18n(key) : fallback;
  } catch {
    return fallback;
  }
}

function showError(message) {
  if (!errorBox) return;
  errorBox.innerText = message;
  errorBox.className = ''; // reset from success
  errorBox.style.display = 'block';
  errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showSuccess(message) {
  if (!errorBox) return;
  errorBox.innerText = message;
  errorBox.className = 'success-box';
  errorBox.style.display = 'block';
}

// Speichert token + user so, wie navbar.js es erwartet
function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function saveSessionFromLoginResponse(data) {
  if (!data || !data.token) throw new Error('Login response missing token.');

  localStorage.setItem(STORAGE_KEY_TOKEN, data.token);

  // ✅ 1) ID aus response versuchen
  let idRaw = data.id ?? data.userId ?? data.user_id;

  // ✅ 2) falls nicht vorhanden: aus JWT payload lesen
  if (idRaw === undefined || idRaw === null) {
    const payload = decodeJwtPayload(data.token);
    idRaw = payload?.id ?? payload?.userId ?? payload?.user_id;
    // username/role notfalls auch aus token
    data.username = data.username ?? payload?.username;
    data.role = data.role ?? payload?.role;
  }

  const id = Number.parseInt(idRaw, 10);
  if (!Number.isFinite(id)) throw new Error('Login response/token missing valid user id.');

  const userObj = {
    id,
    username: data.username,
    role: data.role
  };

  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userObj));
  window.JoinAppAuth?.setCurrentUser?.(userObj);
}



function setMode(loginMode) {
  isLoginMode = loginMode;

  const firstNameInput = document.getElementById('firstname');
  const lastNameInput = document.getElementById('lastname');
  const emailInput = document.getElementById('email');
  const confirmInput = document.getElementById('confirm-password');

  if (errorBox) errorBox.style.display = 'none';

  // Eye reset
  if (passwordInput) passwordInput.type = 'password';
  if (confirmPasswordInput) confirmPasswordInput.type = 'password';
  if (eyeIcon) eyeIcon.src = iconShow;
  if (eyeIconConfirm) eyeIconConfirm.src = iconShow;

  // required toggles
  if (firstNameInput) firstNameInput.required = !loginMode;
  if (lastNameInput) lastNameInput.required = !loginMode;
  if (emailInput) emailInput.required = !loginMode;
  if (confirmInput) confirmInput.required = !loginMode;

  if (loginMode) {
    document.title = "JoinApp - Login";
    authContainer?.classList.remove('wide');

    if (authTitle) authTitle.innerText = t('login_welcome', 'Willkommen zurück');
    if (authSubtitle) authSubtitle.innerText = t('login_subtitle', 'Logge dich ein, um fortzufahren.');
    if (submitBtn) submitBtn.innerText = t('btn_login_submit', 'Einloggen');

    if (toggleText) {
      toggleText.innerHTML = t(
        'switch_to_signup',
        'Noch kein Konto? <a href="#" id="auth-toggle">Jetzt registrieren</a>'
      );
    }

    if (signupFields) signupFields.style.display = 'none';
    if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'none';
  } else {
    document.title = "JoinApp - Registrierung";
    authContainer?.classList.add('wide');

    if (authTitle) authTitle.innerText = t('signup_welcome', 'Konto erstellen');
    if (authSubtitle) authSubtitle.innerText = t('signup_subtitle', 'Erstelle ein Konto, um Teil der Community zu werden.');
    if (submitBtn) submitBtn.innerText = t('btn_signup_submit', 'Registrieren');

    if (toggleText) {
      toggleText.innerHTML = t(
        'switch_to_login',
        'Bereits registriert? <a href="#" id="auth-toggle">Zum Login</a>'
      );
    }

    if (signupFields) signupFields.style.display = 'block';
    if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'block';
  }
}

function toggleAuthMode() {
  setMode(!isLoginMode);
  const newUrl = isLoginMode ? '/login' : '/login?mode=signup';
  window.history.replaceState(null, '', newUrl);
}

// ---------- Event wiring ----------
if (toggleText) {
  toggleText.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'auth-toggle') {
      e.preventDefault();
      toggleAuthMode();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const signup = urlParams.get('mode') === 'signup';
  setMode(!signup); // signup -> loginMode false
});

// ---------- Submit handler ----------
authForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (errorBox) errorBox.style.display = 'none';

  const username = document.getElementById('username')?.value?.trim() || '';
  const password = document.getElementById('password')?.value || '';
  const confirmPassword = document.getElementById('confirm-password')?.value || '';

  if (!username || !password) {
    showError('Username und Passwort sind erforderlich.');
    return;
  }

  if (!isLoginMode && password !== confirmPassword) {
    showError(t('error_pw_match', 'Die Passwörter stimmen nicht überein!'));
    return;
  }

  try {
    document.title = "⌛ JoinApp - Lädt...";

    if (isLoginMode) {
      // -------- LOGIN --------
      const res = await fetch('/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        showError(data.error || 'Login fehlgeschlagen.');
        return;
      }

      showSuccess(t('success_login', 'Login erfolgreich! Du wirst gleich weitergeleitet...'));
      saveSessionFromLoginResponse(data);

      setTimeout(() => {
        window.location.href = '/';
      }, 800);

    } else {
      // -------- SIGNUP --------
      const firstname = document.getElementById('firstname')?.value?.trim() || '';
      const lastname = document.getElementById('lastname')?.value?.trim() || '';
      const email = document.getElementById('email')?.value?.trim() || '';

      if (!firstname || !lastname || !email) {
        showError('Vorname, Nachname und E-Mail sind erforderlich.');
        return;
      }

      const signupRes = await fetch('/users/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, firstname, lastname, email })
      });

      const signupData = await signupRes.json().catch(() => ({}));

      if (!signupRes.ok) {
        showError(signupData.error || 'Registrierung fehlgeschlagen.');
        return;
      }

      showSuccess(t('success_signup', 'Konto erstellt! Login läuft...'));

      // Auto-Login (weil signup kein token liefert)
      const loginRes = await fetch('/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const loginData = await loginRes.json().catch(() => ({}));

      if (!loginRes.ok) {
        showError(loginData.error || 'Signup ok, aber Login fehlgeschlagen.');
        return;
      }

      saveSessionFromLoginResponse(loginData);

      setTimeout(() => {
        window.location.href = '/';
      }, 800);
    }

  } catch (err) {
    console.error('Auth error:', err);
    showError('Server nicht erreichbar. Bitte versuche es später erneut.');
  }
});

// ---------- Password toggles ----------
togglePasswordBtn?.addEventListener('click', () => {
  const isPw = passwordInput.type === 'password';
  passwordInput.type = isPw ? 'text' : 'password';
  if (eyeIcon) eyeIcon.src = isPw ? iconHide : iconShow;
});

toggleConfirmPasswordBtn?.addEventListener('click', () => {
  const isPw = confirmPasswordInput.type === 'password';
  confirmPasswordInput.type = isPw ? 'text' : 'password';
  if (eyeIconConfirm) eyeIconConfirm.src = isPw ? iconHide : iconShow;
});

// Back button
document.getElementById('back-btn')?.addEventListener('click', () => {
  window.location.href = '/';
});
