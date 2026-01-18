let isfirstload = true; // flag to check if its first load so it scrolls to bottom
let lastCount = 0;      // to track number of messages loaded

function getCurrentUser() {
  const raw = localStorage.getItem('joinapp.currentUser');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function loadChatRoom(eventId) {
  lastCount = 0;

  const chatTitle = document.getElementById('chat-title');
  if (chatTitle) chatTitle.textContent = `Chat Room`;

  // Titel laden (Event)
  try {
    const eventResponse = await fetch(`/events/${eventId}`);
    if (!eventResponse.ok) throw new Error('HTTP error ' + eventResponse.status);

    const eventData = await eventResponse.json();
    if (chatTitle) chatTitle.textContent = `Chat Room - ${eventData.title}`;
  } catch (err) {
    console.error(err);
  }

  await loadMessages(eventId);
}

async function loadMessages(eventId, force = false) {
  const currentUser = getCurrentUser();
  const messagesArea = document.getElementById('messages-area');

  if (!messagesArea) return;

  //Extra-Schutz: falls User doch nicht da ist
  if (!currentUser) {
    alert('Bitte logge dich ein, um den Chat zu verwenden.');
    window.location.href = '/login';
    return;
  }

  try {
    const response = await fetch(`/events/${eventId}/chatRoom`);
    if (!response.ok) throw new Error('HTTP error ' + response.status);

    const messages = await response.json();

    // Only rebuild if there are actually new messages or messages were deleted or edited
    if (!force && messages.length === lastCount) return;

    const isNearBottom =
      messagesArea.scrollHeight - messagesArea.scrollTop <= messagesArea.clientHeight + 100;

    lastCount = messages.length;
    messagesArea.innerHTML = '';

    messages.forEach(msg => {
      // creating elements 
      const messageContainer = document.createElement('div');
      const messageElement = document.createElement('div');
      const messageHeader = document.createElement('div');
      const messageSender = document.createElement('div');
      const editMessageBtn = document.createElement('img');
      const deleteMessageBtn = document.createElement('img');
      const messageText = document.createElement('div');
      const messageFooter = document.createElement('div');
      const messageTime = document.createElement('div');
      const messageIsEdited = document.createElement('div');
      // adding class name to them
      messageHeader.classList.add('message-header');
      messageFooter.classList.add('message-footer');
      messageContainer.classList.add('message-container');
      messageElement.classList.add('message-bubble');
      editMessageBtn.classList.add('edit-message-btn');
      deleteMessageBtn.classList.add('delete-message-btn');
      //adding the image src to the icons
      editMessageBtn.src = 'assets/edit.svg';
      deleteMessageBtn.src = 'assets/delete.svg';

      const isOwn = msg.sender_id === currentUser.id;
      const isAdmin = currentUser.role === 'ADMIN';

      // Add classes
      messageElement.classList.add(isOwn ? 'own-message' : 'other-message');
      if (isOwn) msg.user_name = 'Me';
      // Determine Actions
      const btnContainer = document.createElement('div');
      btnContainer.classList.add('message-actions');

      // Admins can delete anything; Users can delete their own
      if (isAdmin || isOwn) {
        deleteMessageBtn.onclick = () => deleteMessage(eventId, msg.id);
        btnContainer.appendChild(deleteMessageBtn);
      }

      // Only owners can edit
      if (isOwn) {
        editMessageBtn.onclick = () => {
          const newText = prompt("Edit your message:", msg.message_text);
          if (newText) editMessage(eventId, msg.id, newText);
        };
        btnContainer.appendChild(editMessageBtn);
      }

      // Build Header
      messageSender.textContent = msg.user_name;
      messageHeader.appendChild(messageSender);
      if (btnContainer.hasChildNodes()) {
        messageHeader.appendChild(btnContainer);
      }

      //build
      messageText.textContent = msg.message_text;
      messageTime.textContent = new Date(msg.sent_at).toLocaleString();

      if (msg.is_edited) {
        messageIsEdited.textContent = ' (Edited)';
        messageIsEdited.style.fontStyle = 'italic';
        messageFooter.appendChild(messageIsEdited);
        console.log('its working');
      }
    messageFooter.appendChild(messageTime);
    messageElement.appendChild(messageHeader); // nth-child(1)
    messageElement.appendChild(messageText);   // nth-child(2)
    messageElement.appendChild(messageFooter); // nth-child(3)
    messageContainer.appendChild(messageElement);
    messagesArea.appendChild(messageContainer);
    });

    // Auto-scroll to bottom
    if (isfirstload || isNearBottom) {
      messagesArea.scrollTop = messagesArea.scrollHeight;
      isfirstload = false;
    }

  } catch (err) {
    console.error(err);
    messagesArea.textContent = 'Error loading chat history. Check console.';
  }
}

async function deleteMessage(eventId, messageId) {
  const confirmed = confirm('Möchtest du diese Nachricht wirklich löschen?');
    if (!confirmed) return;
  try {
    const response = await fetch(`/events/${eventId}/chatRoom`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId: messageId })
    });

    if (response.ok) {
      lastCount = 0;
      await loadMessages(eventId, true);
    }
  } catch (err) {
    console.error(err);
  }
}

async function editMessage(eventId, messageId, newContent) {
  try {
    const response = await fetch(`/events/${eventId}/chatRoom`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId: messageId, newContent: newContent })
    });
    if (response.ok) {
      lastCount = 0;
      await loadMessages(eventId, true);
    }
    else {
      const errorData = await response.json();
      alert("Server Error: " + errorData.error);
    }
  } catch (err) {
    console.error(err);
  }
}
async function getEventTitle(eventId) {
  const response = await fetch(`/events/${eventId}`); 
  const event = await response.json(); 
  return event.title; 
}
document.addEventListener('DOMContentLoaded', async () => {

  const user = getCurrentUser();
  if (!user) {
    alert('Bitte logge dich ein, um den Chat zu verwenden.');
    window.location.href = '/login';
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get('eventId');

const eventTitle = await getEventTitle(eventId); 

  const eventP = document.getElementById('event-p');
  if (eventP) {
    eventP.textContent = `${eventTitle}`;
  }
  if (!eventId) {
    const messagesArea = document.getElementById('messages-area');
    if (messagesArea) messagesArea.textContent = 'Error: No Event ID provided.';
    return;
  }
  loadChatRoom(eventId);
  setInterval(() => loadMessages(eventId), 3000);

  const sendButton = document.getElementById('send-button');
  const messageInput = document.getElementById('message-input');

  const sendMessage = async () => {
    const currentUser = getCurrentUser();
    const text = messageInput.value.trim();

    if (!currentUser) {
      alert('Bitte logge dich ein, um Nachrichten zu senden.');
      window.location.href = '/login';
      return;
    }
    if (!text) return;

    try {
      const response = await fetch(`/events/${eventId}/chatRoom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: eventId,
          user_id: currentUser.id,
          content: text
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to send message');
      }

      messageInput.value = '';
      loadChatRoom(eventId);
    } catch (err) {
      console.error(err);
      alert('Error sending message: ' + err.message);
    }
  };

  if (sendButton) sendButton.addEventListener('click', sendMessage);

  if (messageInput) {
    messageInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        sendMessage();
      }
    });
  }
});
