# RealWorld | Conduit publishing and reader journeys

[![Playwright](https://github.com/Darlin12/realworld-playwright/actions/workflows/tests.yml/badge.svg)](https://github.com/Darlin12/realworld-playwright/actions/workflows/tests.yml)

The suite exercises the [Angular demo](https://demo.realworld.show/) and [Conduit API](https://docs.realworld.show/specifications/frontend/api/). Seven API scenarios and three browser journeys cover the following risks.

| Spec | What fails if the behavior regresses |
| --- | --- |
| api/articles | Summary, detail and author disagree, comment IDs repeat, or a missing slug resolves |
| api/feed | Pagination skips the wrong record or tag and author filters leak unrelated posts |
| api/publishing | A writer cannot publish, revise, read back or remove a temporary article |
| ui/reading | Feed links land on the wrong article, guest sign-in breaks or rendered comments diverge from the API |
| ui/profile | An author link opens the wrong profile or misattributes a post |

## Test design

The fixtures in fixtures/conduit.js provide FeedPage, ArticlePage and a request-scoped ConduitClient. Shared article assertions live in src/api/contracts.js. Browser tests read live titles and comment responses to avoid hard-coded seed values. The API checks expect at least two seeded posts.

The publishing spec registers a generated demo user and removes its temporary article in a finally block. Account cleanup is left to the demo. Tracing is disabled for this spec to keep credentials private. The demo isolates sessions. This test covers one author's lifecycle and makes no claim about cross-account permissions.

Set BASE_URL for the frontend and API_URL for the API root including the trailing /api/ when targeting another instance. Use a disposable environment for publishing.

## Run locally

Use Node.js 22 and npm. Run from the repository root.

```sh
npm ci
npx playwright install --with-deps chromium
npm test
npm run report
```

| Command | Scope |
| --- | --- |
| npm run test:smoke | Critical paths tagged @smoke |
| npm run test:api | HTTP checks without a browser |
| npm run test:ui | Desktop Chromium |
| npm run test:mobile | Pixel 7 emulation in Chromium |
| npx playwright test --last-failed | Reproduce failures from the last run |

## CI and diagnostics

CI runs the full API, Chromium and mobile suite. GitHub Actions runs on pushes, pull requests and manual dispatch. Open the workflow run and download playwright-report within seven days. Extract the archive and run `npx playwright show-report path/to/extracted-folder`. Failed tests retain traces and browser failures include screenshots. One worker limits traffic to the shared demo. No automatic retries mask failures.
