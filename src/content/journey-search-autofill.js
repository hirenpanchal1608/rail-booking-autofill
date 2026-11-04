class JourneySearchAutofill {
  static SELECTORS = Object.freeze({
    fromField: '[role="combobox"][aria-label="From station"]',
    toField: '[role="combobox"][aria-label="To station"]',
    fromInput: 'input.from-search-input',
    toInput: 'input.to-search-input',
    stationOption: '.custom-option',
    stationCode: '.option-code',
    dateField: '[role="button"][aria-label="Select travel date"]',
    calendarPanel: '.custom-calendar-panel',
    calendarMonth: '.ui-datepicker-month, .p-datepicker-month',
    calendarYear: '.ui-datepicker-year, .p-datepicker-year',
    calendarNext: '.ui-datepicker-next, .p-datepicker-next',
    calendarPrev: '.ui-datepicker-prev, .p-datepicker-prev',
    calendarDay: 'td:not(.ui-datepicker-other-month) .ui-state-default',
    disabledDay: 'ui-state-disabled',
    quotaField: '[role="combobox"][aria-label="Quota"]',
    concessionField: '[role="combobox"][aria-label="Concession"]',
    listOption: '[role="option"]',
    optionName: '.option-name'
  });
  static MONTHS = Object.freeze(['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']);
  static MAX_MONTH_STEPS = 12;

  constructor(journey) {
    this.journey = journey;
  }

  async run() {
    const { SELECTORS } = JourneySearchAutofill;
    if (this.journey.fromCode) {
      await this.selectStation(SELECTORS.fromField, SELECTORS.fromInput, this.journey.fromCode);
    }
    if (this.journey.toCode) {
      await this.selectStation(SELECTORS.toField, SELECTORS.toInput, this.journey.toCode);
    }
    await this.selectDate(this.targetDateIso());
    await this.selectListOption(SELECTORS.quotaField, AUTOFILL_CONFIG.QUOTAS, this.journey.quota, 'Quota');
    await this.selectListOption(SELECTORS.concessionField, AUTOFILL_CONFIG.CONCESSIONS, this.journey.concession, 'Concession');
  }

  targetDateIso() {
    return this.journey.dateMode === 'specific' ? this.journey.date : IstClock.addDaysIso(IstClock.todayIso(), 1);
  }

  async selectStation(fieldSelector, inputSelector, code) {
    (await DomUtils.waitForVisible(fieldSelector)).click();
    DomUtils.setInputValue(await DomUtils.waitForVisible(inputSelector), code);
    const option = await DomUtils.waitUntil(() => [...document.querySelectorAll(JourneySearchAutofill.SELECTORS.stationOption)]
      .find(item => DomUtils.isVisible(item) && this.normalizeCode(item.querySelector(JourneySearchAutofill.SELECTORS.stationCode)?.textContent) === code));
    if (!option) {
      throw new Error(`Station code "${code}" not found in IRCTC suggestions.`);
    }
    option.click();
  }

  normalizeCode(text = '') {
    return text.replace(/[^A-Za-z]/g, '').toUpperCase();
  }

  async selectDate(isoDate) {
    if (isoDate < IstClock.todayIso()) {
      throw new Error(`Saved journey date ${isoDate} has already passed. Update it in the extension settings.`);
    }
    const [year, month, day] = isoDate.split('-').map(Number);
    (await DomUtils.waitForVisible(JourneySearchAutofill.SELECTORS.dateField)).click();
    const panel = await DomUtils.waitForVisible(JourneySearchAutofill.SELECTORS.calendarPanel);
    await this.showMonth(panel, year, month - 1);
    const dayLink = [...panel.querySelectorAll(JourneySearchAutofill.SELECTORS.calendarDay)].find(link => link.textContent.trim() === String(day));
    if (!dayLink || dayLink.classList.contains(JourneySearchAutofill.SELECTORS.disabledDay)) {
      throw new Error(`Date ${isoDate} is not open for booking on IRCTC.`);
    }
    dayLink.click();
  }

  async showMonth(panel, year, monthIndex) {
    for (let step = 0; step < JourneySearchAutofill.MAX_MONTH_STEPS; step++) {
      const offset = (year - this.shownYear(panel)) * 12 + monthIndex - this.shownMonthIndex(panel);
      if (offset === 0) {
        return;
      }
      panel.querySelector(offset > 0 ? JourneySearchAutofill.SELECTORS.calendarNext : JourneySearchAutofill.SELECTORS.calendarPrev).click();
      await DomUtils.delay(DomUtils.POLL_INTERVAL_MS);
    }
    throw new Error('Could not reach the journey month in the IRCTC calendar.');
  }

  shownMonthIndex(panel) {
    const text = panel.querySelector(JourneySearchAutofill.SELECTORS.calendarMonth).textContent.trim().toLowerCase();
    return JourneySearchAutofill.MONTHS.findIndex(month => text.startsWith(month));
  }

  shownYear(panel) {
    return Number(panel.querySelector(JourneySearchAutofill.SELECTORS.calendarYear).textContent.trim());
  }

  async selectListOption(fieldSelector, choices, value, fieldName) {
    const choice = choices.find(item => item.value === value);
    if (!choice?.pageLabels.length) {
      return;
    }
    (await DomUtils.waitForVisible(fieldSelector)).click();
    const option = await DomUtils.waitUntil(() => [...document.querySelectorAll(JourneySearchAutofill.SELECTORS.listOption)]
      .find(item => DomUtils.isVisible(item) && choice.pageLabels.includes(this.optionLabel(item))));
    if (!option) {
      throw new Error(`${fieldName} "${choice.label}" is not available on IRCTC.`);
    }
    option.click();
  }

  optionLabel(option) {
    return (option.querySelector(JourneySearchAutofill.SELECTORS.optionName) ?? option).textContent.trim().toUpperCase();
  }
}
