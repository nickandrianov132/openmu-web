let cache = {
  isServerOnline: false,
  totalOnline: 0,
  characters: [],
  onlineSet: new Set(),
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
      signal: AbortSignal.timeout(4000), // таймаут 4 секунды, чтобы не висеть
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const characters = Array.isArray(data.characters) ? data.characters : [];

    cache = {
      isServerOnline: true,
      totalOnline: Number(data.totalOnline) || 0,
      characters,
      onlineSet: new Set(characters.map((c) => c.name)),
      lastUpdated: Date.now(),
    };
  } catch (err) {
    console.error('OpenMU server unreachable:', err.message);
    cache = {
      isServerOnline: false,
      totalOnline: 0,
      characters: [],
      onlineSet: new Set(),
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

module.exports = {
  startOnlinePolling,
  getOnlineData,
};
