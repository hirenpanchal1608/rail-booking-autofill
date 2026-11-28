class PassengerPopup {
  static TOMORROW_LABEL = 'Tomorrow';

  constructor() {
    this.passengerList = document.getElementById('passengerList');
    this.itemTemplate = document.getElementById('passengerItemTemplate');
    this.emptyMessage = document.getElementById('emptyMessage');
    this.selectionSummary = document.getElementById('selectionSummary');
    this.statusMessage = document.getElementById('statusMessage');
    this.routeSection = document.getElementById('routeSection');
    this.routeFrom = document.getElementById('routeFrom');
    this.routeTo = document.getElementById('routeTo');
    this.routeDetails = document.getElementById('routeDetails');
    this.autofillEnabled = document.getElementById('autofillEnabled');
    this.checkboxes = [];
    this.stationsByCode = new Map();
  }

  async init() {
    document.getElementById('openSettingsButton').addEventListener('click', () => chrome.runtime.openOptionsPage());
    document.getElementById('swapRouteButton').addEventListener('click', () => this.swapRoute());
    this.autofillEnabled.addEventListener('change', () => this.toggleAutofill());
    document.getElementById('fillNowButton').addEventListener('click', () => this.fillNow());
    const [settings, stationData] = await Promise.all([SettingsStore.load(), StationStore.load()]);
    this.stationsByCode = new Map(stationData.stations.map(station => [station.code, station]));
    this.autofillEnabled.checked = settings.autofillEnabled;
    this.renderRoute(settings.journey);
    this.renderPassengers(settings.passengers);
    new ListReorder({
      container: this.passengerList,
      itemSelector: '.passenger-item',
      handleSelector: '.drag-handle',
      onReorder: items => this.saveOrder(items)
    });
  }

  renderPassengers(passengers) {
    this.passengerList.replaceChildren();
    this.checkboxes = passengers.map((passenger, index) => this.addItem(passenger, index));
    this.emptyMessage.hidden = this.checkboxes.length > 0;
    this.refresh();
  }

  async saveOrder(items) {
    const focusedPosition = items.findIndex(item => item.contains(document.activeElement));
    try {
      const settings = await SettingsStore.reorderPassengers(items.map(item => Number(item.dataset.index)));
      this.renderPassengers(settings.passengers);
      this.passengerList.children[focusedPosition]?.querySelector('.drag-handle').focus();
      this.statusMessage.textContent = 'Order saved';
    } catch (error) {
      this.statusMessage.textContent = error.message;
    }
  }

  addItem(passenger, index) {
    const item = this.itemTemplate.content.firstElementChild.cloneNode(true);
    item.dataset.index = index;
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

  renderRoute(journey) {
    this.routeSection.hidden = !SettingsStore.hasJourney(journey);
    this.renderStop(this.routeFrom, journey.fromCode);
    this.renderStop(this.routeTo, journey.toCode);
    this.routeDetails.textContent = this.journeyDetails(journey);
  }

  renderStop(stop, code) {
    stop.querySelector('.ticket-code').textContent = code || '—';
    stop.querySelector('.ticket-name').textContent = code ? this.stationsByCode.get(code)?.name ?? '' : 'Not set';
  }

  journeyDetails({ dateMode, date, quota }) {
    const day = dateMode === 'specific' && date
      ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
      : PassengerPopup.TOMORROW_LABEL;
    const quotaLabel = AUTOFILL_CONFIG.QUOTAS.find(item => item.value === quota && item.value)?.label;
    return [day, quotaLabel].filter(Boolean).join(' · ');
  }

  async swapRoute() {
    this.renderRoute((await SettingsStore.swapJourneyStations()).journey);
    this.statusMessage.textContent = 'Route swapped';
  }

  async toggleAutofill() {
    await SettingsStore.setAutofillEnabled(this.autofillEnabled.checked);
    this.statusMessage.textContent = this.autofillEnabled.checked ? 'Auto-fill is on' : 'Auto-fill is off. Use Fill now when needed.';
  }

  async fillNow() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url?.startsWith(AUTOFILL_CONFIG.IRCTC_ORIGIN)) {
      this.statusMessage.textContent = 'Open the IRCTC website in this tab first.';
      return;
    }
    try {
      const filled = await chrome.tabs.sendMessage(tab.id, AUTOFILL_CONFIG.REFILL_MESSAGE);
      this.statusMessage.textContent = filled ? 'Filling the IRCTC page…' : 'Open the train search or passenger details page first.';
    } catch {
      this.statusMessage.textContent = 'Refresh the IRCTC page and try again.';
    }
  }

  refresh() {
    this.selectionSummary.textContent = PassengerSelection.summary(PassengerSelection.applyLimit(this.checkboxes));
  }
}

new PassengerPopup().init();
