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

Rail Booking Autofill works on the IRCTC website (www.irctc.co.in), on both the new and the older page designs, and fills in details you save once:

• Journey search – From and To stations (pick by name, using the station list from the IRCTC website), journey date (tomorrow or a chosen date), quota and concession. You still click "Search Trains" yourself.
• Passengers – save up to 12 passengers, drag them into the order you want, and tick the ones travelling (up to 6) from the toolbar popup. Name, age and gender are added for you on the passenger details page.
• Booking preferences – optional mobile number, payment option, travel insurance, auto-upgradation and "Book only if confirm berths are allotted".
• You stay in control – turn "Auto-fill on IRCTC" off when you don't need it, and click "Fill now" in the popup (or press Alt+Shift+P) to fill the page you are on.
• See what was filled – every field the extension fills glows green for a moment.
• Swap From and To in one click for a return trip.
• IRCTC's language prompt is answered with English for you.
• Tatkal countdown to the 10:00 AC and 11:00 non-AC booking windows.
• On the review page, the cursor is placed in the CAPTCHA box so you can type it straight away.

What it does NOT do:
• It does not solve CAPTCHAs, click Continue or Pay, or book tickets for you. You review and complete every booking yourself.
• It does not read or store your IRCTC password, OTPs or payment details.

Privacy: everything you save stays on your device. The extension has no server, no analytics and no tracking.

Disclaimer: Rail Booking Autofill is an independent tool. It is not affiliated with, endorsed by, or connected to IRCTC or Indian Railways. "IRCTC" is used only to describe the website the extension works on.

## Graphic assets

- Store icon (128×128): `assets/icons/icon-128.png`
- Screenshots (1280×800): `store/screenshots/1-settings.png`, `2-station-picker.png`, `3-popup.png` (made-up names and numbers only).
- Small promo tile (440×280): `store/promo/small-promo-tile-440x280.png`
- Marquee promo tile (1400×560, optional): `store/promo/marquee-promo-tile-1400x560.png`

## Privacy practices tab

**Single purpose:**
Fill the user's saved journey, passenger and booking-preference details into the forms on the IRCTC website (www.irctc.co.in).

**Permission justifications:**

- `storage`: Saves the user's passengers, journey and booking preferences, and the railway station list, on the user's device.
- `activeTab`: Lets the "Fill now" button in the toolbar popup and the Alt+Shift+P keyboard shortcut send a fill request only to the IRCTC tab the user is currently on, when the user asks for it.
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

**Privacy policy URL:** `https://hirenpanchal1608.github.io/rail-booking-autofill/`

## Distribution tab

- Visibility: Public (or Unlisted to share only by link first)
- Regions: India (or all regions)
- Pricing: Free
