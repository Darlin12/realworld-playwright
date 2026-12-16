# realworld-playwright

Playwright API contract and data consistency tests for RealWorld Conduit.

## Coverage

These read-only tests exercise the [public Conduit API](https://docs.realworld.show/specifications/frontend/api/). They compare article summaries with article details and author profiles, validate field types and timestamps, and check tag filtering, page size and slug uniqueness.

The suite expects a populated demo with at least one tagged article. To use a different instance, set BASE_URL to its API root including the trailing slash. No account or browser is required. The browser installation step below is optional.

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npx playwright install --with-deps chromium
npm test
npm run report
```

GitHub Actions runs the suite on pushes, pull requests and manual dispatch. Download the playwright-report artifact from the run and open index.html to inspect individual assertions. Reports expire after seven days.

