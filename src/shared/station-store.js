class StationStore {
  static async load() {
    const { STORAGE_KEY } = AUTOFILL_CONFIG.STATIONS;
    const stored = await chrome.storage.local.get(STORAGE_KEY);
    return stored[STORAGE_KEY] ?? { stations: [], updatedAt: 0 };
  }

  static save(stations) {
    return chrome.storage.local.set({ [AUTOFILL_CONFIG.STATIONS.STORAGE_KEY]: { stations, updatedAt: Date.now() } });
  }

  static label(station) {
    return `${station.name} - ${station.code}`;
  }
}
