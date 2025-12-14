// Function to build the Event Card
function createEventCard(event) {
  const card = document.createElement('div');
  card.className = 'event-card';

  const title = document.createElement('div');
  title.className = 'event-title';
  title.textContent = event.title;

  const meta = document.createElement('div');
  meta.className = 'event-meta';

  const date = new Date(event.event_date); 
  const dateString = date.toLocaleString('de-AT', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  meta.textContent =
    `${event.category} | ${event.location} | ${dateString} | ` +
    `Max Spots: ${event.max_participants} | ` +
    (event.price === 0 ? 'Free' : `${event.price} €`) +
    ` | Duration: ${event.duration} min | ` +
    `Organizer: ${event.organizer_name || 'Unknown'}`;

  const description = document.createElement('p');
  description.textContent = event.description;

  const joinButton = document.createElement('button');
  joinButton.textContent = 'Join';
  joinButton.style.marginTop = '0.5rem';

  // Placeholder Join Logic
  joinButton.addEventListener('click', () => {
    alert("Join feature coming soon!");
  });

  card.appendChild(title);
  card.appendChild(meta);
  card.appendChild(description);
  card.appendChild(joinButton);

  return card;
}


// Function to load events from Backend
async function loadEvents() {
  const listElement = document.getElementById('event-list');

  if (!listElement) {
    console.error('Error: Container #event-list not found in HTML');
    return;
  }

  listElement.textContent = 'Loading events...';

  try {
    const response = await fetch('/events');
    
    if (!response.ok) {
      throw new Error('HTTP error ' + response.status);
    }

    const events = await response.json();

    listElement.textContent = '';

    if (events.length === 0) {
      listElement.textContent = 'No events found.';
      return;
    }

    events.forEach(event => {
      const card = createEventCard(event);
      listElement.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    listElement.textContent = 'Error loading events. Check console.';
  }
}

// Start when page loads
document.addEventListener('DOMContentLoaded', loadEvents);