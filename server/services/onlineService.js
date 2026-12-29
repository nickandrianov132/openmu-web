let cache = {
  isServerOnline: false,
  totalOnline: 0,
  characters: [],
  onlineSet: new Set(),
  onlineAccountsSet: new Set(),
  lastUpdated: 0,
};

async function fetchOnlineFromOpenMU() {
  const apiUrl = process.env.OPENMU_API_URL || 'http://127.0.0.1';
  const apiKey = process.env.OPENMU_API_KEY || '';

  try {
    const response = await fetch(`${apiUrl}/api/public/online`, {
      headers: {
        'X-Api-Key': apiKey,
      },
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const characters = Array.isArray(data.characters) ? data.characters : [];
    const accounts = Array.isArray(data.accounts) ? data.accounts : [];

    cache = {
      isServerOnline: true,
      totalOnline: Number(data.totalOnline) || 0,
      characters,
      onlineSet: new Set(characters.map((c) => c.name).filter(Boolean)),
      onlineAccountsSet: new Set(accounts.map((acc) => acc?.toLowerCase()).filter(Boolean)),
      lastUpdated: Date.now(),
    };
  } catch (err) {
    console.error('OpenMU server unreachable:', err.message);
    cache = {
      isServerOnline: false,
      totalOnline: 0,
      characters: [],
      onlineSet: new Set(),
      onlineAccountsSet: new Set(),
      lastUpdated: Date.now(),
    };
  }
}

function startOnlinePolling(intervalMs = 15000) {
  fetchOnlineFromOpenMU();
  setInterval(fetchOnlineFromOpenMU, intervalMs);
}

function getOnlineData() {
  return cache;
}

function isAccountOnline(loginName) {
  if (!loginName) return false;
  return cache.onlineAccountsSet.has(loginName.toLowerCase());
}

async function checkAccountOnlineLive(loginName) {
  await fetchOnlineFromOpenMU();
  return isAccountOnline(loginName);
}

module.exports = {
  startOnlinePolling,
  getOnlineData,
  isAccountOnline,
  checkAccountOnlineLive,
};
