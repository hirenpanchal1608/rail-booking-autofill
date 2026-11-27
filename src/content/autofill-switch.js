class AutofillSwitch {
  constructor(features) {
    this.features = features;
  }

  async start() {
    this.apply(await SettingsStore.load());
    chrome.storage.onChanged.addListener(async (changes, area) => {
      if (area === 'local' && changes[AUTOFILL_CONFIG.STORAGE_KEY]) {
        this.apply(await SettingsStore.load());
      }
    });
  }

  apply({ autofillEnabled }) {
    this.features.forEach(feature => (autofillEnabled ? feature.start() : feature.stop()));
  }
}
