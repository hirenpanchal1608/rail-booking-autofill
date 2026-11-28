class JourneySearchAutofill {
  static COMMON_SELECTORS = Object.freeze({
    calendarMonth: '.ui-datepicker-month, .p-datepicker-month',
    calendarYear: '.ui-datepicker-year, .p-datepicker-year',
    calendarNext: '.ui-datepicker-next, .p-datepicker-next',
    calendarPrev: '.ui-datepicker-prev, .p-datepicker-prev',
    calendarDay: 'td:not(.ui-datepicker-other-month) .ui-state-default',
    disabledDay: 'ui-state-disabled',
    listOption: '[role="option"]',
    optionName: '.option-name'
  });
  static MONTHS = Object.freeze(['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']);
  static MAX_MONTH_STEPS = 12;

  static forPage(journey) {
    const Form = [EticketJourneySearchAutofill, NgetJourneySearchAutofill].find(form => document.querySelector(form.PAGE_MARKER));
    if (!Form) {
      throw new Error('This IRCTC search page layout is not supported yet.');
    }
    return new Form(journey);
  }

  constructor(journey) {
    this.journey = journey;
    this.selectors = { ...JourneySearchAutofill.COMMON_SELECTORS, ...this.constructor.SELECTORS };
  }

  async run() {
    const { selectors } = this;
    if (this.journey.fromCode) {
      await this.selectStation(selectors.fromField, selectors.fromInput, this.journey.fromCode);
    }
    if (this.journey.toCode) {
      await this.selectStation(selectors.toField, selectors.toInput, this.journey.toCode);
    }
    await this.selectDate(this.targetDateIso());
    await this.selectListOption(selectors.quotaField, AUTOFILL_CONFIG.QUOTAS, this.journey.quota, 'Quota');
    await this.selectListOption(selectors.concessionField, AUTOFILL_CONFIG.CONCESSIONS, this.journey.concession, 'Concession');
  }

  targetDateIso() {
    return this.journey.dateMode === 'specific' ? this.journey.date : IstClock.addDaysIso(IstClock.todayIso(), 1);
  }

  async selectStation(fieldSelector, inputSelector, code) {
    const field = await DomUtils.waitForVisible(fieldSelector);
    field.click();
    DomUtils.setInputValue(await DomUtils.waitForVisible(inputSelector), code);
    const option = await DomUtils.waitUntil(() => [...document.querySelectorAll(this.selectors.stationOption)]
      .find(item => DomUtils.isVisible(item) && this.stationCode(item) === code));
    if (!option) {
      throw new Error(`Station code "${code}" not found in IRCTC suggestions.`);
    }
    option.click();
    FieldHighlight.show(field);
  }

  stationCode() {
    throw new Error(`${this.constructor.name} must implement stationCode(option)`);
  }

  async selectDate(isoDate) {
    if (isoDate < IstClock.todayIso()) {
      throw new Error(`Saved journey date ${isoDate} has already passed. Update it in the extension settings.`);
    }
    const [year, month, day] = isoDate.split('-').map(Number);
    const field = await DomUtils.waitForVisible(this.selectors.dateField);
    field.click();
    const panel = await DomUtils.waitForVisible(this.selectors.calendarPanel);
    await this.showMonth(panel, year, month - 1);
    const dayLink = [...panel.querySelectorAll(this.selectors.calendarDay)].find(link => link.textContent.trim() === String(day));
    if (!dayLink || dayLink.classList.contains(this.selectors.disabledDay)) {
      throw new Error(`Date ${isoDate} is not open for booking on IRCTC.`);
    }
    dayLink.click();
    FieldHighlight.show(field);
  }

  async showMonth(panel, year, monthIndex) {
    for (let step = 0; step < JourneySearchAutofill.MAX_MONTH_STEPS; step++) {
      const offset = (year - this.shownYear(panel)) * 12 + monthIndex - this.shownMonthIndex(panel);
      if (offset === 0) {
        return;
      }
      panel.querySelector(offset > 0 ? this.selectors.calendarNext : this.selectors.calendarPrev).click();
      await DomUtils.delay(DomUtils.POLL_INTERVAL_MS);
    }
    throw new Error('Could not reach the journey month in the IRCTC calendar.');
  }

  shownMonthIndex(panel) {
    const text = panel.querySelector(this.selectors.calendarMonth).textContent.trim().toLowerCase();
    return JourneySearchAutofill.MONTHS.findIndex(month => text.startsWith(month));
  }

  shownYear(panel) {
    return Number(panel.querySelector(this.selectors.calendarYear).textContent.trim());
  }

  async selectListOption(fieldSelector, choices, value, fieldName) {
    const choice = choices.find(item => item.value === value);
    if (!choice?.pageLabels.length) {
      return;
    }
    const field = await DomUtils.waitForVisible(fieldSelector);
    field.click();
    const option = await DomUtils.waitUntil(() => [...document.querySelectorAll(this.selectors.listOption)]
      .find(item => DomUtils.isVisible(item) && choice.pageLabels.includes(this.optionLabel(item))));
    if (!option) {
      throw new Error(`${fieldName} "${choice.label}" is not available on IRCTC.`);
    }
    option.click();
    FieldHighlight.show(field);
  }

  optionLabel(option) {
    return (option.querySelector(this.selectors.optionName) ?? option).textContent.trim().toUpperCase();
  }
}

class EticketJourneySearchAutofill extends JourneySearchAutofill {
  static PAGE_MARKER = '[role="combobox"][aria-label="From station"]';
  static SELECTORS = Object.freeze({
    fromField: '[role="combobox"][aria-label="From station"]',
    toField: '[role="combobox"][aria-label="To station"]',
    fromInput: 'input.from-search-input',
    toInput: 'input.to-search-input',
    stationOption: '.custom-option',
    stationCode: '.option-code',
    dateField: '[role="button"][aria-label="Select travel date"]',
    calendarPanel: '.custom-calendar-panel',
    quotaField: '[role="combobox"][aria-label="Quota"]',
    concessionField: '[role="combobox"][aria-label="Concession"]'
  });

  stationCode(option) {
    return (option.querySelector(this.selectors.stationCode)?.textContent ?? '').replace(/[^A-Za-z]/g, '').toUpperCase();
  }
}

class NgetJourneySearchAutofill extends JourneySearchAutofill {
  static PAGE_MARKER = 'p-autocomplete[formcontrolname="origin"]';
  static SELECTORS = Object.freeze({
    fromField: 'p-autocomplete[formcontrolname="origin"] input',
    toField: 'p-autocomplete[formcontrolname="destination"] input',
    fromInput: 'p-autocomplete[formcontrolname="origin"] input',
    toInput: 'p-autocomplete[formcontrolname="destination"] input',
    stationOption: '.ui-autocomplete-panel li.ui-autocomplete-list-item',
    dateField: 'p-calendar[formcontrolname="journeyDate"] input',
    calendarPanel: 'p-calendar[formcontrolname="journeyDate"] .ui-datepicker',
    quotaField: 'p-dropdown[formcontrolname="journeyQuota"] .ui-dropdown',
    concessionField: 'p-dropdown[formcontrolname="ticketConcessionType"] .ui-dropdown'
  });
  static STATION_PATTERN = / - ([A-Z0-9]+) \(/;
  static JOURNEY_SEPARATOR = '➨';

  stationCode(option) {
    const text = option.textContent;
    return text.includes(NgetJourneySearchAutofill.JOURNEY_SEPARATOR) ? '' : NgetJourneySearchAutofill.STATION_PATTERN.exec(text)?.[1] ?? '';
  }
}
