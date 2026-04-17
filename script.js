
const messagesContainer = document.getElementById('messagesContainer');
const userInput         = document.getElementById('userInput');
const sendBtn           = document.getElementById('sendBtn');
const clearBtn          = document.getElementById('clearBtn');
const newChatBtn        = document.getElementById('newChatBtn');
const historyList       = document.getElementById('historyList');
const menuToggle        = document.getElementById('menuToggle');
const sidebar           = document.querySelector('.sidebar');
const emptyState        = document.getElementById('emptyState');

let messages   = [];
let sessions   = [];       
let currentId  = null;     

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function renderMarkdown(text) {
  let safe = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  safe = safe.replace(/```[\w]*\n?([\s\S]*?)```/g, (_, code) =>
    `<pre><code>${code.trim()}</code></pre>`
  );

  safe = safe.replace(/`([^`\n]+)`/g, '<code>$1</code>');

  safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  safe = safe.replace(/__(.+?)__/g, '<strong>$1</strong>');

  safe = safe.replace(/\*([^\s*][^*]*?)\*/g, '<em>$1</em>');

  safe = safe.replace(/\n/g, '<br>');

  return safe;
}

function autoResize() {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 160) + 'px';
}

function scrollToBottom() {
  messagesContainer.scrollTo({
    top: messagesContainer.scrollHeight,
    behavior: 'smooth'
  });
}

function toggleEmptyState() {
  emptyState.style.display = messages.length === 0 ? 'flex' : 'none';
}


/**
 * Append a single message bubble to the container.
 * @param {string} role     'user' | 'assistant'
 * @param {string} content  Plain text / markdown
 * @param {string} [time]   Optional timestamp string
 */
function appendMessage(role, content, time = getTime()) {
  toggleEmptyState();

  const row = document.createElement('div');
  row.classList.add('message-row', role === 'user' ? 'user' : 'bot');

  const isUser = role === 'user';


  const avatarHTML = isUser
    ? `<div class="avatar user-avatar">U</div>`
    : `<div class="avatar bot-avatar">
         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
           <rect x="3" y="8" width="18" height="12" rx="3"/>
           <path d="M8 8V6a4 4 0 018 0v2"/>
           <circle cx="9" cy="14" r="1.5" fill="currentColor" stroke="none"/>
           <circle cx="15" cy="14" r="1.5" fill="currentColor" stroke="none"/>
         </svg>
       </div>`;

  const bubbleContent = isUser
    ? content.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>')
    : renderMarkdown(content);

  row.innerHTML = `
    <div class="message-inner">
      ${avatarHTML}
      <div>
        <div class="bubble">${bubbleContent}</div>
        <div class="timestamp">${time}</div>
      </div>
    </div>`;

  messagesContainer.appendChild(row);
  scrollToBottom();
  return row;
}

function showTypingIndicator() {
  const row = document.createElement('div');
  row.classList.add('message-row', 'bot');
  row.id = 'typingRow';

  row.innerHTML = `
    <div class="message-inner">
      <div class="avatar bot-avatar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="8" width="18" height="12" rx="3"/>
          <path d="M8 8V6a4 4 0 018 0v2"/>
          <circle cx="9" cy="14" r="1.5" fill="currentColor" stroke="none"/>
          <circle cx="15" cy="14" r="1.5" fill="currentColor" stroke="none"/>
        </svg>
      </div>
      <div class="bubble typing-bubble">
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      </div>
    </div>`;

  messagesContainer.appendChild(row);
  scrollToBottom();
  return row;
}

function removeTypingIndicator() {
  const row = document.getElementById('typingRow');
  if (row) row.remove();
}


function saveToHistory() {
  if (messages.length === 0) return;

  const firstUserMsg = messages.find(m => m.role === 'user');
  const title = firstUserMsg
    ? firstUserMsg.content.slice(0, 40) + (firstUserMsg.content.length > 40 ? '…' : '')
    : 'Chat';

  if (currentId === null) {
    // New session
    const session = { id: Date.now(), title, messages: [...messages] };
    sessions.unshift(session);
    currentId = session.id;
  } else {
    const session = sessions.find(s => s.id === currentId);
    if (session) {
      session.messages = [...messages];
      session.title = title;
    }
  }

  renderHistoryList();
}

function renderHistoryList() {
  historyList.innerHTML = '';
  sessions.forEach(session => {
    const li = document.createElement('li');
    li.classList.add('history-item');
    if (session.id === currentId) li.classList.add('active');
    li.textContent = session.title;
    li.title = session.title;
    li.addEventListener('click', () => loadSession(session.id));
    historyList.appendChild(li);
  });
}

function loadSession(id) {
  const session = sessions.find(s => s.id === id);
  if (!session) return;

  currentId = id;
  messages = [...session.messages];

  messagesContainer.innerHTML = '';
  messagesContainer.appendChild(emptyState);
  messages.forEach(m => appendMessage(m.role, m.content));

  toggleEmptyState();
  renderHistoryList();
  closeSidebar();
}


function setLoading(loading) {
  userInput.disabled   = loading;
  sendBtn.disabled     = loading || userInput.value.trim() === '';
}


async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  userInput.value = '';
  autoResize();
  sendBtn.disabled = true;

  appendMessage('user', text);

  messages.push({ role: 'user', content: text });

  const typingRow = showTypingIndicator();
  setLoading(true);

  try {
    const response = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Send the ENTIRE conversation so the AI has full context
      body: JSON.stringify({ messages })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Server error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.reply || 'Sorry, I did not get a response.';

    removeTypingIndicator();
    appendMessage('assistant', reply);

    messages.push({ role: 'assistant', content: reply });

    saveToHistory();

  } catch (error) {
    removeTypingIndicator();

    appendMessage('assistant',
      `⚠️ **Error:** ${error.message}\n\nPlease check that the server is running and your API key is set.`
    );
  } finally {
    setLoading(false);
    userInput.focus();
  }
}


function clearChat() {
  messages   = [];
  currentId  = null;

  messagesContainer.innerHTML = '';
  messagesContainer.appendChild(emptyState);
  toggleEmptyState();

  userInput.value = '';
  autoResize();
  sendBtn.disabled = true;

  renderHistoryList();
  userInput.focus();
}

function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.add('visible');
}

function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('visible');
}

const overlay = document.createElement('div');
overlay.className = 'sidebar-overlay';
document.body.appendChild(overlay);

menuToggle.addEventListener('click', () => {
  sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
});
overlay.addEventListener('click', closeSidebar);


sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) sendMessage();
  }
});

userInput.addEventListener('input', () => {
  autoResize();
  sendBtn.disabled = userInput.value.trim() === '';
});

clearBtn.addEventListener('click', () => {
  if (messages.length === 0) return;
  if (confirm('Clear this conversation? This cannot be undone.')) clearChat();
});

newChatBtn.addEventListener('click', () => {
  clearChat();
  closeSidebar();
  userInput.focus();
});

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    userInput.value = chip.dataset.text;
    autoResize();
    sendBtn.disabled = false;
    sendMessage();
  });
});

toggleEmptyState();
userInput.focus();
