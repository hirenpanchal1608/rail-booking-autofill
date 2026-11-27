class JourneySection {
  constructor(populateSelect) {
    this.populateSelect = populateSelect;
    this.fields = {
      dateMode: document.getElementById('dateMode'),
      date: document.getElementById('journeyDate'),
      quota: document.getElementById('quota'),
      concession: document.getElementById('concession')
    };
    this.dateField = document.getElementById('dateField');
    this.stationListStatus = document.getElementById('stationListStatus');
    this.stationListNotice = document.getElementById('stationListNotice');
    this.stationListNoticeText = document.getElementById('stationListNoticeText');
    this.loadStationsButton = document.getElementById('loadStationsButton');
  }

  init(journey, stationData) {
    const optionTemplate = document.getElementById('stationOptionTemplate');
    this.pickers = {
      fromCode: new StationPicker(document.getElementById('fromStation'), document.getElementById('fromStationList'), optionTemplate, stationData.stations),
      toCode: new StationPicker(document.getElementById('toStation'), document.getElementById('toStationList'), optionTemplate, stationData.stations)
    };
    Object.entries(this.pickers).forEach(([key, picker]) => picker.setCode(journey[key]));
    document.getElementById('swapStationsButton').addEventListener('click', () => this.pickers.fromCode.swapWith(this.pickers.toCode));
    this.populateSelect(this.fields.dateMode, AUTOFILL_CONFIG.DATE_MODES);
    this.populateSelect(this.fields.quota, AUTOFILL_CONFIG.QUOTAS);
    this.populateSelect(this.fields.concession, AUTOFILL_CONFIG.CONCESSIONS);
    Object.entries(this.fields).forEach(([key, element]) => element.value = journey[key]);
    this.fields.date.min = IstClock.todayIso();
    this.fields.dateMode.addEventListener('change', () => this.refreshDateField());
    this.refreshDateField();
    this.showStationListStatus(stationData);
    this.loadStationsButton.addEventListener('click', () => this.loadStations());
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[AUTOFILL_CONFIG.STATIONS.STORAGE_KEY]) {
        this.onStationsUpdated();
      }
    });
  }

  async loadStations() {
    await chrome.tabs.create({ url: AUTOFILL_CONFIG.IRCTC_ORIGIN });
    this.stationListNoticeText.textContent = 'Waiting for IRCTC… Keep the IRCTC tab open until its home page loads. Station suggestions will appear here automatically.';
  }

  async onStationsUpdated() {
    const stationData = await StationStore.load();
    Object.values(this.pickers).forEach(picker => picker.setStations(stationData.stations));
    this.showStationListStatus(stationData);
  }

  showStationListStatus({ stations, updatedAt }) {
    const loaded = stations.length > 0;
    this.stationListStatus.hidden = !loaded;
    this.stationListNotice.hidden = loaded;
    this.stationListStatus.textContent = loaded ? `Station list copied from IRCTC: ${stations.length.toLocaleString()} stations (updated ${new Date(updatedAt).toLocaleDateString()}).` : '';
    this.stationListNoticeText.textContent = 'Station names are not loaded yet. Load them once from IRCTC to pick stations by name. Until then, type the station code (e.g. PUNE, ADI).';
  }

  refreshDateField() {
    this.dateField.hidden = this.fields.dateMode.value !== 'specific';
  }

  read() {
    const journey = Object.fromEntries(Object.entries(this.fields).map(([key, element]) => [key, element.value.trim()]));
    Object.entries(this.pickers).forEach(([key, picker]) => journey[key] = picker.code());
    return journey;
  }

  validate(journey) {
    const { STATION_CODE_PATTERN } = AUTOFILL_CONFIG;
    const stationValid = key => (journey[key] ? STATION_CODE_PATTERN.test(journey[key]) : !this.pickers[key].hasTypedText());
    const checks = {
      fromCode: stationValid('fromCode'),
      toCode: stationValid('toCode') && (!journey.toCode || journey.toCode !== journey.fromCode),
      date: journey.dateMode !== 'specific' || (!!journey.date && journey.date >= IstClock.todayIso())
    };
    Object.entries(checks).forEach(([key, valid]) => (this.pickers[key]?.input ?? this.fields[key]).classList.toggle('invalid', !valid));
    return Object.values(checks).every(Boolean);
  }
}
