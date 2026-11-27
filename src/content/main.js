class PageWatcher {
  constructor(handlers) {
    this.handlers = handlers;
    this.processedPages = new WeakSet();
  }

  start() {
    if (this.observer) {
      return;
    }
    this.observer = new MutationObserver(() => this.check());
    this.observer.observe(document.body, { childList: true, subtree: true });
    this.check();
  }

  stop() {
    this.observer?.disconnect();
    this.observer = null;
  }

  check() {
    Object.entries(this.handlers).forEach(([selector, handler]) => {
      const page = document.querySelector(selector);
      if (page && !this.processedPages.has(page)) {
        this.processedPages.add(page);
        handler();
      }
    });
  }
}

class PageAutofill {
  constructor(pageSelector) {
    this.pageSelector = pageSelector;
    this.running = false;
  }

  isOnPage() {
    return !!document.querySelector(this.pageSelector);
  }

  async run() {
    if (this.running || !this.isOnPage()) {
      return;
    }
    this.running = true;
    try {
      const message = await this.fill(await SettingsStore.load());
      if (message) {
        Toast.show(`${AUTOFILL_CONFIG.APP_NAME}: ${message.text}`, message.type);
      }
    } catch (error) {
      console.error(`[${AUTOFILL_CONFIG.APP_NAME}]`, error);
      Toast.show(`${AUTOFILL_CONFIG.APP_NAME}: ${error.message}`, 'error');
    } finally {
      this.running = false;
    }
  }

  async fill() {
    throw new Error(`${this.constructor.name} must implement fill(settings)`);
  }
}

class PassengerPageAutofill extends PageAutofill {
  constructor() {
    super('app-passenger-input');
  }

  async fill(settings) {
    if (!SettingsStore.selectedPassengers(settings).length && !settings.mobileNumber) {
      return { text: 'no passengers selected. Tick them from the extension icon.', type: 'info' };
    }
    const added = await new BookingPageAutofill(settings).run();
    return { text: `added ${added} passenger(s). Please review before continuing.`, type: 'success' };
  }
}

class JourneyPageAutofill extends PageAutofill {
  constructor() {
    super('app-jp-input');
  }

  async fill(settings) {
    if (!SettingsStore.hasJourney(settings.journey)) {
      return null;
    }
    await new JourneySearchAutofill(settings.journey).run();
    return { text: 'journey filled. Check it and click Search Trains.', type: 'success' };
  }
}

class CaptchaFocus {
  static PAGE_SELECTOR = 'app-review-booking';
  static INPUT_SELECTOR = 'input[formcontrolname="captcha"]';

  static async run() {
    try {
      const input = await DomUtils.waitForVisible(CaptchaFocus.INPUT_SELECTOR);
      input.scrollIntoView({ block: 'center' });
      input.focus();
    } catch (error) {
      console.warn(`[${AUTOFILL_CONFIG.APP_NAME}]`, error.message);
    }
  }
}

const pageAutofills = [new PassengerPageAutofill(), new JourneyPageAutofill()];
const pageWatcher = new PageWatcher({
  ...Object.fromEntries(pageAutofills.map(autofill => [autofill.pageSelector, () => autofill.run()])),
  [CaptchaFocus.PAGE_SELECTOR]: () => CaptchaFocus.run()
});
new AutofillSwitch([pageWatcher, new TatkalCountdown()]).start();
StationListSync.run();
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message === AUTOFILL_CONFIG.REFILL_MESSAGE) {
    const pageFills = pageAutofills.filter(autofill => autofill.isOnPage());
    pageFills.forEach(autofill => autofill.run());
    sendResponse(pageFills.length > 0);
  }
});
