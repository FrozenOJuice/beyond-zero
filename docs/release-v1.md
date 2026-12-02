# Beyond Zero v1.0.0 deployment report

The thirteen-stop documentary is available at its [production address](https://beyond-zero-lyart.vercel.app/). Vercel built the static React/Vite application as production deployment `dpl_6CADQoaLfjxvAP1KGAxLSZtKH1hP` in Joel’s projects. The accepted application source was commit `2634074`; the release updated the package version to 1.0.0. Vercel received the build sources directly because the Git integration lacked access to the private repository. Future pushes alone will not publish changes with this project configuration.

## Public delivery

Anonymous requests verified all 52 production files over HTTPS, including all four JavaScript bundles, the styles, fonts, environment imagery and sharing card. The named assets and fonts matched the local release bytes. The Vercel build generated its own bundle hashes. After normalizing filename references, all four JavaScript files matched the accepted build exactly. All shared CSS rules matched. The production stylesheet omitted eight unused utility selectors present in the full checkout.

| Check                   | Live result                                                                                                                                                                                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routing                 | HTTP redirected to HTTPS with 308. The root served the documentary. An unknown page, missing asset, source path and documentation film path each returned 404.                                                                                                                                |
| Caching and compression | HTML requests revalidate, hashed assets use one year of immutable caching, and scene imagery uses one day with revalidation. The JavaScript responses used Brotli. A repeat request hit Vercel's cache and its ETag produced a 304. The root also served gzip to a gzip-capable client.       |
| Security                | The configured content security, permissions, referrer and MIME-sniffing policies were present on all 52 responses. Vercel also supplied HSTS.                                                                                                                                                |
| Social sharing          | Anonymous Twitterbot and Facebook crawler requests received the title, description, canonical production URL and absolute 1200 × 630 preview image. The image matched the released JPEG. This verifies the published card inputs. Individual platforms control rendering and cached previews. |

## Browser verification

The production address was the base URL for each browser run. All 20 acceptance cases passed across Chromium, Firefox and WebKit. The first pass recorded 19 successes and a Firefox timeout reading the orbital framebuffer while the portfolio video was encoding. An isolated Firefox rerun passed the complete live ascent and descent, including Earth orbit. The deployed files were unchanged between those runs.

The suite exercised all thirteen study controls and their sources, journal focus return, reduced motion, portrait and landscape layouts, missing storage and audio APIs, interrupted scene downloads and recovery from a lost WebGL context. Firefox and WebKit sampled actual rendered pixels at each of the thirteen stops.

All 46 desktop and emulated-touch Chromium regression cases passed on the public deployment in 4.8 minutes. Both routes ran to their endpoints and back. The audio checks measured output after opt-in, silence in space with the score disabled, the optional score, mute and saved preferences. Wheel, swipe, keyboard, map navigation and journal replay passed. The still experience preserved measurements, study controls and sources with WebGL, audio or persistence unavailable. The release checkout also passed all 45 unit tests, build, type, lint, formatting and artifact checks.

## Outstanding checks

Responsive layout, touch events and orientation changes have browser-emulation coverage. A physical iPhone and Android handset are still needed to assess browser chrome, safe areas, audio interruption and sustained rendering on battery. VoiceOver, TalkBack and NVDA still need a spoken-output walkthrough covering the journey map, a study, its source and focus return. The [accessibility review](accessibility-review.md) and [local performance profile](performance.md) identify the hardware, test methods and limits of those results.

## Portfolio

The four 1440 × 900 stills and the 33-second stereo film were captured from the public deployment. The film follows the waterline, trench arrival, Earth orbit, lunar phases study and the cosmic frontier. Its MP4 metadata includes the Webb imagery credits and source URLs. The GitHub release and media attachments inherit the repository’s private visibility. The live documentary is publicly accessible. [Screenshots, film and provenance](portfolio-media.md) · [Technical case study](case-study.md)
