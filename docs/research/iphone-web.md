# Research: iPhone web facts (haptics, engine, visibility, audio)

For SB-T02, 2026-11-30.

Labels: [V] verified in the text read, [S] search snippet only, [I] inference, [C] sources conflict, NOT FOUND.
WebFetch returns a model summary of each page, not raw text: here [V] means "verified on the fetched page"
(quotes are as the summary gave them). Sources dated before 2025 are marked (pre-2025, possibly stale).

Version note: caniuse (fetched 2026-11-30) already lists Safari on iOS up to 27.2, and Safari 27.0 shipped
2026-09-14, so the iPhone 13 may be on iOS 27, not 26. [V] https://caniuse.com/vibration ;
https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes.md

**Done means:** an answer with sources (or NOT FOUND) for each of: 1 haptics, 2 Chrome's engine on iOS in
the EU, 3 Page Visibility in an iframe, 4 audio unlock and interruption rules, 5 Fullscreen API on iPhone.

## 1. Haptics

- Safari on iOS does not support `navigator.vibrate`: caniuse lists "3.2 - 27.1: Not supported" and
  "27.2: Not supported". [V] https://caniuse.com/vibration (fetched 2026-11-30)
- Chrome on iOS: caniuse's vibration page has no Chrome for iOS row. NOT FOUND as a table entry. Chrome on iOS
  uses WebKit (see section 2), so it inherits Safari's lack of the API. [I]
- Software Mansion (2026-08-18): Safari does not implement `navigator.vibrate()`; support is effectively
  Chromium-only. [V] https://swmansion.com/blog/haptic-feedback-on-the-web-why-the-web-deliberately-refuses-to-be-as-tactile-as-native-apps
- An MDN compat issue claiming vibrate works on iOS Safari (opened 2026-03-03) was closed by its own author
  the next day: the "vibration" came from a library toggling a hidden `<input type="checkbox" switch>`, not
  native support. [V] https://github.com/mdn/browser-compat-data/issues/29166
- Correction to the brief: the `switch` element arrived in Safari 17.4, but the haptic on it was added in
  Safari 18: "Added haptic feedback for `<input type=checkbox switch>` on iOS." (released 2024-09-16).
  [V] https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes.md (pre-2025)
- The web-haptics library (lochie/web-haptics) uses that switch trick on iOS and `navigator.vibrate()` on
  Android, per a W3C Device APIs list post of 2026-03-03. [V] https://lists.w3.org/Archives/Public/public-device-apis-log/2026Mar/0000.html
- A Flarum forum post reports Flarum 2.0's haptics (built on web-haptics) stopped working on iOS 26.5,
  blaming Apple closing the mechanism; earlier iOS versions unaffected. [S] https://discuss.flarum.org/d/39406/17
  (the page did not load for fetching; no Apple or WebKit confirmation found)
- Safari 26.5 and 27.0 release notes: no haptic item seen; Safari 27 lists only a switch appearance fix
  ("behave more like other controls with regards to native appearance CSS properties").
  [V] https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes.md (2026-09-14)
- Whether the switch haptic fires inside a cross-origin iframe, or from a programmatic toggle versus a real
  tap: NOT FOUND.
- MDN: `navigator.vibrate` needs sticky user activation; "Some devices may not vibrate if they are in Silent
  mode or Do Not Disturb". [V] https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate

## 2. Chrome's engine on iOS in the EU

- App Review Guideline 2.5.6: apps that browse the web must use WebKit; an entitlement for an alternative
  engine exists "for the EU and Japan". [V] https://developer.apple.com/app-store/review/guidelines/ (current)
- Apple's entitlement page: alternative engines "are available to EU users on devices running a minimum of
  iOS 17.4", for apps "distributed solely on iOS and/or iPadOS in the European Union". It does not say how
  an EU user is determined. [V] https://developer.apple.com/support/alternative-browser-engines/ (undated, (c) 2026)
- Open Web Advocacy, 2026-05-15: "not a single browser vendor has successfully ported their own engine to
  iOS in the EU". [V] https://open-web-advocacy.org/blog/the-digital-markets-act-is-delivering-real-wins-but-not-yet-for-browser-engines/
