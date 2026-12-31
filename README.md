<div align="center">

<img src="docs/readme/icon.png" alt="maCarnet icon" width="96">

# maCarnet

**Save the recipe. Skip the story. Just cook.**

<a href="https://github.com/imadlourd/macarnet/releases/latest"><img src="https://img.shields.io/github/v/release/imadlourd/macarnet?label=release&style=flat-square&labelColor=14160F&color=F2A91D" alt="Latest release"></a>
<a href="https://github.com/imadlourd/macarnet/releases"><img src="https://img.shields.io/github/downloads/imadlourd/macarnet/total?label=downloads&style=flat-square&labelColor=14160F&color=F2A91D" alt="Downloads"></a>
<img src="https://img.shields.io/badge/Android-8.0%2B-F2A91D?style=flat-square&labelColor=14160F&logo=android&logoColor=white" alt="Android 8.0+">
<img src="https://img.shields.io/badge/ads-none-3E4D22?style=flat-square&labelColor=14160F" alt="No ads">
<img src="https://img.shields.io/badge/account-not%20needed-3E4D22?style=flat-square&labelColor=14160F" alt="No account">

<a href="https://github.com/imadlourd/macarnet/releases/latest/download/maCarnet.apk"><img src="https://img.shields.io/badge/Download-APK-F2A91D?style=for-the-badge&logo=android&logoColor=white&labelColor=14160F" alt="Download the Android APK" height="40"></a>

