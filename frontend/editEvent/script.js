async function fillDetails(eventId) {
  try {
    const response = await fetch(`/events/${eventId}`);
    if (!response.ok) throw new Error("Event not found");
    const event = await response.json();

    // Fill simple text/number fields automatically
    const simpleFields = ['title', 'description', 'category', 'max_participants', 'price', 'duration'];
    simpleFields.forEach(key => {
      const field = document.getElementById(key);
      if (field) field.value = event[key];
    });

    // Handle Date and Time Split
    if (event.event_date) {
      // event.event_date is "2026-12-01T10:00:00.000Z"
      const [datePart, timePart] = event.event_date.split('T');
      
      const dateField = document.getElementById('event_date');
      const timeField = document.getElementById('event_time');
      
      if (dateField) dateField.value = datePart; 
      if (timeField) timeField.value = timePart.substring(0, 5);
    }

    // Handle Location Split
    if (event.location) {

      const parts = event.location.split(',');
      const addressField = document.getElementById('address');
      const zipCityField = document.getElementById('zip_city');

      if (addressField && parts[0]) {
        addressField.value = parts[0].trim();
      }
      if (zipCityField && parts[1]) {
        zipCityField.value = parts[1].trim();
      }
    }

  } catch (error) {
    console.error("Error fetching event:", error);
  }
}
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('eventId');
  fillDetails(eventId);
  const STORAGE_KEY_USER = 'joinapp.currentUser';

  const form = document.querySelector('.event-form');
  const cancelBtn = document.getElementById('cancel-btn');

  const hello = document.getElementById('nav-hello');
  const login = document.getElementById('login-link');
  const signup = document.getElementById('signup-link');
  const logout = document.getElementById('logout-link');

  // Banner Elements
  const banner = document.getElementById('auth-error-banner');
  const bannerBackBtn = document.getElementById('banner-back-btn');

  function getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  function setCurrentUser(user) {
    if (user) localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY_USER);
  }

  function updateNavbar() {
    const user = getCurrentUser();
    if (!hello || !login || !signup || !logout) return;

    if (user) {
      hello.style.display = 'inline';
      hello.textContent = `Hallo, ${user.username}!`;
      login.style.display = 'none';
      signup.style.display = 'none';
      logout.style.display = 'inline-block';
    } else {
      hello.style.display = 'none';
      hello.textContent = '';
      login.style.display = 'inline-block';
      signup.style.display = 'inline-block';
      logout.style.display = 'none';
    }
  }

  // Navbar einmal updaten
  updateNavbar();

  // --- Access Control mit Banner ---
  const user = getCurrentUser();
  if (!user) {
    // Banner anzeigen (statt alert)
    if (banner) banner.classList.add('show');

    // Zurück Button
    if (bannerBackBtn) {
      bannerBackBtn.addEventListener('click', () => {
        window.location.href = '/';
      });
    }
    return; // STOP: kein Formular submit möglich
  }

  // Logout
  if (logout) {
    logout.addEventListener('click', (e) => {
      e.preventDefault();
      setCurrentUser(null);
      window.location.href = '/';
    });
  }

  // Abbrechen Button
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      window.location.href = '/';
    });
  }

  if (!form) {
    console.error('Form .event-form not found!');
    return;
  }

  // --- Submit ---
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Wird gespeichert...';
    submitBtn.disabled = true;

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Location & Time
    const fullLocation = `${data.address}, ${data.zip_city}`;
    const fullDateTime = `${data.event_date}T${data.event_time}`;

    //Coordinates from the address
    const searchAddress = fullLocation;
    let latitude = null;
    let longitude = null;

    const payload = {
      title: data.title,
      description: data.description,
      category: data.category,
      event_date: fullDateTime, // YYYY-MM-DDTHH:mm
      location: fullLocation,
      max_participants: parseInt(data.max_participants, 10),
      price: parseInt(data.price, 10) || 0,
      duration: parseInt(data.duration, 10) || 60,
      latitude: latitude,
      longitude: longitude,
      organizer_id: user.id
    };

    try {
      const r = await fetch(`/events/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const resp = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(resp.error || 'Fehler beim Speichern.');
      }
      // Inside your submit listener
      submitBtn.innerHTML = '<span class="spinner"></span> Geolocation wird ermittelt...';
      alert('Event erfolgreich bearbeitet!');
      window.location.href = '/#events';
    } catch (err) {
      console.error(err);
      alert('Fehler: ' + err.message);
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
});

