document.addEventListener('DOMContentLoaded', () => {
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

  const zipInput = document.getElementById('zip_city');
  const dateInput = document.getElementById('event_date');
  const timeInput = document.getElementById('event_time');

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

  // --- Postcode Validation ---
  zipInput.addEventListener('input', (e) => {
    const value = e.target.value.trim();
    const zipPart = value.split(' ')[0];
    const zipRegex = /^[0-9]{4}$/;

    const parent = zipInput.closest('.form-group');
    const errorDisplay = parent.querySelector('.zip-error');

    if (zipPart.length > 0 && !zipRegex.test(zipPart)) {
      parent.classList.add('has-error');
      errorDisplay.innerText = "Ungültige PLZ (4 Ziffern nötig)";
      errorDisplay.style.display = 'block';
      errorDisplay.style.color = '#dc2626';
    } else {
      parent.classList.remove('has-error');
      errorDisplay.style.display = 'none';
    }
  });

  // Date & Time Validation and Flatpickr Initialization
  if (typeof flatpickr !== 'undefined') {
    flatpickr(dateInput, {
      dateFormat: "Y-m-d",
      minDate: "today",
      onChange: validateDate
    });
    flatpickr(timeInput, {
      enableTime: true,
      noCalendar: true,
      dateFormat: "H:i",
      time_24hr: true
    });
  }

  function validateDate() {
    const dateVal = dateInput.value;

    if (!dateVal) return;

    const selectedDate = new Date(`${dateVal}`);
    const now = new Date();
    //now.setHours(0,0,0);

    const dateParent = dateInput.closest('.form-group');
    const dateError = dateParent.querySelector('.date-error');

    if (selectedDate <= now) {
      dateParent.classList.add('has-error');
      dateError.innerText = "Das Event muss in der Zukunft liegen.";
      dateError.style.display = 'block';
      dateError.style.color = '#dc2626';
    } else {
      dateParent.classList.remove('has-error');
      dateError.style.display = 'none';
    }
  }

  dateInput.addEventListener('change', validateDate);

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
      showTagError(window.i18n('tags_help'));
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
    helpText.innerText = window.i18n('tags_help');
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
    submitBtn.textContent = window.i18n('status_saving');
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
      const r = await fetch('/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const resp = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(resp.error || 'Fehler beim Speichern.');
      }
      showSuccess(window.i18n('success_created'));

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
