async function loadChatRoom(eventId) {
    const messagesArea = document.getElementById('messages-area');
    try {
        const response = await fetch(`/events/${eventId}/chatRoom`);

        if (!response.ok) {
          throw new Error('HTTP error ' + response.status);
        }
        const messages = await response.json();

        messagesArea.textContent = '';

        messages.forEach(msg => {
            const messageElement = document.createElement('div');
        
            messageElement.textContent = `${msg.user_name}: ${msg.message_text} (${new Date(msg.sent_at).toLocaleString()})`;
            
            messagesArea.appendChild(messageElement);
        });
    } catch (err) {
        console.error(err);
        messagesArea.textContent = 'Error loading chat history. Check console.';
    }
}
document.addEventListener('DOMContentLoaded', () => {
    // Get the query string (e.g., "?eventId=1")
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const eventId = urlParams.get('eventId');

    if (eventId) {
        loadChatRoom(eventId);
    } else {
        console.error('No eventId found in URL');
        document.getElementById('messages-area').textContent = 'No event selected.';
    }
});