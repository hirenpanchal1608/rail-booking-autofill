class PassengerRows {
  static SELECTORS = Object.freeze({
    row: 'app-passenger-input app-passenger',
    nameInput: 'p-autocomplete[formcontrolname="passengerName"] input',
    ageInput: 'input[formcontrolname="passengerAge"]',
    genderSelect: 'select[formcontrolname="passengerGender"]',
    addLink: 'app-passenger-input span.prenext'
  });
  static ADD_LINK_TEXT = '+ Add Passenger';

  rows() {
    return [...document.querySelectorAll(PassengerRows.SELECTORS.row)];
  }

  nameOf(row) {
    return row.querySelector(PassengerRows.SELECTORS.nameInput)?.value.trim() ?? '';
  }

  isAdded(passenger) {
    return this.rows().some(row => this.nameOf(row).toLowerCase() === passenger.name.toLowerCase());
  }

  async addPassenger(passenger) {
    const row = this.rows().find(item => !this.nameOf(item)) ?? await this.addRow();
    const nameInput = row.querySelector(PassengerRows.SELECTORS.nameInput);
    const ageInput = row.querySelector(PassengerRows.SELECTORS.ageInput);
    const genderSelect = row.querySelector(PassengerRows.SELECTORS.genderSelect);
    DomUtils.setInputValue(nameInput, passenger.name);
    DomUtils.setInputValue(ageInput, passenger.age);
    DomUtils.setSelectValue(genderSelect, passenger.gender);
    [nameInput, ageInput, genderSelect].forEach(field => FieldHighlight.show(field));
  }

  async addRow() {
    const count = this.rows().length;
    const link = [...document.querySelectorAll(PassengerRows.SELECTORS.addLink)].find(item => item.textContent.trim() === PassengerRows.ADD_LINK_TEXT);
    if (!link) {
      throw new Error('IRCTC does not allow adding more passengers on this page.');
    }
    link.click();
    const row = await DomUtils.waitUntil(() => this.rows().length > count && this.rows().at(-1));
    if (!row) {
      throw new Error('IRCTC did not add a new passenger row.');
    }
    return row;
  }
}
