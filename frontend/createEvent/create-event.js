// frontend/createEvent/create-event.js
document.addEventListener('DOMContentLoaded', () => {
  const eventForm = document.querySelector('.event-form');
  if (!eventForm) return;

  const user = window.JoinAppAuth?.getCurrentUser?.();
  if (!user) {
    alert('Bitte logge dich ein, um ein Event zu erstellen.');
    window.location.href = '/login';
    return;
  }

  eventForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = eventForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn?.innerText || 'Event erstellen';
    if (submitBtn) {
      submitBtn.innerText = 'Wird gespeichert...';
      submitBtn.disabled = true;
    }

    const formData = new FormData(eventForm);
    const eventData = Object.fromEntries(formData.entries());

    const payload = {
      title: eventData.title,
      description: eventData.description,
      category: eventData.category,
      event_date: eventData.event_date, // "YYYY-MM-DDTHH:mm"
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

      if (!response.ok) {
        throw new Error(data.error || 'Fehler beim Speichern.');
      }

      alert('Event erfolgreich erstellt!');
      window.location.href = '/#events';
    } catch (err) {
      console.error(err);
      alert('Fehler: ' + err.message);
    } finally {
      if (submitBtn) {
        submitBtn.innerText = originalBtnText;
        submitBtn.disabled = false;
      }
    }
  });
});
