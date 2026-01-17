// frontend/auth/auth.js
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const submitBtn = document.getElementById('submit-btn');
const toggleText = document.getElementById('toggle-text');
const errorBox = document.getElementById('error-message');
const authContainer = document.querySelector('.auth-container');
const confirmPasswordGroup = document.getElementById('confirm-password-group');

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

// Referenz zum Signup-Container
const signupFields = document.getElementById('signup-fields');

let isLoginMode = true;

// Error Function
function showError(message) {
  if (!errorBox) return;
  errorBox.innerText = message;
  errorBox.className = ''; // reset from success
  errorBox.style.display = 'block';
  errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Show Success
function showSuccess(message) {
  if (!errorBox) return;
  errorBox.innerText = message;
  errorBox.className = 'success-box';
  errorBox.style.display = 'block';
}

// Helper: save session (token + user) in ONE place
function saveSessionFromLoginResponse(data) {
  if (!data || !data.token) throw new Error('Login response missing token.');

  localStorage.setItem(STORAGE_KEY_TOKEN, data.token);

  const userObj = {
    id: data.id,
    username: data.username,
    role: data.role
  };
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userObj));

  // update navbar instantly (if navbar.js is loaded on target page it will also update on DOMContentLoaded)
  window.JoinAppAuth?.setCurrentUser?.(userObj);
}

// 1. Function to handle UI changes
function toggleAuthMode() {
  isLoginMode = !isLoginMode;

  const newUrl = isLoginMode ? '/login' : '/login?mode=signup';
  window.history.replaceState(null, '', newUrl);

  // References
  const firstNameInput = document.getElementById('firstname');
  const lastNameInput = document.getElementById('lastname');
  const emailInput = document.getElementById('email');
  const confirmInput = document.getElementById('confirm-password');

  if (errorBox) errorBox.style.display = 'none';

  // Reset eye icon
  passwordInput.type = 'password';
  confirmPasswordInput.type = 'password';
  eyeIcon.src = iconShow;
  eyeIconConfirm.src = iconShow;

  // Clear main fields
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  if (confirmPasswordInput) confirmPasswordInput.value = '';

  // UI-Anpassungen
  if (isLoginMode) {
    document.title = "JoinApp - Login";

    if (firstNameInput) firstNameInput.required = false;
    if (lastNameInput) lastNameInput.required = false;
    if (emailInput) emailInput.required = false;
    if (confirmInput) confirmInput.required = false;

        authContainer.classList.remove('wide');
        authTitle.innerText = window.i18n('login_welcome');
        authSubtitle.innerText = window.i18n('login_subtitle');
        submitBtn.innerText = window.i18n('btn_login_submit');
        toggleText.innerHTML = window.i18n('switch_to_signup');
        if (signupFields) signupFields.style.display = 'none';
        if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'none';
    } else {
        document.title = window.i18n('auth_title_signup');
    authContainer?.classList.remove('wide');
    if (authTitle) authTitle.innerText = "Willkommen zurück";
    if (authSubtitle) authSubtitle.innerText = "Logge dich ein, um Events zu erstellen.";
    if (submitBtn) submitBtn.innerText = "Einloggen";
    if (toggleText) toggleText.innerHTML = 'Noch kein Konto? <a href="#" id="auth-toggle">Jetzt registrieren</a>';
    if (signupFields) signupFields.style.display = 'none';
    if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'none';
  } else {
    document.title = "JoinApp - Registrierung";

    if (firstNameInput) firstNameInput.required = true;
    if (lastNameInput) lastNameInput.required = true;
    if (emailInput) emailInput.required = true;
    if (confirmInput) confirmInput.required = true;

        authContainer.classList.add('wide');
        authTitle.innerText = window.i18n('signup_welcome');
        authSubtitle.innerText = window.i18n('signup_subtitle');
        submitBtn.innerText = window.i18n('btn_signup_submit');
        toggleText.innerHTML = window.i18n('switch_to_login');
        if (signupFields) signupFields.style.display = 'block';
        if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'block';
    }
    authContainer?.classList.add('wide');
    if (authTitle) authTitle.innerText = "Konto erstellen";
    if (authSubtitle) authSubtitle.innerText = "Erstelle ein Konto, um Teil der Community zu werden.";
    if (submitBtn) submitBtn.innerText = "Registrieren";
    if (toggleText) toggleText.innerHTML = 'Bereits registriert? <a href="#" id="auth-toggle">Zum Login</a>';
    if (signupFields) signupFields.style.display = 'block';
    if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'block';
  }
}

