async function loadChatRoom(eventId) {
    const currentUser = getCurrentUser();
    const chatTitle = document.getElementById('chat-title');
    chatTitle.textContent = `Chat Room`;
    try {
        const eventResponse = await fetch(`/events/${eventId}`);
        if (!eventResponse.ok) {
            throw new Error('HTTP error ' + eventResponse.status);
        }
        const eventData = await eventResponse.json();
        chatTitle.textContent = `Chat Room - ${eventData.title}`;
    } catch (err) {
        console.error(err);
    }

    const messagesArea = document.getElementById('messages-area');
    try {
        const response = await fetch(`/events/${eventId}/chatRoom`);

        if (!response.ok) {
          throw new Error('HTTP error ' + response.status);
        }
        const messages = await response.json();

        messagesArea.innerHTML = '';

        messages.forEach(msg => {
            const messageContainer = document.createElement('div');
            const messageElement = document.createElement('div');            
            const messageSender = document.createElement('div')
            const messageText = document.createElement('div')
            const messageTime = document.createElement('div')
            
            messageContainer.classList.add('message-container');
            messageElement.classList.add('message-bubble');

            if (msg.sender_id === currentUser.id){
                messageElement.classList.add('own-message');
                msg.user_name = 'Me';
            }else{
                messageElement.classList.add('other-message');
            }

            messageSender.textContent = msg.user_name;
            messageText.textContent = msg.message_text;
            messageTime.textContent = new Date(msg.sent_at).toLocaleString();

            messageElement.appendChild(messageSender);
            messageElement.appendChild(messageText);
            messageElement.appendChild(messageTime);
            messageContainer.appendChild(messageElement);
            messagesArea.appendChild(messageContainer);
        });
        // Auto-scroll to bottom
        setTimeout(() => {
            messagesArea.scrollTop = messagesArea.scrollHeight;
        }, 50);
    } catch (err) {
        console.error(err);
        messagesArea.textContent = 'Error loading chat history. Check console.';
    }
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
document.addEventListener('DOMContentLoaded', () => {
    // Parse Event ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('eventId');

    if (eventId) {
        loadChatRoom(eventId);
    } else {
        document.getElementById('messages-area').textContent = 'Error: No Event ID provided.';
        return;
    }

    // Handle "Send" Button
    const sendButton = document.getElementById('send-button');
    const messageInput = document.getElementById('message-input');

    sendButton.addEventListener('click', async () => {
        const user = getCurrentUser();
        const text = messageInput.value.trim();

        if (!user) {
            alert('You must be logged in to send a message.');
            return;
        }
        if (!text) return; // Do nothing if empty

        try {
            const response = await fetch(`/events/${eventId}/chatRoom`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                // Send payload matching Service requirements (event_id, user_id, content)
                body: JSON.stringify({
                    event_id: eventId,
                    user_id: user.id,
                    content: text
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to send message');
            }

            // Clear input and reload chat
            messageInput.value = '';
            loadChatRoom(eventId);

        } catch (err) {
            console.error(err);
            alert('Error sending message: ' + err.message);
        }
    });
});