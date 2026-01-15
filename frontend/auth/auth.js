const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const submitBtn = document.getElementById('submit-btn');
const toggleText = document.getElementById('toggle-text');
const errorBox = document.getElementById('error-message');
const authContainer = document.querySelector('.auth-container');
const confirmPasswordGroup = document.getElementById('confirm-password-group');
const STORAGE_KEY_USER = 'joinapp.currentUser';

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
    errorBox.style.display = 'block';
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// 1. Function to handle UI changes
function toggleAuthMode() {
    isLoginMode = !isLoginMode;

    const mode = isLoginMode ? 'login' : 'signup';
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
    eyeIcon.src = "/assets/icons/eye-show.svg";
    eyeIconConfirm.src = "/assets/icons/eye-show.svg";

    // Clear main fields
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';

    // UI-Anpassungen
    if (isLoginMode) {
        document.title = "JoinApp - Login";

        firstNameInput.required = false;
        lastNameInput.required = false;
        emailInput.required = false;
        confirmInput.required = false;

        authContainer.classList.remove('wide');
        authTitle.innerText = "Willkommen zurück";
        authSubtitle.innerText = "Logge dich ein, um Events zu erstellen.";
        submitBtn.innerText = "Einloggen";
        toggleText.innerHTML = 'Noch kein Konto? <a href="#" id="auth-toggle">Jetzt registrieren</a>';
        if (signupFields) signupFields.style.display = 'none';
        if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'none';
    } else {
        document.title = "JoinApp - Registrierung";

        firstNameInput.required = true;
        lastNameInput.required = true;
        emailInput.required = true;
        confirmInput.required = true;

        authContainer.classList.add('wide');
        authTitle.innerText = "Konto erstellen";
        authSubtitle.innerText = "Erstelle ein Konto, um Teil der Community zu werden.";
        submitBtn.innerText = "Registrieren";
        toggleText.innerHTML = 'Bereits registriert? <a href="#" id="auth-toggle">Zum Login</a>';
        if (signupFields) signupFields.style.display = 'block';
        if (confirmPasswordGroup) confirmPasswordGroup.style.display = 'block';
    }
}

// 2. Event Delegation
toggleText.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'auth-toggle') {
        e.preventDefault();
        toggleAuthMode();
    }
});

// 3. Handle initial load
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'signup') {
        toggleAuthMode();
    }
});

// 4. Form Submission
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errorBox) errorBox.style.display = 'none';

    // Basis-Daten
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (!isLoginMode && password !== confirmPassword) {
        showError("Die Passwörter stimmen nicht überein!");
        return;
    }

    // Payload vorbereiten
    let payload = { username, password };

    // Zusätzliche Daten nur im Signup-Modus hinzufügen
    if (!isLoginMode) {
        payload.firstname = document.getElementById('firstname').value;
        payload.lastname = document.getElementById('lastname').value;
        payload.email = document.getElementById('email').value;
    }

    const endpoint = isLoginMode ? '/users/login' : '/users/signup';

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            document.title = "⌛ JoinApp - Lädt..."

            if (!isLoginMode) {
                showSuccess("Konto erfolgreich erstellt! Du wirst gleich weitergeleitet...");
                localStorage.setItem('joinapp_token', data.token);
                localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = '/';
                }, 2500);
            } else {
                showSuccess("Login erfolgreich! Du wirst gleich weitergeleitet...");
                localStorage.setItem('joinapp_token', data.token);
                localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = '/';
                }, 2500);
            }

        } else {
            showError(data.error || "Ein Fehler ist aufgetreten.");
        }
    } catch (error) {
        console.error("Auth error:", error);
        showError("Server nicht erreichbar. Bitte versuche es später erneut.");
    }
});

// Password Toggle
togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    eyeIcon.src = isPassword ? iconHide : iconShow;
});

// Confirm Password Toggle
if (toggleConfirmPasswordBtn) {
    toggleConfirmPasswordBtn.addEventListener('click', () => {
        const isPassword = confirmPasswordInput.type === 'password';
        confirmPasswordInput.type = isPassword ? 'text' : 'password';
        eyeIconConfirm.src = isPassword ? iconHide : iconShow;
    });
}

// Back Button
const backButton = document.getElementById('back-btn');
if (backButton) {
    backButton.addEventListener('click', () => {
        window.location.href = '/';
    });
}

// Show Success
function showSuccess(message) {
    if (!errorBox) return;
    errorBox.innerText = message;
    errorBox.className = 'success-box';
    errorBox.style.display = 'block';
}