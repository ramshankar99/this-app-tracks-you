# Getting into the stores

Rules were checked against Apple and Google help pages on 24 December 2026. Check them again before you submit.

| File | What it is for |
|---|---|
| [`listing.md`](listing.md) | Name, descriptions, keywords and review notes, ready to paste |
| [`../PRIVACY.md`](../PRIVACY.md) | The privacy policy the stores link to |
| [`assets/`](assets) | Google Play icon and feature graphic |
| [`screenshots.js`](screenshots.js) | Makes every store image again with one command |

## Only you can do these

1. **Choose the app ID.** `com.thisapptracksyou.app` is set in `app.json`, for both iOS and Android. It can't change after the first release.
2. **Open developer accounts** with [Apple](https://developer.apple.com/programs/) and [Google Play](https://play.google.com/console/signup), and an [Expo](https://expo.dev/signup) account for the builds. Apple and Google charge for theirs.
3. **Find 12 Android testers.** A new personal Google Play account needs [12 people in a closed test for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465) before the app can go public. Start this early.
4. **Merge to `main`**, so the privacy policy link below works.
5. **Test a store build on a phone**, using the last section of the phone test checklist.
6. **Fill in the forms** with the answers below, then submit.

Privacy policy link for both stores: `https://github.com/ramshankar99/this-app-tracks-you/blob/main/PRIVACY.md`. It gives GitHub issues as the way to get in touch. If you'd rather use an email address, change `src/content/privacy.ts` and `PRIVACY.md` together.

## Build

```bash
npx eas-cli@latest build --profile preview --platform android
```

```bash
npx eas-cli@latest build --profile production --platform all
```

`preview` makes a test app you can install directly. `production` makes the store files. Both remove Android's internet permission through `app.config.js`. If a store build won't start, that is the first thing to rule out: remove `STORE_BUILD` from `eas.json` and build again.

## Privacy answers

| Form | Answer | Why |
|---|---|---|
| Apple, App Privacy | Data Not Collected | Nothing leaves the phone. |
| Google, Data safety: collected | No | Google counts data as collected only if it is [sent off the device](https://support.google.com/googleplay/android-developer/answer/10787469). |
| Google, Data safety: shared | No | The share picture is sent by the user, which Google doesn't count as sharing. |
| Google, ads | No ads | |
| Google, app access | All of it works without special access | There is no sign-in. |
| Encryption (Apple) | None | Already set in `app.json`. |

The optional save doesn't change these answers, because it stays on the phone.

## Age rating

Use 16+, because the lessons were written for people aged 16 and over.

- **Apple:** answer the questions below, then choose [Override to Higher Age Rating](https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/) and pick 16+.
  - *Dating and Relationships:* No. Apple means features that connect real people, or a romantic virtual companion. The five people here are invented and can't be contacted. Answering yes gives 18+ in the US.
  - *Health or Wellness Topics:* Yes, to be safe. Fitish asks about sleep and exercise. This alone gives 9+.
  - *Messaging, social media, user-generated content, web access, advertising, gambling:* No.
- **Google target audience:** Ages 16–17 and 18 and over. Leave the younger groups out, because they can bring in the Families policy.
- **Google content rating:** answer for what is in the app. It has no contact between users, no location sharing and no real purchases. Mention the pretend dating lesson if a question covers it.

## Copycat rules

[Apple rejects apps that copy another app's name or look](https://developer.apple.com/help/app-review/guideline-reference/4-1-prevent-copycat-rejection/), and Google bars impersonation.

- **Names:** Joinly, Cartly, Snaply and Askly turned out to be real apps, and Sparkd is close to a real one called Spark'd. All seven now end in "ish". A web search found no app with any of the new names, but that isn't a trademark check.
- **Looks:** each lesson has its own colours and plain layout, with no logos or copied screens.
- **Permission questions:** Snapish uses the lesson's own colours and says "Pretend question", so it doesn't pass as a system message.
- **The title:** Apple bars fake or trick features, and names fake location trackers. The first screen says "Not really", and the review notes explain what is real. This is still the likeliest thing a reviewer will ask about.

## Real-world claims in the profile

The examples are invented. The "How real?" lines rest on these sources, read in December 2026:

| Screen | Source |
|---|---|
| Ads | [The Markup on 650,000 ad groups and instant auctions](https://themarkup.org/privacy/2023/06/08/from-heavy-purchasers-of-pregnancy-tests-to-the-depression-prone-we-found-650000-ways-advertisers-label-you) |
| Prices | [FTC study of pricing tools](https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-surveillance-pricing-study-indicates-wide-range-personal-data-used-set-individualized-consumer). Its findings are early and its examples are hypothetical, so the app says "Possible" |
| Insurance | [FTC action against General Motors](https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-takes-action-against-general-motors-sharing-drivers-precise-location-driving-behavior-data). These were allegations, later settled, so the app says "US officials said". Only the driving example uses it. The home and life cover examples have no source, so they say "Possible" |
| Scams | [US Justice Department on Epsilon](https://www.justice.gov/archives/opa/pr/marketing-company-agrees-pay-150-million-facilitating-elder-fraud-schemes), which admitted selling data on more than 30 million people to fraud schemes |

## Store images

```bash
npm install --no-save playwright-core
```

```bash
npm run store:screenshots
```

It plays the app in Google Chrome and writes PNGs to `store/out/`. Run it on a Mac for the App Store set, so the emoji and font are Apple's. The images come from the web version, so compare them with the real app before you upload.
