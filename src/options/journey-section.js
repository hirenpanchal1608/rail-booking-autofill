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
  }

  showStationListStatus({ stations, updatedAt }) {
    this.stationListStatus.textContent = stations.length
      ? `Station list copied from IRCTC: ${stations.length.toLocaleString()} stations (updated ${new Date(updatedAt).toLocaleDateString()}).`
      : 'Station names are not loaded yet. Open irctc.co.in once, then reopen this page. Until then, type the station code (e.g. PUNE, ADI).';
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
