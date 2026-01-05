// DOM Elements
const messageInput = document.getElementById('message-input');
const whisperBtn = document.getElementById('whisper-btn');
const charCount = document.getElementById('char-count');
const whisperWall = document.getElementById('whisper-wall');
const activeCount = document.getElementById('active-count');
const heartCount = document.getElementById('heart-count');

// Track hearted whispers in this session
const heartedWhispers = new Set(
  JSON.parse(localStorage.getItem('heartedWhispers') || '[]')
);

// Update character count
messageInput.addEventListener('input', () => {
  const count = messageInput.value.length;
  charCount.textContent = count;
  charCount.parentElement.classList.toggle('warning', count > 250);
  whisperBtn.disabled = count === 0;
});

// Send whisper
whisperBtn.addEventListener('click', sendWhisper);
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendWhisper();
  }
});

async function sendWhisper() {
  const message = messageInput.value.trim();
  if (!message) return;

  whisperBtn.disabled = true;

  try {
    const response = await fetch('/api/whispers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    if (response.ok) {
      messageInput.value = '';
      charCount.textContent = '0';
      loadWhispers();
    } else {
      const error = await response.json();
      alert(error.error || 'Failed to send whisper');
    }
  } catch (err) {
    alert('Failed to connect. Try again.');
  }

  whisperBtn.disabled = false;
}

async function loadWhispers() {
  try {
    const response = await fetch('/api/whispers');
    const whispers = await response.json();

    if (whispers.length === 0) {
      whisperWall.innerHTML = `
        <div class="empty-state">
          The void is silent. Be the first to whisper.
        </div>
      `;
    } else {
      whisperWall.innerHTML = whispers.map(w => createWhisperHTML(w)).join('');
    }

    // Update stats
    loadStats();
  } catch (err) {
    whisperWall.innerHTML = `
      <div class="empty-state">
        Could not reach the void. Refresh to try again.
      </div>
    `;
  }
}

function createWhisperHTML(whisper) {
  const isHearted = heartedWhispers.has(whisper.id);
  const opacityPercent = Math.round(whisper.opacity * 100);
  const timeAgo = getTimeAgo(whisper.createdAt);

  return `
    <div class="whisper" style="opacity: ${Math.max(0.3, whisper.opacity)}">
      <p class="whisper-message">${escapeHtml(whisper.message)}</p>
      <div class="whisper-footer">
        <div class="fade-indicator">
          <div class="fade-bar">
            <div class="fade-bar-fill" style="width: ${opacityPercent}%"></div>
          </div>
          <span>${timeAgo}</span>
        </div>
        <button
          class="heart-btn ${isHearted ? 'hearted' : ''}"
          onclick="heartWhisper('${whisper.id}')"
          ${isHearted ? 'disabled' : ''}
        >
          ${isHearted ? '&#10084;' : '&#9825;'} ${whisper.hearts}
        </button>
      </div>
    </div>
  `;
}

async function heartWhisper(id) {
  if (heartedWhispers.has(id)) return;

  try {
    const response = await fetch(`/api/whispers/${id}/heart`, {
      method: 'POST'
    });

    if (response.ok) {
      heartedWhispers.add(id);
      localStorage.setItem('heartedWhispers', JSON.stringify([...heartedWhispers]));
      loadWhispers();
    }
  } catch (err) {
    console.error('Failed to heart whisper');
  }
}

async function loadStats() {
  try {
    const response = await fetch('/api/stats');
    const stats = await response.json();
    activeCount.textContent = stats.activeWhispers;
    heartCount.textContent = stats.totalHearts;
  } catch (err) {
    // Silent fail for stats
  }
}

function getTimeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initial load
loadWhispers();

// Refresh whispers every 30 seconds
setInterval(loadWhispers, 30000);
