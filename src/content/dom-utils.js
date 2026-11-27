class DomUtils {
  static DEFAULT_TIMEOUT_MS = 10000;
  static POLL_INTERVAL_MS = 100;

  static delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  static isVisible(element) {
    return !!element && element.isConnected && element.getClientRects().length > 0;
  }

  static async waitUntil(predicate, timeoutMs = DomUtils.DEFAULT_TIMEOUT_MS) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const result = predicate();
      if (result) {
        return result;
      }
      await DomUtils.delay(DomUtils.POLL_INTERVAL_MS);
    }
    return null;
  }

  static findVisible(selector, root = document) {
    return [...root.querySelectorAll(selector)].find(element => DomUtils.isVisible(element)) ?? null;
  }

  static async waitForVisible(selector, root = document, timeoutMs = DomUtils.DEFAULT_TIMEOUT_MS) {
    const element = await DomUtils.waitUntil(() => DomUtils.findVisible(selector, root), timeoutMs);
    if (!element) {
      throw new Error(`Element not found: ${selector}`);
    }
    return element;
  }

  static setInputValue(input, value) {
    const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    input.focus();
    valueSetter.call(input, String(value));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  static setSelectValue(select, value) {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
}
