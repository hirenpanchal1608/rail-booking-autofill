# Rail Booking Autofill

Chrome extension that fills saved journey, passenger and booking-preference details on the IRCTC website (www.irctc.co.in). Not affiliated with IRCTC or Indian Railways.

## Load locally

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select this folder.

## Build the store package

```sh
sh scripts/package.sh
```

The zip is created in `dist/` and contains only `manifest.json`, `src/` and `assets/`.

## Publish to the Chrome Web Store

1. **Privacy policy page**
   - Replace `CONTACT_EMAIL` in `docs/index.html` with the email you want to use for support.
   - Push this folder to a public GitHub repository.
   - In the repository, open **Settings → Pages**, set **Source** to "Deploy from a branch", branch `main`, folder `/docs`, and save.
   - The policy will be at `https://<your-github-username>.github.io/<repository-name>/`.
2. **Developer account**
   - Sign in at https://chrome.google.com/webstore/devconsole with your Google account and pay the one-time registration fee.
3. **Upload**
   - Click **New item** and upload the zip from `dist/`.
   - Fill the **Store listing**, **Privacy practices** and **Distribution** tabs using `store/listing.md`.
   - Add at least one screenshot (1280×800 or 640×400) without real personal details.
   - Submit for review.

## Releasing an update

1. Increase `version` in `manifest.json`.
2. Run `sh scripts/package.sh`.
3. Upload the new zip in the Developer Dashboard and submit for review.
