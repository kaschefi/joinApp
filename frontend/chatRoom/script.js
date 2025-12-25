async function loadChatRoom(eventId){
    const messagesArea = document.getElementById('messages-area');
    try {
        const response = await fetch(`/events/${eventId}/chatRoom`);

        if (!response.ok) {
          throw new Error('HTTP error ' + response.status);
        }
        const chatHistory = await response.json();

        messagesArea.textContent = '';
        chatHistory.messages.forEach(message => {
            const messageElement = document.createElement('div');
            messageElement.textContent = `${message.user}: ${message.text}`;
            messagesArea.appendChild(messageElement);
        });
    } catch (err) {
        console.error(err);
        messagesArea.textContent = 'Error loading chat history. Check console.';
    }
}