// 2. Event Delegation
if (toggleText) {
  toggleText.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'auth-toggle') {
      e.preventDefault();
      toggleAuthMode();
    }
  });
}

// 3. Handle initial load
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('mode') === 'signup') {
    toggleAuthMode();
  }
});

// 4. Form Submission
authForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (errorBox) errorBox.style.display = 'none';

  // Basis-Daten
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirm-password')?.value || '';

  if (!username || !password) {
    showError("Username und Passwort sind erforderlich.");
    return;
  }

    if (!isLoginMode && password !== confirmPassword) {
        showError(window.i18n('error_pw_match'));
        return;
    }
  if (!isLoginMode && password !== confirmPassword) {
    showError("Die Passwörter stimmen nicht überein!");
    return;
  }

  try {
    document.title = "⌛ JoinApp - Lädt...";

    if (isLoginMode) {
      // ---- LOGIN ----
      const response = await fetch('/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json().catch(() => ({}));

        if (response.ok) {
            document.title = "⌛ JoinApp - Lädt..."

            if (!isLoginMode) {
                showSuccess(window.i18n('success_signup'));
                localStorage.setItem('joinapp_token', data.token);
                localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
            } else {
                showSuccess(window.i18n('success_login'));
                localStorage.setItem('joinapp_token', data.token);
                localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
            }
      if (!response.ok) {
        showError(data.error || "Ein Fehler ist aufgetreten.");
        return;
      }

      showSuccess("Login erfolgreich! Du wirst gleich weitergeleitet...");
      saveSessionFromLoginResponse(data);

      setTimeout(() => {
        window.location.href = '/';
      }, 1200);

    } else {
      // ---- SIGNUP ----
      const firstname = document.getElementById('firstname')?.value?.trim() || '';
      const lastname = document.getElementById('lastname')?.value?.trim() || '';
      const email = document.getElementById('email')?.value?.trim() || '';

      if (!firstname || !lastname || !email) {
        showError("Vorname, Nachname und E-Mail sind erforderlich.");
        return;
      }

      const signupRes = await fetch('/users/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, firstname, lastname, email })
      });

      const signupData = await signupRes.json().catch(() => ({}));

      if (!signupRes.ok) {
        showError(signupData.error || "Ein Fehler ist aufgetreten.");
        return;
      }

      // Auto-login after successful signup (because your backend signup returns no token)
      showSuccess("Konto erstellt! Login läuft...");

      const loginRes = await fetch('/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const loginData = await loginRes.json().catch(() => ({}));

      if (!loginRes.ok) {
        showError(loginData.error || "Signup ok, aber Login fehlgeschlagen.");
        return;
      }

      saveSessionFromLoginResponse(loginData);

      setTimeout(() => {
        window.location.href = '/';
      }, 1200);
    }

        } else {
            showError(data.error || window.i18n('error_generic_auth'));
        }
    } catch (error) {
        console.error("Auth error:", error);
        showError("Server nicht erreichbar. Bitte versuche es später erneut.");
    }
  } catch (error) {
    console.error("Auth error:", error);
    showError("Server nicht erreichbar. Bitte versuche es später erneut.");
  }
});

// Password Toggle
togglePasswordBtn?.addEventListener('click', () => {
  const isPassword = passwordInput.type === 'password';
  passwordInput.type = isPassword ? 'text' : 'password';
  eyeIcon.src = isPassword ? iconHide : iconShow;
});

// Confirm Password Toggle
toggleConfirmPasswordBtn?.addEventListener('click', () => {
  const isPassword = confirmPasswordInput.type === 'password';
  confirmPasswordInput.type = isPassword ? 'text' : 'password';
  eyeIconConfirm.src = isPassword ? iconHide : iconShow;
});

// Back Button
const backButton = document.getElementById('back-btn');
backButton?.addEventListener('click', () => {
  window.location.href = '/';
});
