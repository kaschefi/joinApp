document.addEventListener('DOMContentLoaded', () => {
    const eventForm = document.querySelector('.event-form');
    
    // 1. Access Control Check (Prototype Logic)
    // In a real app, this would check a JWT token or a session cookie
    const isLoggedIn = checkUserAuth(); 
    if (!isLoggedIn) {
        alert("Bitte logge dich ein, um ein Event zu erstellen.");
        window.location.href = "login.html"; // Redirect to login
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
                window.location.href = "index.html#events"; // Redirect to home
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

/**
 * Mock function to simulate authentication check
 */
function checkUserAuth() {
    // Replace this with your actual auth logic (e.g., checking localStorage or a cookie)
    // For now, we return true so you can test the UI
    return true; 
}
function getCurrentUser() {
    const raw = localStorage.getItem('joinapp.currentUser');
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}