- Browserpedia (verified 2026-09-16): the Chrome app on iOS "renders with WebKit"; no non-WebKit iOS browser
  tracked. [V] https://browserpedia.com/ios-browser-engines (no primary source cited)
- Late-November 2026 reporting: Google sided with Mozilla urging the EU to act on Apple's iOS browser rules,
  with "no third-party engine yet launched". [S] https://www.newsminimalist.com/articles/google-backs-mozilla-in-eu-fight-over-apples-ios-browser-restrictions-debd184f (fetch blocked, HTTP 429)
- Two blogs claim a Blink Chrome for EU users (TT Lab: opt-in separate SKU / pilot; WebPro News: "began
  shipping"). No Google or Apple source backs them. [C] https://ttlab.hopto.org/blog/culture/2026-05-14-browser-engines-2026-chromium-gecko-webkit-servo-ladybird-comparison-deep-dive?lang=en ;
  https://www.webpronews.com/google-chrome-just-became-the-fastest-mobile-browser-and-apple-should-be-worried/ (both [S])
- Google's own statement on a Blink Chrome for iOS in 2026: NOT FOUND.
- Weight of evidence: the Chrome app the user installs from the App Store in the EU renders with WebKit in
  late 2026. [I] (from the OWA, Browserpedia and Google/Mozilla items above)
- Cyprus is an EU member state "since 1 May 2004", so it falls under the DMA EU rules.
  [V] https://european-union.europa.eu/principles-countries-history/eu-countries/cyprus_en
- Consequence: Chrome on the iPhone behaves like Safari for vibration, audio, visibility and fullscreen. [I]

## 3. Page Visibility in an iframe on iOS

- MDN: an iframe's visibility state is the same as its parent document's. [S] https://developer.mozilla.org/docs/DOM/Using_the_Page_Visibility_API
- WebKit bug 307112 "[iOS] Visibility is not propagated to iframe processes", filed 2026-02-05, RESOLVED
  FIXED 2026-02-09 (landed on WebKit main). Which Safari release ships it: NOT FOUND.
  [V] https://bugs.webkit.org/show_bug.cgi?id=307112
- WebKit bug 307492 "[Site Isolation] Visibility is not always propagated to all iframe processes on iOS",
  RESOLVED FIXED 2026-02-12. [V] https://bugs.webkit.org/show_bug.cgi?id=307492
- Whether site isolation (cross-origin iframes in their own process) is on by default in iOS 26/27 Safari:
  NOT FOUND. Safari 27 notes show cross-origin iframe Web Inspector fixes but no site isolation item.
  [V] https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes.md
- WebKit engineer: when you lock the screen or go home, Safari's processes "get suspended shortly after", so
  the event may only arrive on return. [S] https://bugs.webkit.org/show_bug.cgi?id=207256 (pre-2025)
- Bug 206213: no event fires when the OS app switcher opens; `blur` fires for Safari's own tab switcher.
  [S] https://bugs.webkit.org/show_bug.cgi?id=206213 (2020, pre-2025)
- `visibilitychange` fires on tab change but not on tab close or Safari being killed.
  [S] https://bugs.webkit.org/show_bug.cgi?id=213770 (2020, pre-2025)
- `hasFocus()` returns false whenever the containing window lacks system focus (WebKit reply on bug 278553).
  [S] https://www2.webkit.org/show_bug.cgi?id=278553
- `pagehide`/`pageshow` inside a cross-origin iframe on app switch or lock: NOT FOUND.

## 4. Audio unlock rules on iOS

- Gesture: WebKit's Jer Noble: "touchend" is the correct event to lift the Web Audio gesture restriction;
  touchstart may begin a scroll. [V] https://bugs.webkit.org/show_bug.cgi?id=149367 (2015, pre-2025)
- Whether `pointerup` or `click` count as the unlocking gesture on iOS 26/27: NOT FOUND.
- Cross-origin iframe: Chrome needs `allow="autoplay"` on the iframe plus a gesture; Chromium matched
  WebKit's rules and notes iOS Safari never lets Web Audio autoplay. [S] https://developer.chrome.com/blog/autoplay ;
  https://groups.google.com/a/chromium.org/g/blink-dev/c/51WbTwn0M_Y (2016, pre-2025)
- Whether Safari reads `allow="autoplay"` at all, or whether a tap inside a cross-origin iframe unlocks audio
  for that iframe: NOT FOUND in WebKit sources.
- itch.io's iframe `allow` list (as reported by a user) includes `autoplay; fullscreen *; ...`.
  [S] https://itch.io/t/713362/browsers-adopting-a-stricter-feature-policy-fullscreen-issue (2020, pre-2025;
  thread shows only `allowfullscreen="true" allow="fullscreen;"` before the change)
