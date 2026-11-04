class PassengerPopup {
  constructor() {
    this.passengerList = document.getElementById('passengerList');
    this.itemTemplate = document.getElementById('passengerItemTemplate');
    this.emptyMessage = document.getElementById('emptyMessage');
    this.selectionSummary = document.getElementById('selectionSummary');
    this.statusMessage = document.getElementById('statusMessage');
    this.routeSection = document.getElementById('routeSection');
    this.routeText = document.getElementById('routeText');
    this.checkboxes = [];
    this.stationsByCode = new Map();
  }

  async init() {
    document.getElementById('openSettingsButton').addEventListener('click', () => chrome.runtime.openOptionsPage());
    document.getElementById('swapRouteButton').addEventListener('click', () => this.swapRoute());
    const [settings, stationData] = await Promise.all([SettingsStore.load(), StationStore.load()]);
    this.stationsByCode = new Map(stationData.stations.map(station => [station.code, station]));
    this.renderRoute(settings.journey);
    this.checkboxes = settings.passengers.map((passenger, index) => this.addItem(passenger, index));
    this.emptyMessage.hidden = this.checkboxes.length > 0;
    this.refresh();
  }

  addItem(passenger, index) {
    const item = this.itemTemplate.content.firstElementChild.cloneNode(true);
    const checkbox = item.querySelector('[name="selected"]');
    checkbox.checked = passenger.selected;
    checkbox.addEventListener('change', () => this.onSelectionChange(index, checkbox.checked));
    item.querySelector('.passenger-name').textContent = passenger.name;
    item.querySelector('.passenger-meta').textContent = `${passenger.age} · ${SettingsStore.genderLabel(passenger.gender)}`;
    this.passengerList.append(item);
    return checkbox;
  }

  async onSelectionChange(index, selected) {
    this.refresh();
    await SettingsStore.setPassengerSelected(index, selected);
    this.statusMessage.textContent = 'Saved';
  }

  renderRoute({ fromCode, toCode }) {
    this.routeSection.hidden = !fromCode && !toCode;
    this.routeText.textContent = `${this.stationName(fromCode)} → ${this.stationName(toCode)}`;
  }

  stationName(code) {
    const station = this.stationsByCode.get(code);
    return station ? `${station.name} (${code})` : code || '?';
  }

  async swapRoute() {
    this.renderRoute(await SettingsStore.swapJourneyStations());
    this.statusMessage.textContent = 'Route swapped';
  }

  refresh() {
    this.selectionSummary.textContent = PassengerSelection.summary(PassengerSelection.applyLimit(this.checkboxes));
  }
}

new PassengerPopup().init();
