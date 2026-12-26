# Ludic Technologies

[Company homepage](https://ludicpulse.com/) · [App support](https://ludicpulse.com/support/) · [Shared ETA engineering case study](docs/SHARED_ETA_CASE_STUDY.md)

The root introduces Ludic Technologies and the questions it helps business owners ask about AI. The only primary action opens an email inquiry.

Ludic Pulse is a separate personal Tesla project. The product page remains at `/pulse/` for direct links, with no listing on the company homepage or sitemap. Its noindex instruction requests search exclusion and does not restrict access. The older teaser address and previous Car, Charging and Drives bookmarks still lead to the app.

## Repository scope

This repository contains the static website and browser clients. The iPhone app and cloud API are maintained separately and are not included here. The separate beta page accepts requests for app access.

## A quick review

1. **Review the homepage** at [ludicpulse.com](https://ludicpulse.com/).
2. **Review the integration:** read [the Shared ETA case study](docs/SHARED_ETA_CASE_STUDY.md), then follow [the browser client](eta/app.js) and [polling worker](eta/state-worker.js).
3. **Inspect failure behavior:** start with [map-model tests](eta/map-model.test.js) and [worker tests](eta/state-worker.test.js). A live ETA demonstration requires a valid private sharing link; the public code and tests can be reviewed without one.

## Engineering highlights

- **No-install trip sharing:** the [`eta/`](eta/) client displays arrival context and a map for a valid, time-limited sharing link.
- **Token lifecycle:** the page removes the bearer token from the URL before creating the polling worker or loading MapKit. The worker owns the bearer for subsequent state requests.
- **Explicit map provenance:** Tesla route geometry is preferred when valid; Apple-generated routes are labeled as estimates, and unusable routes have fallback behavior.
- **Website privacy** · The GitHub Pages build uses no analytics scripts. Shared ETA and the Tesla callback explicitly set a no-referrer policy.
- **Behavioral tests:** the test suite covers token handling, worker failures, map fallbacks, stale responses, page content, and selected accessibility properties.

The [case study](docs/SHARED_ETA_CASE_STUDY.md) connects these choices to constraints and tests rather than relying on broad “production-grade” claims.

## Architecture

```mermaid
flowchart LR
    Visitor[Visitor] --> Site[GitHub Pages]
    Recipient[Trip-link recipient] --> ETA[ETA browser client]
    ETA --> Worker[State polling worker]
    Worker --> API[Separate cloud API]
    ETA --> Maps[Apple MapKit JS]
    Tesla[Tesla authorization redirect] --> Callback[Callback page]
```

**Stack:** HTML, CSS, JavaScript, Web Workers, Apple MapKit JS, Node's built-in test runner. No frontend build step.

## Source map

| Path | Purpose |
| --- | --- |
| [`index.html`](index.html), [`company.css`](company.css), [`company.js`](company.js) | Consulting homepage and contact |
| [`pulse/`](pulse/), [`hub/`](hub/) | Product pages |
| [`beta/`](beta/) | Beta signup and confirmation |
| [`eta/app.js`](eta/app.js) | Recipient UI, token handoff, and map lifecycle |
| [`eta/state-worker.js`](eta/state-worker.js) | Token ownership and state polling |
| [`eta/map-model.js`](eta/map-model.js) | Route validation and selection |
| [`auth/tesla/`](auth/tesla/) | Account-linking callback |
| [`support/`](support/), [`privacy/`](privacy/), [`terms/`](terms/) | Support and policy pages |
| [`vercel.json`](vercel.json) | Legacy host routing and response headers |
| [`tests/`](tests/) and [`eta/*.test.js`](eta/) | Site and Shared ETA tests |

## Run locally

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://localhost:8000`. Marketing pages can be inspected locally; a live trip requires a valid sharing token and the separately configured API/MapKit services.

Run the test suite with a current Node LTS:

```bash
node --test tests/*.test.mjs eta/*.test.js
```

## Deployment and boundaries

GitHub Pages uses the main branch and the root CNAME. Keep .nojekyll so the Tesla public key under .well-known is published. The site includes a physical teaser redirect and no analytics dependency. The two local movies and their stills share a camera and an 18-second cycle. Regenerate the compact Newsreader subsets if the headline text changes.

GitHub Pages does not interpret vercel.json. Automatic Vercel builds are disabled in this revision. Do not enable them for a business site on a Hobby plan. Review the hosting policy and security headers before changing providers. Test the custom domain, certificate, public key and sensitive routes after any DNS change.

## Project context

Part of Cody Ostler's Ludic Pulse work, developed with AI coding assistance. This public repository provides inspectable browser integration and testing examples while keeping the separate app and service implementations private.
