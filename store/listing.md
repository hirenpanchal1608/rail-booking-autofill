# Chrome Web Store listing – Rail Booking Autofill

Copy each section into the matching field of the Chrome Web Store Developer Dashboard.

## Store listing tab

**Name:** Rail Booking Autofill

**Summary (max 132 characters):**
Fills your saved passengers, journey search and booking preferences on the IRCTC website. Not affiliated with IRCTC.

**Category:** Productivity → Tools

**Language:** English

**Description:**

Book Indian Railways e-tickets faster by filling the forms you type every time.

Rail Booking Autofill works on the IRCTC website (www.irctc.co.in) and fills in details you save once:

• Journey search – From and To stations (pick by name, using the station list from the IRCTC website), journey date (tomorrow or a chosen date), quota and concession. You still click "Search Trains" yourself.
• Passengers – save up to 12 passengers and tick the ones travelling (up to 6) from the toolbar popup. Name, age and gender are added for you on the passenger details page.
• Booking preferences – optional mobile number, payment option, travel insurance, auto-upgradation and "Book only if confirm berths are allotted".
• Swap From and To in one click for a return trip.
• Tatkal countdown to the 10:00 AC and 11:00 non-AC booking windows.
• On the review page, the cursor is placed in the CAPTCHA box so you can type it straight away.
• Press Alt+Shift+P to fill again if a step was missed.

What it does NOT do:
• It does not solve CAPTCHAs, click Continue or Pay, or book tickets for you. You review and complete every booking yourself.
• It does not read or store your IRCTC password, OTPs or payment details.

Privacy: everything you save stays on your device. The extension has no server, no analytics and no tracking.

Disclaimer: Rail Booking Autofill is an independent tool. It is not affiliated with, endorsed by, or connected to IRCTC or Indian Railways. "IRCTC" is used only to describe the website the extension works on.

## Graphic assets

- Store icon (128×128): `assets/icons/icon-128.png`
- Screenshots (1280×800 or 640×400, at least 1): take them of the settings page, the toolbar popup and a filled IRCTC search form. Do not show real passenger names or mobile numbers.

## Privacy practices tab

**Single purpose:**
Fill the user's saved journey, passenger and booking-preference details into the forms on the IRCTC website (www.irctc.co.in).

**Permission justifications:**

- `storage`: Saves the user's passengers, journey and booking preferences, and the railway station list, on the user's device.
- `activeTab`: Lets the "fill again" keyboard shortcut (Alt+Shift+P) send a message only to the IRCTC tab the user is currently on.
- Host permission `https://www.irctc.co.in/*` (content script): Needed to fill the train search and passenger forms on the IRCTC website and to read the public station list that the site stores in the browser.

**Remote code:** No, I am not using remote code. All JavaScript is included in the package.

**Data usage – data types collected:**
- Personally identifiable information: Yes – passenger names, ages, genders and an optional mobile number entered by the user.
- All other categories: No.

**Data usage certifications (tick all three):**
- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

**Note for the data disclosure:** data is stored only locally in `chrome.storage.local` and is never transmitted off the device by the extension.

**Privacy policy URL:** `https://<your-github-username>.github.io/<repository-name>/`

## Distribution tab

- Visibility: Public (or Unlisted to share only by link first)
- Regions: India (or all regions)
- Pricing: Free