[Website](https://macarnet.pages.dev) · [Releases](https://github.com/imadlourd/macarnet/releases) · [Install guide](#install) · [Build from source](#build-from-source)

<br>

<a href="docs/readme/macarnet-launch.mp4"><img src="docs/readme/demo.gif" alt="maCarnet in 10 seconds: save a recipe from a link, cook it one big step at a time, rate it in the diary" width="100%"></a>

<sub>Click the animation for the full-quality video.</sub>

</div>

## Why maCarnet

Most recipes live as links and videos: slow to cook from, with ads, life stories and a video you have to scrub through
with floury hands.

maCarnet turns a website link into a clean recipe you own in about 10 seconds. YouTube links work too, from the video's
description or its spoken transcript. Then it shows the recipe one big step at a time, with the amounts inside the step and timers that ring with the phone locked. Afterwards a
diary remembers how it went and what to change next time.

It's a small, free Android app. No account, no ads, no tracking: everything stays on your phone.

## Features

**Getting recipes in**

- Share a link from Chrome, YouTube or WhatsApp straight to maCarnet, or paste a link or text, or type a recipe.
- Websites are read from the page's recipe data. For YouTube, maCarnet reads the video description; if there is no
  recipe there it tries the spoken transcript (best effort, 20 to 30 seconds, and it often needs fixes on the Check
  screen), and otherwise offers to paste the text.
- Every import goes through a **Check screen**: each line is labelled as a section, ingredient or step. Tap a label to
  fix it. Lines the app isn't sure about are flagged, never silently dropped.
- Photos are saved on the phone, so recipes work offline.

**Before cooking**

- Change the servings and every amount scales, rounded to friendly values (never 0.37 eggs).
- Switch between metric and US units.
- Tap what you already have; the rest goes to the shopping list in one tap.

**Cook mode**

- One step at a time in very large text, with the amounts you need shown inside the step.
- Named timers found in the steps. Several can run together and they ring with the phone locked.
- The screen stays on. Swipe or tap to move between steps, or turn on **Wave to advance** (off by default) to
  move with a hand over the phone.
- Dark by default, with a light option.

**Shopping list**

- Amounts merge (200 g + 150 g butter = 350 g) and items are grouped by shop section.
- Check things off with a tap, and share the list as text.

**Diary**

- Rate each dish with forks (up or down) or plates, add notes on what you changed, and leave a **Next-time note**
  that shows up on the recipe and in Cook mode.

<div align="center">
<img src="docs/readme/screenshots/01-home.png" width="13%" alt="Home: the recipe grid">
<img src="docs/readme/screenshots/02-recipe.png" width="13%" alt="A recipe with servings and units">
<img src="docs/readme/screenshots/03-cook.png" width="13%" alt="Cook mode">
<img src="docs/readme/screenshots/04-check.png" width="13%" alt="The check screen">
<img src="docs/readme/screenshots/05-diary.png" width="13%" alt="The diary">
<img src="docs/readme/screenshots/06-shopping.png" width="13%" alt="The shopping list">
<img src="docs/readme/screenshots/07-settings.png" width="13%" alt="Settings">
</div>

## Install

maCarnet isn't on Google Play; you install the APK from this repo. Needs **Android 8.0 or newer**.

1. On your phone, open the [latest release](https://github.com/imadlourd/macarnet/releases/latest) and
   tap **maCarnet.apk**.
2. If the browser warns that the file might be harmful, tap **Download anyway**.
3. Open the file. Android asks to allow installs from your browser or Files app: tap **Settings**,
   turn on **Allow from this source**, and go back.
4. Tap **Install**. If Play Protect says the developer is unknown, tap **More details → Install
   anyway**.
5. Open maCarnet. It asks for notification permission the first time you start a timer, so it can ring.

**Updating:** install the newer `maCarnet.apk` over the old one and your recipes are kept. Don't uninstall
first, that deletes them.

## Privacy

There's no account and no server. Your recipes, photos and diary never leave the phone (Android's own backup to your
Google account may copy them, if you have it on). The app makes only free, public requests, with nothing about you
in them:

- **Recipe pages**: fetched from the link you give it (a website, or YouTube for a video's description and
  transcript), and the recipe's photo.

No ads, no analytics, no paid service and no API key.

## Build from source

You need [bun](https://bun.sh), Node 22+, and the Android SDK with a phone (USB debugging on) or an
emulator.

```bash
git clone https://github.com/imadlourd/macarnet.git
cd macarnet
bun install
bun run prebuild:android   # generates android/
bunx expo run:android      # builds the dev app and installs it
```

After the first build, `bunx expo start --dev-client` reloads code changes on the phone.
Tests and checks: `bun verify`.

**Release APK**

```bash
bun run prebuild:android
cd android && ./gradlew app:assembleRelease
```

Release builds are signed with the key named in `~/.gradle/gradle.properties` (`MACARNET_UPLOAD_STORE_FILE`,
`MACARNET_UPLOAD_KEY_ALIAS`, `MACARNET_UPLOAD_STORE_PASSWORD`, `MACARNET_UPLOAD_KEY_PASSWORD`). Without them they
fall back to the debug key, which is fine for testing but not for sharing.

The file lands in `android/app/build/outputs/apk/release/`. Attach it to a GitHub release as
**`maCarnet.apk`**: the website and the Download button link to `releases/latest/download/maCarnet.apk`.

## How it's built

maCarnet is an [Expo](https://expo.dev) (React Native) app.

| Part                      | Library                            |
| ------------------------- | ---------------------------------- |
| Navigation                | expo-router                        |
| Styling                   | react-native-unistyles             |
| State, saved on the phone | Legend State + MMKV                |
| Data fetching             | TanStack Query                     |
| Lists                     | Legend List                        |
| Animation                 | Reanimated + react-native-worklets |
| Timers that ring          | expo-notifications                 |

```
src/
  app/          screens (expo-router routes)
  components/   one folder per screen; ui/ holds shared pieces
  modules/      splitter, readers, recipe, shopping, diary, lang (en)
  stores/       saved state: recipes, diary, shopping, settings
  api/          recipe page requests
modules/       the proximity sensor module (wave to advance)
app.config.ts   app config, native plugins and release signing
patches/        small Metro fixes, applied on install
```

All text and recipe words live in one language module, so another language means adding one file.

## Feedback

Found a bug or want a feature? [Open an issue](https://github.com/imadlourd/macarnet/issues).

## License

maCarnet is free and open source under the [MIT License](LICENSE).
