document.addEventListener('DOMContentLoaded', () => {
    const eventContainer = document.querySelector('.event-creation-section') || document.querySelector('.event-form').parentElement;
    const errorBanner = document.getElementById('auth-error-banner');

    // 1. Access Control Check
    const user = getCurrentUser();

    // Update Navbar UI
    updateLoginUI(user);

    if (!user) {
        // Hide event creation form
        if (eventContainer) {
            eventContainer.style.display = 'none';
        }

        // Display banner
        if (errorBanner) {
            errorBanner.style.display = 'block';

            document.body.style.overflow = 'hidden';
            document.body.style.height = '100vh';
        }
        return;
    }

    // 2. Handle Form Submission
    eventForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Change button state to show loading
        const submitBtn = eventForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = "Wird gespeichert...";
        submitBtn.disabled = true;

        // Gather data from form fields
        const formData = new FormData(eventForm);
        const eventData = Object.fromEntries(formData.entries());

        // Format data to match your SQL structure
        const payload = {
            title: eventData.title,
            description: eventData.description,
            category: eventData.category,
            event_date: eventData.event_date, // browser returns YYYY-MM-DDTHH:mm
            location: eventData.location,
            max_participants: parseInt(eventData.max_participants),
            price: parseInt(eventData.price) || 0,
            duration: parseInt(eventData.duration) || 60,
            organizer_id: getCurrentUser().id,
            // organizer_id would usually be handled by the backend session
        };

        try {
            // 3. API Call
            const response = await fetch('/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                alert("Event erfolgreich erstellt!");
                window.location.href = "/#events"; // Redirect to home
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || "Fehler beim Speichern.");
            }
        } catch (error) {
            console.error("Submission Error:", error);
            alert("Fehler: " + error.message);
        } finally {
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
        }
    });
});

function getCurrentUser() {
    const raw = localStorage.getItem('joinapp.currentUser');
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function updateLoginUI() {
    const statusEl = document.getElementById('login-status');
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');
    const loginButton = document.getElementById('login-button');
    const logoutBtn = document.getElementById('logout-btn');

    if (!statusEl || !usernameInput || !passwordInput || !loginButton) return;

    const user = getCurrentUser();

    if (user) {
        statusEl.textContent = `Logged in as ${user.username} (${user.role})`;
        loginButton.textContent = 'Logout';
        usernameInput.style.display = 'none';
        passwordInput.style.display = 'none';
        passwordInput.value = '';

    } else {
        statusEl.textContent = '';
        loginButton.textContent = 'Login';
        usernameInput.style.display = 'inline-block';
        passwordInput.style.display = 'inline-block';
    }
}

function handleLogout() {
    localStorage.removeItem('joinapp.currentUser');

    // Zurück zur Startseite
    window.location.href = "/";
}
