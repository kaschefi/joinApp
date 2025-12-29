const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const submitBtn = document.getElementById('submit-btn');
const toggleText = document.getElementById('toggle-text');
const errorBox = document.getElementById('error-message');
const passwordInput = document.getElementById('password');
const togglePasswordBtn = document.getElementById('toggle-password');
const eyeIcon = document.getElementById('eye-icon');
const STORAGE_KEY_USER = 'joinapp.currentUser';

let isLoginMode = true;

// Error Function
function showError(message) {
    if (!errorBox) return;
    errorBox.innerText = message;
    errorBox.style.display = 'block';
    
    // Automatically scrolls to the error if the form is long
    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// 1. Function to handle UI changes
function toggleAuthMode() {
    isLoginMode = !isLoginMode;

    // Hide errors
    if (errorBox) {
        errorBox.style.display = 'none';
    }

    // Reset eye icon
    passwordInput.type = 'password';
    eyeIcon.src = "/assets/icons/eye-show.svg";

    // Clear fields
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';

    if (isLoginMode) {
        authTitle.innerText = "Willkommen zurück";
        authSubtitle.innerText = "Logge dich ein, um Events zu erstellen.";
        submitBtn.innerText = "Einloggen";
        toggleText.innerHTML = 'Noch kein Konto? <a href="#" id="auth-toggle">Jetzt registrieren</a>';
    } else {
        authTitle.innerText = "Konto erstellen";
        authSubtitle.innerText = "Werde Teil der JoinApp Community.";
        submitBtn.innerText = "Registrieren";
        toggleText.innerHTML = 'Bereits registriert? <a href="#" id="auth-toggle">Zum Login</a>';
    }
}

// 2. Event Delegation: Listen for clicks on the parent (toggleText)
toggleText.addEventListener('click', (e) => {
    // Check if the actual link (id="auth-toggle") was clicked
    if (e.target && e.target.id === 'auth-toggle') {
        e.preventDefault();
        toggleAuthMode();
    }
});

// 3. Handle initial load (Check if user clicked "Registrieren" from Homepage)
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'signup') {
        toggleAuthMode();
    }
});

// 4. Form Submission
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Hide the old error message before each new attempt
    if (errorBox) errorBox.style.display = 'none';

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const endpoint = isLoginMode ? '/users/login' : '/users/signup';

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(data));
            window.location.href = '/'; 
        } else {
            showError(data.error || "Ein Fehler ist aufgetreten.");
        }
    } catch (error) {
        console.error("Auth error:", error);
        showError("Server nicht erreichbar. Bitte versuche es später erneut.");
    }
});

// Handle show/hide password
const iconShow = "/assets/icons/eye-show.svg";
const iconHide = "/assets/icons/eye-hide.svg";

togglePasswordBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    eyeIcon.src = isPassword ? iconHide : iconShow;
});

// Handle back button
const backButton = document.getElementById('back-btn');
if (backButton) {
    backButton.addEventListener('click', () => {
        window.location.href = '/';
    });
}