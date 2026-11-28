class PassengerDialog {
  static SELECTORS = Object.freeze({
    passengerList: 'app-passenger-list',
    newPassengerButton: 'app-passenger-input button.btn-new-passenger',
    dialog: '.add-passenger-dialog',
    nameInput: 'p-autocomplete[formcontrolname="passengerName"] input, input[formcontrolname="passengerName"]',
    ageInput: 'input[formcontrolname="passengerAge"]',
    genderDropdown: 'p-dropdown[formcontrolname="passengerGender"] .ui-dropdown, p-dropdown[formcontrolname="passengerGender"] .p-dropdown',
    dropdownItem: '.ap-dropdown-panel li.ui-dropdown-item, .ap-dropdown-panel li.p-dropdown-item',
    addButton: 'button.ap-add-btn'
  });

  isAdded(passenger) {
    const listText = document.querySelector(PassengerDialog.SELECTORS.passengerList)?.textContent ?? '';
    return listText.toLowerCase().includes(passenger.name.toLowerCase());
  }

  async addPassenger(passenger) {
    const dialog = await this.open();
    DomUtils.setInputValue(await DomUtils.waitForVisible(PassengerDialog.SELECTORS.nameInput, dialog), passenger.name);
    DomUtils.setInputValue(await DomUtils.waitForVisible(PassengerDialog.SELECTORS.ageInput, dialog), passenger.age);
    await this.selectGender(dialog, passenger.gender);
    (await DomUtils.waitForVisible(PassengerDialog.SELECTORS.addButton, dialog)).click();
    await this.waitUntilClosed(dialog, passenger.name);
    FieldHighlight.show(document.querySelector(PassengerDialog.SELECTORS.passengerList));
  }

  async open() {
    const openDialog = DomUtils.findVisible(PassengerDialog.SELECTORS.dialog);
    if (openDialog) {
      return openDialog;
    }
    (await DomUtils.waitForVisible(PassengerDialog.SELECTORS.newPassengerButton)).click();
    return DomUtils.waitForVisible(PassengerDialog.SELECTORS.dialog);
  }

  async selectGender(dialog, genderValue) {
    const label = SettingsStore.genderLabel(genderValue);
    (await DomUtils.waitForVisible(PassengerDialog.SELECTORS.genderDropdown, dialog)).click();
    const option = await DomUtils.waitUntil(() => [...document.querySelectorAll(PassengerDialog.SELECTORS.dropdownItem)]
      .find(item => DomUtils.isVisible(item) && item.textContent.trim() === label));
    if (!option) {
      throw new Error(`Gender option "${label}" not found`);
    }
    option.click();
  }

  async waitUntilClosed(dialog, passengerName) {
    const closed = await DomUtils.waitUntil(() => !DomUtils.isVisible(dialog));
    if (!closed) {
      throw new Error(`IRCTC did not accept passenger "${passengerName}". Please check the highlighted fields.`);
    }
  }
}
