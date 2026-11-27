importScripts('../shared/constants.js');

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'refill-passengers' && tab?.url?.startsWith(AUTOFILL_CONFIG.IRCTC_ORIGIN)) {
    chrome.tabs.sendMessage(tab.id, AUTOFILL_CONFIG.REFILL_MESSAGE);
  }
});
