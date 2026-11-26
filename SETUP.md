# Seven Fishes sign-up: setup

The page (`index.html`) is hosted free on GitHub Pages. Sign-ups save to a Google Sheet you own, through a small Apps Script (`apps-script/Code.gs`). Nobody needs a login to sign up.

## 1. Make the Google Sheet and script (about 3 minutes)

1. Create a new Google Sheet, for example "Seven Fishes 2026".
2. In the Sheet, open **Extensions > Apps Script**.
3. Delete what's in `Code.gs` and paste in everything from `apps-script/Code.gs`. Save.
4. Click **Deploy > New deployment**. Under "Select type" pick **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, approve the permissions Google asks for (it's your own script), and copy the **Web app URL**. It ends in `/exec`.

## 2. Connect the page

Open `index.html`, find this line near the bottom, and paste your URL in:

```js
const API_URL = "PASTE_YOUR_APPS_SCRIPT_URL_HERE";
```

Commit and push. The page picks up new sign-ups every 20 seconds.

## 3. Turn on GitHub Pages

In the repo on GitHub: **Settings > Pages**, Source **Deploy from a branch**, branch **main**, folder **/ (root)**, Save. The site appears at `https://mtperini.github.io/seven-fishes/` within a minute or two.

## Good to know

- Everything is in the "Signups" tab of the Sheet. You can fix or delete rows there directly.
- The page is public: anyone with the link can see names and dishes, and add or edit entries.
- If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.
- `seven-fishes.html` is the Claude artifact version of the page and isn't part of the site.
