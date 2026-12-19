# Home Budget

A free, offline tracker for a household's income and spending. One codebase runs as an installable web app and as an Android app.
No account, no bank connection, no ads, no server: everything is stored on the device, in pounds (GBP).

<p>
  <img src="docs/light-overview.png" alt="Overview: money left this month, bills still due, spending by category and what is due next" width="200">
  <img src="docs/light-subscriptions.png" alt="Pick subscriptions from a list of popular UK services with their logos" width="200">
  <img src="docs/light-insights.png" alt="Insights: spending by category, six months of income and spending, and budgets" width="200">
  <img src="docs/dark-overview.png" alt="Overview in the dark theme" width="200">
</p>

## What it does

- **Income and expenses** with an amount, a category, a date and an optional description.
- **Home categories ready to use:** rent, gas, electricity, water, council tax, WiFi and broadband, phone, credit card bills,
  other bills, insurance, petrol, car parking, fines, transport, groceries, takeaway, shopping, subscriptions, health and other.
  Income: salary, benefits, side income, refunds, gifts. Add your own, rename, recolour or hide any of them.
- **Subscriptions from a list** of about 50 popular UK services with their logos: Netflix, Disney+, Amazon Prime, Prime Video,
  HBO Max, Apple TV, YouTube Premium, NOW, Spotify, Apple Music, ChatGPT, Claude, Gemini, iCloud+, Microsoft 365, Xbox, PlayStation,
  BT, Virgin Media, Sky and more. Tick the ones you pay for, pick your plan (for example Netflix with ads, Standard or Premium),
  check the price and the next payment date, done.
- **Regular payments** (bills, subscriptions and income such as your pay) repeat weekly, monthly or yearly and add themselves
  to your entries when they are due. Pause, change or stop them any time; past entries stay.
- **Overview** of the month: what is left, bills still due, where the money went, what is due next, and recent entries.
- **Insights:** spending by category, income and spending for the last six months (with a table view), and monthly budgets per category.
- **Light and dark theme**: one tap on the moon or sun at the top of any screen, or follow the phone in Settings.
- **Export to CSV** for Excel, Google Sheets or Numbers, and **backup and restore** as a JSON file.

## Run it

You need [Node.js](https://nodejs.org) 24 or newer.

```bash
npm install
npm run dev        # open the address it prints
```

| Command | What it does |
| --- | --- |
| `npm test` | Runs the unit tests (money, regular payments, stats, CSV, storage) |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Builds the web app into `dist/` |
| `npm run preview` | Serves the built app locally |

## Use it as a web app

`npm run build` produces a static site in `dist/`. Put that folder on any static host
(Netlify, Vercel, Cloudflare Pages, GitHub Pages). It uses relative paths, so it also works from a sub-folder.

Open the site on your phone and choose **Add to Home screen** (Android Chrome: menu, then *Install app*).
After the first visit it works without a connection.

## Build the Android app

The Android app is the same web app wrapped with [Capacitor](https://capacitorjs.com). The project lives in `android/`.

**Easiest: download the test build.** On an Android phone, open
[home-budget.apk](https://github.com/Krisdrozdowski281/home-budget-tracker/releases/download/preview/home-budget.apk)
(no GitHub account needed) and open the downloaded file. Android asks you to allow installing from your browser the first time.
The CI workflow rebuilds it on every push, and a newer build installs over the old one and keeps your data,
because debug builds are signed with the fixed test key in `android/app/debug.keystore`.

The same APK is also attached to each CI run as the `home-budget-debug-apk` artifact under the **Actions** tab.

**On your own computer** you need Android Studio (it brings the Android SDK and Java 21):

```bash
npm run android:sync   # build the web app and copy it into android/
npm run android:open   # open the project in Android Studio, then press Run
# or, without Android Studio's UI:
npm run android:apk    # writes android/app/build/outputs/apk/debug/app-debug.apk
```

Run `npm run android:sync` again after every change to the web code.

The app id is `com.drozzbuilds.homebudget`. To change it, edit `capacitor.config.ts`,
`android/app/build.gradle` (`namespace` and `applicationId`), `android/app/src/main/res/values/strings.xml`
and the package folder of `MainActivity.java`. Do this before you install the app, because Android treats a new id as a different app.

## Good to know

- **Data stays on the device.** The web app keeps it in the browser's storage for that site, the Android app in its own app storage.
  Clearing site data or uninstalling the app deletes it, so use *Settings, Save backup* now and then.
  The web app and the Android app do not share data; move it with a backup.
- **Saving files.** In the browser, CSV and backup files download. In the Android app they open the share sheet,
  so you can save them to Drive or Files or send them by email.
- **Regular payments catch up.** If the app has not been opened for a while, every payment that came due in between is added the next time it opens.
- **Prices in the subscription list** are typical UK monthly prices (most checked in December 2026). They only fill in the form;
  you confirm or change each one. Broadband and phone prices are left for you to enter.
- **Logos** belong to their owners and are only used to identify each service. They come from open icon sets;
  see [src/assets/logos/SOURCES.md](src/assets/logos/SOURCES.md). Disney+, TalkTalk, Plusnet, EE, Three, giffgaff
  and TV Licence have no logo in those sets yet and show their initials on the brand colour.
