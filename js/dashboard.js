document.addEventListener('DOMContentLoaded', async () => {
  const greeting = document.getElementById('user-greeting');
  const logoutLink = document.getElementById('logout-link');
  logoutLink?.addEventListener('click', async (e) => {
    e.preventDefault();
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    window.location.href = '/';
  });

  try {
    const meRes = await fetch('/api/auth/me', { credentials: 'same-origin' });
    if (!meRes.ok) { window.location.href = '/login.html'; return; }
    const { user } = await meRes.json();
    greeting.textContent = `Logged in as ${user.name} (${user.email})`;
  } catch {
    window.location.href = '/login.html';
    return;
  }

  await loadStats();
  await loadKeys();

  document.getElementById('create-key-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await fetch('/api/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: fd.get('name') || 'Default Key' }),
      credentials: 'same-origin',
    });
    const data = await res.json();
    if (res.ok) {
      document.getElementById('new-key-display').textContent =
        `New API key (copy now): ${data.plaintext_key}`;
      await loadKeys();
    } else {
      alert(data.error || 'Failed to create key');
    }
  });
});

async function loadStats() {
  const res = await fetch('/api/developers/stats', { credentials: 'same-origin' });
  if (!res.ok) return;
  const data = await res.json();
  document.getElementById('stat-total').textContent = data.total_requests;
  document.getElementById('stat-today').textContent = data.requests_today;
  document.getElementById('stat-success').textContent = data.successful_requests;
  document.getElementById('stat-failed').textContent = data.failed_requests;

  const tbody = document.querySelector('#recent-activity tbody');
  tbody.innerHTML = '';
  for (const row of data.recent_activity) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(row.endpoint)}</td>
      <td>${escapeHtml(row.method)}</td>
      <td>${row.status_code}</td>
      <td>${row.response_time_ms ?? '-'}</td>
      <td>${new Date(row.created_at).toLocaleString()}</td>
    `;
    tbody.appendChild(tr);
  }
}

async function loadKeys() {
  const res = await fetch('/api/keys', { credentials: 'same-origin' });
  if (!res.ok) return;
  const { keys } = await res.json();
  const container = document.getElementById('api-keys');
  container.innerHTML = '';
  for (const key of keys) {
    const div = document.createElement('div');
    div.className = 'key-row';
    div.innerHTML = `
      <span><strong>${escapeHtml(key.name)}</strong> — ${escapeHtml(key.key_prefix)}</span>
      <span class="muted">${key.status}</span>
      ${key.status === 'active' ? `<button data-id="${key.id}" class="btn btn-outline revoke-btn">Revoke</button>` : ''}
    `;
    container.appendChild(div);
  }
  container.querySelectorAll('.revoke-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Revoke this API key?')) return;
      const res = await fetch(`/api/keys/${btn.dataset.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (res.ok) await loadKeys();
    });
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
