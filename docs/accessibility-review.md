# Accessibility and browser acceptance

This report records the published v1.0.0 documentary. For the current passage, see the [local browser, touch and accessibility audit](final-audit.md).

Beyond Zero targets WCAG 2.2 AA for its navigation, educational text, instruments and controls. The browser renders those elements as HTML. Travel coordinates, controls, numerical findings, source links and the journal also work with the still-image presentation.

## Repeat the checks

Build once, then run the Chromium desktop, Firefox tablet-layout and WebKit phone-layout projects against the local production files. The suite runs its own preview on port 4187. Set `BZ_ACCEPTANCE_ORIGIN` to a running production preview or the public deployment to exercise that build directly.

```sh
npx playwright install chromium firefox webkit
npm run build
npm run test:acceptance
```

On this macOS 27 host, Playwright Firefox needed isolated application data. A newly created temporary directory avoided touching the personal Firefox profile. Other platforms can use the ordinary command above. [Playwright’s macOS Firefox issue](https://github.com/microsoft/playwright/issues/42768)

```sh
firefox_test_data=$(mktemp -d)
CFFIXED_USER_HOME="$firefox_test_data" npm run test:acceptance
```

## Interface review

- The first review found that the visible sound, scene-visit and map labels differed from their accessible names. The revised controls include their visible words. Each map row exposes its measurement and reference as an accessible description.
- A keyboard visitor opening the journal lands on its heading. The native modal makes the page behind it inert. Escape returns to the opener. The source detour preserves the scientific sample. Closing a study returns focus to the corresponding scene invitation. Continuous altitude updates stay out of live announcements.
- A manual keyboard pass followed the first header controls, a cloud sounding, the source dialog and unobstructed mode. The Chromium accessibility tree reported the sounding as a named region with a heading, a named range input and temperature, pressure and density as text. The selected value changed with the arrow key. The focus outline stayed visible over the dawn sky.
- The short landscape study scrolls inside its panel. The source, range input and close controls remain reachable. At 320 × 568 the original trench invitation crossed the word “Deep”. The terminal layout now allocates separate space to the title and study invitation.
- Native range controls and choice buttons accompany the interactive scientific diagrams. Study units, labels and calculated values are readable in HTML. WebGL, local persistence and headphones are optional. A visitor can pause environmental motion through low power or the system’s reduced-motion setting.

axe-core 4.14.1 selects 70 rules tagged for WCAG A/AA through 2.2, including the target-size rule. Native keyboard navigation, focus return, resizing and touch affordances are also exercised with Playwright. Some colors lie over moving artwork and require visual inspection. WCAG uses 4.5:1 for ordinary text, 3:1 for large text, and 24 CSS pixels or sufficient spacing for applicable pointer targets. [W3C contrast criteria](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [W3C target size and spacing](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

## Contrast against scene imagery

We compared pairs of still frames with and without the text at 1440 × 900, 390 × 844 and 320 × 568. The comparison kept the scene, scrims, geometry and controls in place, then measured the background beneath glyph interiors against the CSS foreground. The sample covered sea level, the reef, cloud sea, upper atmosphere and both finales. It excluded antialiased glyph edges, and positions where no interior samples met the filter.

The first pass found a 1.68:1 large heading over the Webb field, a 2.33:1 paragraph in narrow portrait and a 1.32:1 region label. After a feathered backing was placed behind the narrative, all 105 sampled label-and-layout combinations cleared the applicable threshold. The lowest measurements were 5.09:1 for the journal label, 8.17:1 for region labels, 10.49:1 for large headings and 11.17:1 for paragraphs. These are samples of specific compositions. Lighting continues to change during live travel.

## Remaining device checks

The three browser engines run on one Mac. Responsive and touch emulation cover CSS layout, events and browser fallbacks. A physical iPhone and Android handset are still needed for mobile browser chrome, safe areas, touch exploration, sustained thermal load and audio interruptions. A VoiceOver and TalkBack walkthrough with actual spoken output and an NVDA desktop pass remain outstanding. Browser accessibility-tree inspection and automated rules provide partial coverage of screen reader behavior. Check a keyboard-only trip, a study, its source note, and both return paths with these devices before claiming comprehensive accessibility conformance.

## Coverage of the release tests

The December 2, 2026 run served the built application with its configured production headers on loopback. All 20 cases passed in 211.8 seconds with no skips, failures or reruns. Chromium passed six cases, Firefox seven and WebKit seven. Each engine recovered from a real WebGL context loss and a failed optional graphics download. Both complete live journeys produced nonuniform framebuffer samples at every destination in the Firefox and WebKit checks. Chromium’s complete live journeys run separately in the main browser suite.

The suite completed 63 axe scans with zero reported violations. Chromium and WebKit each scanned 13 scenes, 13 studies and one source note. All three engines also scanned the journal, narrow journey map and settings.

| Engine supplied by Playwright | Initial layout                       | Checks                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chromium 159.0.8154.6         | 1440 × 900 desktop                   | Scene and study accessibility scans, keyboard exercise, native dialog return, failed-image retry and graphics-context recovery. The main functional suite also reads the GPU output at every stop. |
| Firefox 159.0                 | 820 × 1180, touch layout             | All studies, indexed scientific source notes, modal accessibility scans, rotation, image failure, bidirectional live travel and graphics-context recovery.                                         |
| WebKit 27.2                   | 390 × 844, touch and mobile viewport | Scene and study accessibility scans, all sources, maps and settings, short landscape, image failure, bidirectional live travel and graphics-context recovery.                                      |

The resize cases exercise the small 320 × 568 portrait, 844 × 390 landscape and 820 × 1180 tablet layouts in each engine. Each science study changes a native input, select or choice, opens its cited note and returns to the originating scene point. The failure cases deny local storage, session storage and IndexedDB, remove Web Audio and abort the first download of the reef image. A second exercise blocks every subsequent JavaScript request after the first controls appear and checks the trench and lunar studies, their source notes and the journal. The live color checks sample the actual canvas drawing buffer at each stationary subject. Graphics loss is induced with the standard WebGL loss extension. After a real context loss the visitor can retry in place. A separate test interrupts the renderer’s JavaScript download, checks the still-accessible journal, reconnects and uses the settings command to reload at sea level. It then checks the new WebGL context.

An earlier WebKit run kept a failed reef image on the element when its original URL was assigned again. Detaching the source for a frame caused a fresh request and restored its original URL and image dimensions without adding a cache-busting parameter.

The scene and study axe scans run in Chromium and WebKit. During investigation, injecting axe into Firefox’s full journey repeatedly crashed its instrumented content page when opening a source note. The same source link and full thirteen-study route ran in Firefox without that instrumentation. The separate Firefox dialog test runs axe on the journal, map and settings.
