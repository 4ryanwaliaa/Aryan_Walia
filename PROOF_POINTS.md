# Keeping portfolio claims current

Review product descriptions, links, availability wording and service promises before each release and periodically thereafter. Every number the portfolio shows should have a public source and a date in the table below. If a figure can no longer be confirmed at its source, update it or remove it.

## Dated figures

Google Play India download thresholds, ratings, review counts and release dates were checked on 12 December 2026. Google Play rounds downloads and shows different ratings by country. Other figures were last checked on 15 November 2026, except the MyOSINT homepage captured on 12 December 2026. The app cards and project details share `PLAY_STATS` in `components/portfolioData.js`.

| Claim on the site | Value | Source |
| --- | --- | --- |
| MyRecon downloads | 5,000+ | [Google Play listing](https://play.google.com/store/apps/details?id=com.Myrecon.osint&hl=en&gl=IN) |
| MyRecon rating | 4.5 from 105 reviews | Same listing |
| MyRecon last updated | Dec 10, 2026 | Same listing |
| Wake Me downloads | 500+ (Aryan's figure, Dec 22 2026: about 458 to 470 now, expected to pass 500 in 1 to 2 weeks; the listing may still show a lower step) | [Google Play listing](https://play.google.com/store/apps/details?id=makeme.aryan.makeme&hl=en&gl=IN) |
| Wake Me rating | 4.3 from 8 reviews | Same listing |
| Wake Me last updated | Dec 9, 2026 | Same listing |
| Android apps on Google Play | 2 | [Developer page](https://play.google.com/store/apps/developer?id=Aryan+Walia) |
| Security tools in the BugSnaps toolkit | 4 (MyPentest, MyOSINT, EndpointRadar, PhishLens) | [bugsnaps.in/products](https://bugsnaps.in/products) |
| MyPentest checks per assessment | 56 (32 passive, 24 safe-active) | [bugsnaps.in](https://bugsnaps.in) homepage |
| MyOSINT platform coverage | 560+ standard, 3,000+ extended | [myosintapp.com](https://www.myosintapp.com/) |
| EndpointRadar free workspace | Up to 100 scan records | [bugsnaps.in/endpointradar](https://bugsnaps.in/endpointradar) |
| PhishLens batch review | Up to 100 links | [bugsnaps.in/phishing-detector](https://bugsnaps.in/phishing-detector) |
| Current role | Analyst at Deloitte, from November 2026 | LinkedIn profile |

The MyPentest check count is published on the product's own homepage, which is why it now appears here. It is the deployed figure, not a local test count. If the homepage stops stating it, take it off the portfolio too.

The MyRecon review quote on the Google Play shelf is copied from a public review on the listing, shown without the reviewer's name. Replace it if the review is removed.

## What to re-check

- [MyPentest product](https://bugsnaps.in/mypentest): feature, pricing and report claims against the product and scanner source.
- [MyRecon source and documentation](https://github.com/4ryanwalia/Myrecon): supported search modes, platform coverage and limits; interfaces do not necessarily offer identical coverage.
- [MyRecon on Google Play](https://play.google.com/store/apps/details?id=com.Myrecon.osint&hl=en&gl=IN): rating, installs, update date and the feature list.
- [Wake Me on Google Play](https://play.google.com/store/apps/details?id=makeme.aryan.makeme&hl=en&gl=IN): rating, installs, update date and the feature list.
- [EndpointRadar](https://bugsnaps.in/endpointradar) and [PhishLens](https://bugsnaps.in/phishing-detector): beta or availability wording and the stated limits.
- [BugSnaps](https://bugsnaps.in): current services and the product line.

## Assets taken from the live products

- The toolkit uses [Simple Icons](https://simpleicons.org/) v13.21.0.
- App icons and store posters in `public/wakeme-icon.png` and `public/apps/` come from the Google Play listings.
- MyOSINT uses the official [web logo](https://www.myosintapp.com/assets/img/logo.svg) and MyRecon uses its Google Play icon.
- BugSnaps uses its [website icon](https://bugsnaps.in/icon.svg) and MyPentest uses the product glyph from the [products page](https://bugsnaps.in/products).
- The Pinterest icon is the [official touch icon](https://s.pinimg.com/webapp/logo_transparent_144x144-3da7a67b.png).
- Screenshots in `public/shots/` were captured from the live sites on 15 November 2026.
- `public/phishlens-logo.svg` was drawn for this portfolio. PhishLens has no official logo on bugsnaps.in yet; swap this file when one exists.
