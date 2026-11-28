class BookingPageAutofill {
  static COMMON_SELECTORS = Object.freeze({
    paymentRadio: 'p-radiobutton[formcontrolname="paymentType"]',
    radioBox: '.ui-radiobutton-box, .p-radiobutton-box',
    nativeInput: 'input'
  });

  static async forPage(settings) {
    const Page = await DomUtils.waitUntil(() => [EticketBookingPageAutofill, NgetBookingPageAutofill].find(page => document.querySelector(page.PAGE_MARKER)));
    if (!Page) {
      throw new Error('This IRCTC passenger page layout is not supported yet.');
    }
    return new Page(settings);
  }

  constructor(settings, passengerForm) {
    this.settings = settings;
    this.passengerForm = passengerForm;
    this.selectors = { ...BookingPageAutofill.COMMON_SELECTORS, ...this.constructor.SELECTORS };
  }

  async run() {
    const added = await this.addMissingPassengers();
    this.fillMobileNumber();
    this.selectPaymentType();
    await this.applyPreferences();
    return added;
  }

  async addMissingPassengers() {
    const missing = SettingsStore.selectedPassengers(this.settings).filter(passenger => !this.passengerForm.isAdded(passenger));
    for (const passenger of missing) {
      await this.passengerForm.addPassenger(passenger);
    }
    return missing.length;
  }

  fillMobileNumber() {
    const input = DomUtils.findVisible(this.selectors.mobileInput);
    if (this.settings.mobileNumber && input) {
      DomUtils.setInputValue(input, this.settings.mobileNumber);
      FieldHighlight.show(input);
    }
  }

  selectPaymentType() {
    if (!this.settings.paymentType) {
      return;
    }
    const radio = [...document.querySelectorAll(this.selectors.paymentRadio)]
      .find(element => element.querySelector(this.selectors.nativeInput)?.value === this.settings.paymentType);
    if (!radio) {
      throw new Error('Selected payment option is not available for this booking.');
    }
    radio.querySelector(this.selectors.radioBox).click();
    FieldHighlight.show(radio.closest('label') ?? radio);
  }

  async applyPreferences() {
    throw new Error(`${this.constructor.name} must implement applyPreferences()`);
  }

  applyOptionalCheckbox(selector, choice) {
    const checkbox = this.findCheckbox(selector);
    if (choice && checkbox) {
      this.setCheckbox(checkbox, choice === 'yes');
      FieldHighlight.show(this.highlightTarget(checkbox));
    }
  }

  findCheckbox(selector) {
    return DomUtils.findVisible(selector);
  }

  highlightTarget(checkbox) {
    return checkbox;
  }

  setCheckbox() {
    throw new Error(`${this.constructor.name} must implement setCheckbox(checkbox, checked)`);
  }
}

class EticketBookingPageAutofill extends BookingPageAutofill {
  static PAGE_MARKER = 'app-passenger-input button.btn-new-passenger';
  static SELECTORS = Object.freeze({
    mobileInput: 'input#additionalMobileNumber',
    preferencesHeader: 'app-booking-preferences .section-header[aria-controls="bookingPreferencesBody"]',
    bookOnlyIfConfirmed: 'p-checkbox[formcontrolname="bookOnlyIfCnf"]',
    travelInsurance: 'p-checkbox[formcontrolname="travelInsuranceOpted"]',
    autoUpgradation: 'p-checkbox[formcontrolname="autoUpgradationSelected"]',
    checkboxBox: '.ui-chkbox-box, .p-checkbox-box'
  });
  static PREFERENCE_TIMEOUT_MS = 5000;

  constructor(settings) {
    super(settings, new PassengerDialog());
  }

  async applyPreferences() {
    const header = DomUtils.findVisible(this.selectors.preferencesHeader);
    if (header?.getAttribute('aria-expanded') === 'false') {
      header.click();
    }
    const confirmed = await DomUtils.waitUntil(() => DomUtils.findVisible(this.selectors.bookOnlyIfConfirmed),
      EticketBookingPageAutofill.PREFERENCE_TIMEOUT_MS);
    if (!confirmed) {
      throw new Error('"Book only if confirm berths are allotted" option is not available for this booking.');
    }
    this.setCheckbox(confirmed, true);
    FieldHighlight.show(confirmed);
    this.applyOptionalCheckbox(this.selectors.travelInsurance, this.settings.travelInsurance);
    this.applyOptionalCheckbox(this.selectors.autoUpgradation, this.settings.autoUpgradation);
  }

  setCheckbox(checkbox, checked) {
    const input = checkbox.querySelector(this.selectors.nativeInput);
    if (input && !input.disabled && input.checked !== checked) {
      checkbox.querySelector(this.selectors.checkboxBox).click();
    }
  }
}

class NgetBookingPageAutofill extends BookingPageAutofill {
  static PAGE_MARKER = 'app-passenger-input app-passenger';
  static SELECTORS = Object.freeze({
    mobileInput: 'input#mobileNumber',
    bookOnlyIfConfirmed: 'input[type="checkbox"][formcontrolname="bookOnlyIfCnf"]',
    travelInsurance: 'input[type="checkbox"][formcontrolname="travelInsuranceOpted"]',
    autoUpgradation: 'input[type="checkbox"][formcontrolname="autoUpgradationSelected"]'
  });

  constructor(settings) {
    super(settings, new PassengerRows());
  }

  async applyPreferences() {
    this.applyOptionalCheckbox(this.selectors.bookOnlyIfConfirmed, 'yes');
    this.applyOptionalCheckbox(this.selectors.travelInsurance, this.settings.travelInsurance);
    this.applyOptionalCheckbox(this.selectors.autoUpgradation, this.settings.autoUpgradation);
  }

  findCheckbox(selector) {
    return document.querySelector(selector);
  }

  highlightTarget(input) {
    return document.querySelector(`label[for="${input.id}"]`) ?? input;
  }

  setCheckbox(input, checked) {
    if (!input.disabled && input.checked !== checked) {
      input.click();
    }
  }
}
