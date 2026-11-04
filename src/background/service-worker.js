importScripts('../shared/constants.js');

const IRCTC_ORIGIN = 'https://www.irctc.co.in/';

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'refill-passengers' && tab?.url?.startsWith(IRCTC_ORIGIN)) {
    chrome.tabs.sendMessage(tab.id, AUTOFILL_CONFIG.REFILL_MESSAGE);
  }
});
