const DEFAULT_BASE_URL = 'https://watt-the-hack-demo-production.up.railway.app';

function getBaseUrl() {
  return (
    localStorage.getItem('wn_api_base_url') ||
    import.meta.env.VITE_WATTNOW_API_BASE_URL ||
    DEFAULT_BASE_URL
  );
}

async function apiFetch(url, options = {}) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { ok: true, data, error: null };
  } catch (err) {
    return { ok: false, data: null, error: err.message };
  }
}

export async function healthCheck() {
  const res = await fetch(`${getBaseUrl()}/health`);
  return res.json();
}

export async function ingestDemoBill(customerEmail) {
  const res = await fetch(`${getBaseUrl()}/api/bills/demo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerEmail }),
  });
  return res.json();
}

export async function uploadBill(customerEmail, file, rawText) {
  const formData = new FormData();
  formData.append('customerEmail', customerEmail);
  if (file) formData.append('bill', file);
  if (rawText) formData.append('rawText', rawText);
  const res = await fetch(`${getBaseUrl()}/api/bills/upload`, {
    method: 'POST',
    body: formData,
  });
  return res.json();
}

export async function getLatestBill() {
  const res = await fetch(`${getBaseUrl()}/api/bills/latest`);
  if (!res.ok) return null;
  return res.json();
}

export async function getNotifications(customerEmail) {
  const res = await fetch(`${getBaseUrl()}/api/notifications/${encodeURIComponent(customerEmail)}`);
  if (!res.ok) return { notifications: [] };
  return res.json();
}

// --- New API methods ---

export async function getPriceNow(postcode) {
  return apiFetch(`${getBaseUrl()}/api/price/now${postcode ? `?postcode=${encodeURIComponent(postcode)}` : ''}`);
}

export async function getPlan(email) {
  return apiFetch(`${getBaseUrl()}/api/plan/${encodeURIComponent(email)}`);
}

export async function getSavings(email) {
  return apiFetch(`${getBaseUrl()}/api/savings/${encodeURIComponent(email)}`);
}

export async function shareSavingsData(email, payload = {}) {
  return apiFetch(`${getBaseUrl()}/api/savings/${encodeURIComponent(email)}/share`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function upsertSavingsAction(email, action) {
  return apiFetch(`${getBaseUrl()}/api/savings/${encodeURIComponent(email)}/actions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action),
  });
}

export async function updateSavingsAction(email, moveId, status) {
  return apiFetch(`${getBaseUrl()}/api/savings/${encodeURIComponent(email)}/actions/${encodeURIComponent(moveId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}

export async function getLeaderboard(postcode) {
  return apiFetch(`${getBaseUrl()}/api/leaderboard${postcode ? `?postcode=${encodeURIComponent(postcode)}` : ''}`);
}
