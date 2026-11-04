class BookingPageAutofill {
  static SELECTORS = Object.freeze({
    passengerList: 'app-passenger-list',
    mobileInput: 'input#additionalMobileNumber',
    preferencesHeader: 'app-booking-preferences .section-header[aria-controls="bookingPreferencesBody"]',
    bookOnlyIfConfirmed: 'p-checkbox[formcontrolname="bookOnlyIfCnf"]',
    travelInsurance: 'p-checkbox[formcontrolname="travelInsuranceOpted"]',
    autoUpgradation: 'p-checkbox[formcontrolname="autoUpgradationSelected"]',
    paymentRadio: 'p-radiobutton[formcontrolname="paymentType"]',
    checkboxBox: '.ui-chkbox-box, .p-checkbox-box',
    radioBox: '.ui-radiobutton-box, .p-radiobutton-box',
    nativeInput: 'input'
  });
  static PREFERENCE_TIMEOUT_MS = 5000;

  constructor(settings) {
    this.settings = settings;
    this.passengerDialog = new PassengerDialog();
  }

  async run() {
    const added = await this.addMissingPassengers();
    this.fillMobileNumber();
    this.selectPaymentType();
    await this.applyPreferences();
    return added;
  }

  async addMissingPassengers() {
    const missing = SettingsStore.selectedPassengers(this.settings).filter(passenger => !this.isAlreadyAdded(passenger));
    for (const passenger of missing) {
      await this.passengerDialog.addPassenger(passenger);
    }
    return missing.length;
  }

  isAlreadyAdded(passenger) {
    const listText = document.querySelector(BookingPageAutofill.SELECTORS.passengerList)?.textContent ?? '';
    return listText.toLowerCase().includes(passenger.name.toLowerCase());
  }

  fillMobileNumber() {
    const input = DomUtils.findVisible(BookingPageAutofill.SELECTORS.mobileInput);
    if (this.settings.mobileNumber && input) {
      DomUtils.setInputValue(input, this.settings.mobileNumber);
    }
  }

  selectPaymentType() {
    if (!this.settings.paymentType) {
      return;
    }
    const radio = [...document.querySelectorAll(BookingPageAutofill.SELECTORS.paymentRadio)]
      .find(element => element.querySelector(BookingPageAutofill.SELECTORS.nativeInput)?.value === this.settings.paymentType);
    if (!radio) {
      throw new Error('Selected payment option is not available for this booking.');
    }
    radio.querySelector(BookingPageAutofill.SELECTORS.radioBox).click();
  }

  async applyPreferences() {
    const header = DomUtils.findVisible(BookingPageAutofill.SELECTORS.preferencesHeader);
    if (header?.getAttribute('aria-expanded') === 'false') {
      header.click();
    }
    const confirmed = await DomUtils.waitUntil(() => DomUtils.findVisible(BookingPageAutofill.SELECTORS.bookOnlyIfConfirmed),
      BookingPageAutofill.PREFERENCE_TIMEOUT_MS);
    if (!confirmed) {
      throw new Error('"Book only if confirm berths are allotted" option is not available for this booking.');
    }
    this.setCheckbox(confirmed, true);
    this.applyOptionalCheckbox(BookingPageAutofill.SELECTORS.travelInsurance, this.settings.travelInsurance);
    this.applyOptionalCheckbox(BookingPageAutofill.SELECTORS.autoUpgradation, this.settings.autoUpgradation);
  }

  applyOptionalCheckbox(selector, choice) {
    const checkbox = DomUtils.findVisible(selector);
    if (choice && checkbox) {
      this.setCheckbox(checkbox, choice === 'yes');
    }
  }

  setCheckbox(checkbox, checked) {
    const input = checkbox.querySelector(BookingPageAutofill.SELECTORS.nativeInput);
    if (input && !input.disabled && input.checked !== checked) {
      checkbox.querySelector(BookingPageAutofill.SELECTORS.checkboxBox).click();
    }
  }
}
