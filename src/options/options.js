class OptionsPage {
  constructor() {
    this.form = document.getElementById('settingsForm');
    this.passengerList = document.getElementById('passengerList');
    this.rowTemplate = document.getElementById('passengerRowTemplate');
    this.addButton = document.getElementById('addPassengerButton');
    this.emptyMessage = document.getElementById('emptyMessage');
    this.selectionSummary = document.getElementById('selectionSummary');
    this.mobileInput = document.getElementById('mobileNumber');
    this.autofillInput = document.getElementById('autofillEnabled');
    this.statusMessage = document.getElementById('statusMessage');
    this.bookingSelects = {
      paymentType: { element: document.getElementById('paymentType'), choices: AUTOFILL_CONFIG.PAYMENT_TYPES },
      travelInsurance: { element: document.getElementById('travelInsurance'), choices: AUTOFILL_CONFIG.TOGGLE_CHOICES },
      autoUpgradation: { element: document.getElementById('autoUpgradation'), choices: AUTOFILL_CONFIG.TOGGLE_CHOICES }
    };
    this.journeySection = new JourneySection((select, choices) => this.populateSelect(select, choices));
  }

  async init() {
    this.populateSelect(this.rowTemplate.content.querySelector('select[name="gender"]'), AUTOFILL_CONFIG.GENDERS);
    Object.values(this.bookingSelects).forEach(({ element, choices }) => this.populateSelect(element, choices));
    const settings = await SettingsStore.load();
    settings.passengers.forEach((passenger, index) => this.addRow(passenger, index));
    this.mobileInput.value = settings.mobileNumber;
    this.autofillInput.checked = settings.autofillEnabled;
    this.journeySection.init(settings.journey, await StationStore.load());
    Object.entries(this.bookingSelects).forEach(([key, { element }]) => element.value = settings[key]);
    this.addButton.addEventListener('click', () => this.addRow());
    new ListReorder({
      container: this.passengerList,
      itemSelector: '.passenger-row',
      handleSelector: '.drag-handle',
      onReorder: () => {
        this.refreshRows();
        this.showStatus('Order changed. Click Save to keep it.', 'info');
      }
    });
    this.form.addEventListener('submit', event => this.save(event));
    this.refreshRows();
  }

  populateSelect(select, choices) {
    choices.forEach(choice => select.append(new Option(choice.label, choice.value)));
  }

  readBookingOptions() {
    return Object.fromEntries(Object.entries(this.bookingSelects).map(([key, { element }]) => [key, element.value]));
  }

  addRow(passenger = { name: '', age: '', gender: '', selected: PassengerSelection.canSelectMore(this.selectCheckboxes()) }, savedIndex) {
    const row = this.rowTemplate.content.firstElementChild.cloneNode(true);
    const selectCheckbox = row.querySelector('[name="selected"]');
    selectCheckbox.checked = passenger.selected;
    selectCheckbox.addEventListener('change', () => this.onSelectionChange(row, selectCheckbox.checked));
    this.setSavedIndex(row, savedIndex);
    row.querySelector('[name="name"]').value = passenger.name;
    row.querySelector('[name="age"]').value = passenger.age;
    row.querySelector('[name="gender"]').value = passenger.gender;
    row.querySelector('.btn-remove').addEventListener('click', () => {
      row.remove();
      this.refreshRows();
    });
    this.passengerList.append(row);
    this.refreshRows();
  }

  refreshRows() {
    const rows = this.rows();
    rows.forEach((row, index) => row.querySelector('.row-index').textContent = index + 1);
    this.addButton.disabled = rows.length >= AUTOFILL_CONFIG.MAX_SAVED_PASSENGERS;
    this.emptyMessage.hidden = rows.length > 0;
    const selectedCount = PassengerSelection.applyLimit(this.selectCheckboxes());
    this.selectionSummary.textContent = `${PassengerSelection.summary(selectedCount)} · ${rows.length} of max ${AUTOFILL_CONFIG.MAX_SAVED_PASSENGERS} saved`;
  }

  rows() {
    return [...this.passengerList.querySelectorAll('.passenger-row')];
  }

  selectCheckboxes() {
    return this.rows().map(row => row.querySelector('[name="selected"]'));
  }

  setSavedIndex(row, savedIndex) {
    row.dataset.savedIndex = savedIndex ?? '';
  }

  async onSelectionChange(row, selected) {
    this.refreshRows();
    if (row.dataset.savedIndex !== '') {
      await SettingsStore.setPassengerSelected(Number(row.dataset.savedIndex), selected);
      this.showStatus('Selection saved.', 'success');
    }
  }

  readPassenger(row) {
    return {
      name: row.querySelector('[name="name"]').value.trim().replace(/\s+/g, ' '),
      age: Number(row.querySelector('[name="age"]').value),
      gender: row.querySelector('[name="gender"]').value,
      selected: row.querySelector('[name="selected"]').checked
    };
  }

  validatePassenger(row, passenger) {
    const { NAME_LENGTH, AGE } = AUTOFILL_CONFIG;
    const checks = {
      name: passenger.name.length >= NAME_LENGTH.min && passenger.name.length <= NAME_LENGTH.max && /^[A-Za-z ]+$/.test(passenger.name),
      age: Number.isInteger(passenger.age) && passenger.age >= AGE.min && passenger.age <= AGE.max,
      gender: !!SettingsStore.genderLabel(passenger.gender)
    };
    Object.entries(checks).forEach(([field, valid]) => row.querySelector(`[name="${field}"]`).classList.toggle('invalid', !valid));
    return Object.values(checks).every(Boolean);
  }

  async save(event) {
    event.preventDefault();
    const rows = this.rows();
    const passengers = rows.map(row => this.readPassenger(row));
    const passengersValid = rows.map((row, index) => this.validatePassenger(row, passengers[index])).every(Boolean);
    const mobileNumber = this.mobileInput.value.trim();
    const mobileValid = !mobileNumber || AUTOFILL_CONFIG.MOBILE_PATTERN.test(mobileNumber);
    this.mobileInput.classList.toggle('invalid', !mobileValid);
    const journey = this.journeySection.read();
    const journeyValid = this.journeySection.validate(journey);
    if (!passengersValid || !mobileValid || !journeyValid) {
      const { NAME_LENGTH, AGE } = AUTOFILL_CONFIG;
      this.showStatus(`Fix highlighted fields: pick From/To stations from the list (different stations), future date, name ${NAME_LENGTH.min}-${NAME_LENGTH.max} letters, age ${AGE.min}-${AGE.max}, gender required, valid 10 digit mobile.`, 'error');
      return;
    }
    await SettingsStore.save({ autofillEnabled: this.autofillInput.checked, passengers, mobileNumber, journey, ...this.readBookingOptions() });
    rows.forEach((row, index) => this.setSavedIndex(row, index));
    this.showStatus('Settings saved.', 'success');
  }

  showStatus(message, type) {
    this.statusMessage.textContent = message;
    this.statusMessage.className = `status status--${type}`;
  }
}

new OptionsPage().init();
