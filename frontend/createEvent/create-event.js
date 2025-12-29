document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY_USER = 'joinapp.currentUser';

  function getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  function updateNavbarAuthUI() {
    const user = getCurrentUser();

    const elUser = document.getElementById('nav-user');
    const elLogout = document.getElementById('nav-logout');
    const elLogin = document.getElementById('nav-login');
    const elSignup = document.getElementById('nav-signup');

    if (!elUser || !elLogout || !elLogin || !elSignup) return;

    if (user) {
      elUser.style.display = 'inline';
      elUser.textContent = `Hallo, ${user.username}!`;

      elLogout.style.display = 'inline';
      elLogin.style.display = 'none';
      elSignup.style.display = 'none';
    } else {
      elUser.style.display = 'none';
      elUser.textContent = '';
      elLogout.style.display = 'none';
      elLogin.style.display = 'inline';
      elSignup.style.display = 'inline';
    }
  }

  function setupLogout() {
    const elLogout = document.getElementById('nav-logout');
    if (!elLogout) return;

    elLogout.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem(STORAGE_KEY_USER);
      updateNavbarAuthUI();
      window.location.href = '/';
    });
  }

  // --- Auth check (create-event only) ---
  const user = getCurrentUser();
  updateNavbarAuthUI();
  setupLogout();

  if (!user) {
    alert('Bitte logge dich ein, um ein Event zu erstellen.');
    window.location.href = '/login';
    return;
  }

  // --- Form submit ---
  const eventForm = document.querySelector('.event-form');
  if (!eventForm) return;

  eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = eventForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerText;
    submitBtn.innerText = 'Wird gespeichert...';
    submitBtn.disabled = true;

    const formData = new FormData(eventForm);
    const eventData = Object.fromEntries(formData.entries());

    const payload = {
      title: eventData.title,
      description: eventData.description,
      category: eventData.category,
      event_date: eventData.event_date,
      location: eventData.location,
      max_participants: parseInt(eventData.max_participants, 10),
      price: parseInt(eventData.price, 10) || 0,
      duration: parseInt(eventData.duration, 10) || 60,
      organizer_id: user.id
    };

    try {
      const response = await fetch('/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        alert('Event erfolgreich erstellt!');
        window.location.href = '/#events';
      } else {
        alert(data.error || 'Fehler beim Speichern.');
      }
    } catch (err) {
      console.error(err);
      alert('Server nicht erreichbar.');
    } finally {
      submitBtn.innerText = originalBtnText;
      submitBtn.disabled = false;
    }
  });
});
