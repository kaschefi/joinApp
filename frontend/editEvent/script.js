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

  const tagInput = document.getElementById('tag-input');
  const addTagBtn = document.getElementById('add-tag-btn');
  const tagsDisplayArea = document.getElementById('tags-display-area');
  let eventTags = [];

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
      if (event.tags && Array.isArray(event.tags)) {
        eventTags = event.tags;
        renderTags(); // Refresh UI
      }

    } catch (error) {
      console.error("Error fetching event:", error);
    }
  }
  const errorBox = document.getElementById('error-box');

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
    // Banner anzeigen
    if (banner) banner.classList.add('show');

    // Zurück Button
    if (bannerBackBtn) {
      bannerBackBtn.addEventListener('click', () => {
        window.location.href = '/';
      });
    }
    return;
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

  // Tags formatieren
  function formatTag(text) {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // Add Tags
  function handleAddTag() {
    const rawValue = tagInput.value.trim();

    // Prüfen, ob mehr als ein Wort eingegeben wurde
    if (rawValue.includes(' ')) {
      showTagError("Nur ein Wort pro Tag erlaubt!");
      return;
    }

    // Formatierung
    let value = formatTag(rawValue);

    if (value && !eventTags.includes(value)) {
      eventTags.push(value);
      renderTags();
      tagInput.value = '';
      hideTagError();
    }
  }

  // Hilfsfunktionen für das Feedback
  const tagGroup = tagInput.closest('.form-group');
  const helpText = tagGroup.querySelector('.form-help');

  function showTagError(message) {
    helpText.innerText = message;
    tagGroup.classList.add('has-error');
  }

  function hideTagError() {
    helpText.innerText = "Nur ein Wort pro Tag erlaubt!";
    tagGroup.classList.remove('has-error');
  }

  addTagBtn.addEventListener('click', handleAddTag);

  // Enter in Tag field
  tagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Verhindert Form-Submit
      handleAddTag();
    }
  });

  function renderTags() {
    tagsDisplayArea.innerHTML = '';
    eventTags.forEach((tag, index) => {
      const tagBadge = document.createElement('div');
      tagBadge.className = 'tag-badge';
      tagBadge.innerHTML = `
            ${tag}
            <span class="remove-tag-x" onclick="removeStoredTag(${index})">×</span>
        `;
      tagsDisplayArea.appendChild(tagBadge);
    });
  }

  // Remove Tag
  window.removeStoredTag = function (index) {
    eventTags.splice(index, 1);
    renderTags();
  };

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
    let latitude = null;
    let longitude = null;

    const payload = {
      title: data.title,
      description: data.description,
      tags: eventTags,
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
      showSuccess("änderung erfolgreich gespeichert!");

      setTimeout(() => {
        window.location.href = '/';
      }, 2500);

    } catch (err) {
      console.error(err);
      showError('Fehler: ' + err.message);

      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });

  // Show Success
  function showSuccess(message) {
    if (!errorBox) return;
    errorBox.innerText = message;
    errorBox.className = 'success-box';
    errorBox.style.display = 'block';
  }

  // Show Error
  function showError(message) {
    if (!errorBox) return;
    errorBox.innerText = message;
    errorBox.className = 'error-message';
    errorBox.style.display = 'block';
  }

});