- MDN: "In iOS Safari, when a user leaves the page (e.g., switches tabs, minimizes the browser, or turns off
  the screen) the audio context's state changes to "interrupted" and needs to be resumed."; `resume()` on a
  context during an interruption returns it to `interrupted`. [V] https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/state
- WebKit bug 276016 (open, last touched 2025-07-24): Web Audio stops after Safari loses focus (iOS 17.4.1 to
  17.6.1); workaround reported: `suspend()` then `resume()` on `visibilitychange`. [V] https://bugs.webkit.org/show_bug.cgi?id=276016
- Whether `resume()` after an interruption needs a fresh user gesture on iOS 26/27: NOT FOUND.
- Silent switch: WebKit's Jean-Yves Avenard (2024-09-25): "By default the type is `ambient` and so audio
  will be muted if the phone is muted." and "Since iOS 17, you can set the audio session type to
  "playback"." [V] https://bugs.webkit.org/show_bug.cgi?id=237322 (pre-2025)
- `navigator.audioSession` is in Safari from 16.4; caniuse lists iOS 16.4 to 27.x supported.
  [V] https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/Navigator.json ; [S] https://caniuse.com/mdn-api_audiosession_type
- `type` values: "auto", "playback", "transient", "transient-solo", "ambient", "play-and-record".
  [S] https://www.w3.org/TR/audio-session/ ; https://developer.mozilla.org/docs/Web/API/AudioSession/type
- Bug: on iOS 17 no sound from HTMLAudioElement with type "transient"/"transient-solo".
  [S] https://bugs.webkit.org/show_bug.cgi?id=264473 (pre-2025)
- Whether `navigator.audioSession` works from inside a cross-origin iframe: NOT FOUND.

## 5. Fullscreen API on iPhone

- caniuse `requestFullscreen`: Safari on iOS "Partial support" for 12 to 27.2, with no note saying what is
  partial. [V] https://caniuse.com/mdn-api_element_requestfullscreen (fetched 2026-11-30)
- WebKit bug 310661 "iPhone is missing support for the Full Screen API" (filed 2026-03-24, Safari 26 /
  iOS 26): "Only video elements can be taken full screen on iPhones." and it is "already supported on iPad".
  Closed as a duplicate of bug 206854 "Add Fullscreen API to iOS", which is still NEW.
  [V] https://bugs.webkit.org/show_bug.cgi?id=310661
- Safari 27.0 notes: fullscreen items are video fixes and one iPad item; nothing about element fullscreen
  on iPhone. [V] https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes.md
- itch.io forum: on iPhone the fullscreen API is unsupported, so itch.io just fills the browser window.
  [S] https://itch.io/post/11593871/view-in-topic (not fetched; no staff confirmation)
- MDN: inside an iframe, fullscreen needs `allowfullscreen` / `allow="fullscreen"`.
  [V] https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen

## What this means for the game

- Haptics: design them as optional polish; on iPhone expect none. Do not build on the switch trick (it may be
  dead since iOS 26.5 and is untested in an iframe). Android Chrome may get `navigator.vibrate`. [I]
