class SettingsStore {
  static pendingWrite = Promise.resolve();

  static async load() {
    const stored = await chrome.storage.local.get(AUTOFILL_CONFIG.STORAGE_KEY);
    const settings = { ...AUTOFILL_CONFIG.DEFAULT_SETTINGS, ...stored[AUTOFILL_CONFIG.STORAGE_KEY] };
    settings.passengers = settings.passengers.map(passenger => ({ ...passenger, selected: passenger.selected ?? true }));
    settings.journey = { ...AUTOFILL_CONFIG.DEFAULT_SETTINGS.journey, ...settings.journey };
    return settings;
  }

  static save(settings) {
    return SettingsStore.enqueue(() => SettingsStore.write(settings));
  }

  static setPassengerSelected(index, selected) {
    return SettingsStore.enqueue(async () => {
      const settings = await SettingsStore.load();
      if (settings.passengers[index]) {
        settings.passengers[index].selected = selected;
        await SettingsStore.write(settings);
      }
    });
  }

  static reorderPassengers(order) {
    return SettingsStore.enqueue(async () => {
      const settings = await SettingsStore.load();
      if (order.length !== settings.passengers.length) {
        throw new Error('Passenger list changed while reordering. Please reopen and try again.');
      }
      settings.passengers = order.map(index => settings.passengers[index]);
      await SettingsStore.write(settings);
      return settings;
    });
  }

  static swapJourneyStations() {
    return SettingsStore.enqueue(async () => {
      const settings = await SettingsStore.load();
      const { fromCode, toCode } = settings.journey;
      settings.journey = { ...settings.journey, fromCode: toCode, toCode: fromCode };
      await SettingsStore.write(settings);
      return settings.journey;
    });
  }

  static enqueue(task) {
    SettingsStore.pendingWrite = SettingsStore.pendingWrite.then(task, task);
    return SettingsStore.pendingWrite;
  }

  static write(settings) {
    return chrome.storage.local.set({ [AUTOFILL_CONFIG.STORAGE_KEY]: settings });
  }

  static selectedPassengers(settings) {
    return settings.passengers.filter(passenger => passenger.selected);
  }

  static hasJourney(settings) {
    return !!(settings.journey.fromCode || settings.journey.toCode || settings.journey.quota || settings.journey.concession);
  }

  static genderLabel(value) {
    return AUTOFILL_CONFIG.GENDERS.find(gender => gender.value === value)?.label;
  }
}
