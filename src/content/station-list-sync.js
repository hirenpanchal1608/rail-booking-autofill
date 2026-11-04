class StationListSync {
  static async run() {
    const { IRCTC_CACHE_KEY, SYNC_INTERVAL_MS, CACHE_WAIT_MS } = AUTOFILL_CONFIG.STATIONS;
    try {
      const { updatedAt } = await StationStore.load();
      if (Date.now() - updatedAt < SYNC_INTERVAL_MS) {
        return;
      }
      const raw = await DomUtils.waitUntil(() => localStorage.getItem(IRCTC_CACHE_KEY), CACHE_WAIT_MS);
      const stations = raw ? StationListSync.parse(raw) : [];
      if (stations.length) {
        await StationStore.save(stations);
      }
    } catch (error) {
      console.warn(`[${AUTOFILL_CONFIG.APP_NAME}] Could not copy IRCTC station list:`, error.message);
    }
  }

  static parse(raw) {
    const list = JSON.parse(raw);
    return (Array.isArray(list) ? list : [])
      .filter(station => station?.sc && station?.en)
      .map(station => ({ code: String(station.sc).toUpperCase(), name: String(station.en), city: String(station.ec ?? '') }));
  }
}