- Engine: treat Chrome on the iPhone as Safari; one iOS test path covers both. [I]
- Visibility: pause on `visibilitychange` and also on `pagehide` and `blur`; resume only on a tap ("tap to
  continue"), never automatically, since events may arrive late or not at all. [I]
- Audio: create or resume the AudioContext inside a `touchend`/tap handler on the first-run "Play" button;
  on return, check for `interrupted` or `suspended` and resume on the next tap. [I]
- Silent switch: by default the game is silent when the ringer is off, which suits a feed game; setting
  `audioSession.type = "playback"` would override the switch, so leave it at default unless the user
  decides otherwise. Show an in-game mute toggle either way. [I]
- Fullscreen: on iPhone the game must fit the visible iframe or window, with safe-area margins; no layout may
  depend on real fullscreen. [I]

## To measure on the phone in SB-T04

- iOS and Safari version on the iPhone 13 (26.x or 27.x) and Chrome's version.
- Does `navigator.vibrate` exist (expect no) in Safari and Chrome; does a tapped `switch` give a haptic, in
  the top page and in the itch.io iframe.
- Which first gesture unlocks audio in the iframe: `pointerup`, `touchend`, `click`.
- Does sound play with the ringer switch off (default session type), in Safari and Chrome.
- After app switch, lock and unlock, and tab switch: which of `visibilitychange`, `pagehide`, `blur` fire
  inside the iframe, the AudioContext state on return, and whether one tap brings sound back.
- What itch.io's fullscreen button does on the iPhone (fills the window, or nothing), and safe-area layout.
- Whether a Blink Chrome build appears in the Cyprus App Store (expect not).

Spot-checked by the coordinating chat, 2026-11-30, from raw text: MDN browser-compat-data `api/Navigator.json`
(`vibrate` Safari `version_added: false`, `audioSession` Safari 16.4, iOS mirrors desktop) and WebKit bug 310661
("Only video elements can be taken full screen on iPhones", closed as DUPLICATE). Both as stated.

## Measured in SB-T04 (2026-11-30, the user's iPhone 13)

Measured, so labelled [V] from the spike's own logs (`spikes/results/`, rounds in `docs/sessions/SB-T04-r1.md` to
`-r7.md`):
- Versions: iOS 27.2.1 (Settings); Safari 27.2; Chrome 158.0.8127.35. Safari's user agent freezes the OS at
  `iPhone OS 18_7`, so the iOS version cannot be read from it. [V]
- `navigator.vibrate`: not a function in Safari or Chrome. Phaser assigns `navigator.vibrate` itself at boot, so test
  with `typeof`, not `in`. A haptic was felt once with the `switch` toggled, not separated from the Vibrate tap. [V]/user
- Audio unlock: a first `pointerup`, `touchend` or `click` each unlocks Web Audio (top page, Chrome); a touch unlocks
  it inside a cross-origin frame and inside itch.io's frame. [V]/user
- Ringer switch off: the AudioContext is `running` but nothing is heard (default audio session, Chrome). [V]
- Before any tap the context reports `interrupted` on the first load after opening the browser, `suspended` on a
  reload. [V]
- Home Screen, lock and tab switch: `visibilitychange` (hidden, then visible) reaches a cross-origin frame in Safari and
  Chrome; `blur` fires first when the frame had focus; `pagehide` never fired. The context goes `interrupted` or
  `suspended`; one tap resumes it (`userActivation.isActive=true`). [V]
- Scroll-out of a cross-origin frame is seen by an IntersectionObserver inside it (ratio to 0). [V]
- itch.io on the iPhone: the game fills the browser window from the start; itch.io's fullscreen button does nothing. [V]/user
- A Blink Chrome in the Cyprus App Store: not checked (Chrome's user agent and behaviour matched WebKit's in every row).

## Known gaps

- Google's or Apple's own 2026 statement on Chrome Blink on iOS in the EU (NOT FOUND); two blogs conflict.
- Primary confirmation of the iOS 26.5 switch-haptic breakage (one forum post, not fetched).
- Switch haptic and `navigator.audioSession` inside a cross-origin iframe.
- Whether Safari honours `allow="autoplay"`; which gesture events count on iOS 26/27.
- Whether `resume()` after an interruption needs a new gesture on iOS 26/27.
- Which Safari release ships WebKit fixes 307112 and 307492; whether site isolation is on in iOS Safari.
- `pagehide`/`pageshow` behaviour inside cross-origin iframes on app switch or lock.
- itch.io's current iframe `allow` list (only a 2020 user report seen) and the swipe-feed portal's iframe
  attributes (not researched; portal not named here).
