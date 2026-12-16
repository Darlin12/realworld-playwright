# RealWorld · Conduit test automation

[![Playwright](https://github.com/Darlin12/realworld-playwright/actions/workflows/tests.yml/badge.svg)](https://github.com/Darlin12/realworld-playwright/actions/workflows/tests.yml)

Can a writer fix a rejected draft, publish it, revise it and remove it? Do readers see the right posts after they follow an author? This JavaScript suite tests the [Conduit Angular demo](https://demo.realworld.show/) and its [REST API](https://docs.realworld.show/specifications/frontend/api/) with Playwright.

**23 scenarios · 33 executions** per full run. The API project runs 13 scenarios. Chromium runs the same 10 browser scenarios on a desktop and an emulated Pixel 7.

## Start here

| Walkthrough | What the test proves |
| --- | --- |
| [Writer journey](tests/ui/writer.spec.js) | A new writer corrects a 422 response in the editor, publishes Markdown with a tag, revises it, reloads, deletes the article and logs out. A separate GET confirms the deleted URL returns 404. |
| [Personalized reading](tests/api/reader.spec.js) | Following and unfollowing change the personal feed. Saving and unsaving change both the count and membership in the favorites list. |
| [Comment isolation](tests/api/comments.spec.js) | Deleting one comment preserves the other comment's ID, Unicode text and author. |
| [Pagination investigation](docs/pagination.md) | A controlled data set exposes a second page and a repeatable network observation. The report includes the request sequence. |

## Run locally

Use Node.js 22 with npm. Start with a read-only smoke run.

```sh
npm ci
npx playwright install --with-deps chromium
npm run test:smoke
```

| Command | Scope |
| --- | --- |
| `npm test` | All projects, including writes on the isolated demo |
| `npm run test:readonly` | All scenarios except those tagged `@write` |
| `npm run test:write` | Disposable accounts, publishing and reader state |
| `npm run test:api` | API tests only, no browser required |
| `npm run test:ui` | Desktop Chromium |
| `npm run test:mobile` | Pixel 7 emulation in Chromium |
| `npm run test:controlled` | Pagination with an intercepted article list |
| `npm run report` | Open the latest HTML report |
| `npx playwright test --last-failed` | Reproduce failures from the previous run |

To watch the writer journey, run `npx playwright test writer.spec.js --project=chromium --headed`.

## Coverage and test design

| Area | Risks covered |
| --- | --- |
| [Article contracts](tests/api/articles.spec.js) and [feeds](tests/api/feed.spec.js) | Summary/detail mismatches, missing articles, invalid timestamps, duplicate comment IDs, pagination boundaries and tag/author filters |
| [Publishing API](tests/api/publishing.spec.js) | Rejected drafts leaving records behind, edits lost on readback, deleted articles remaining available |
| [Account forms](tests/ui/account.spec.js) | Submitting incomplete credentials and carrying a password between forms |
| [Discovery](tests/ui/discovery.spec.js) and [profiles](tests/ui/profile.spec.js) | Tag results diverging from the API, empty states trapping readers and favorites leaking into authored posts |
| [Reading](tests/ui/reading.spec.js) | Wrong article destination, broken sign-in links and missing or duplicated comments |

### Page Object Model

The [Playwright fixtures](fixtures/conduit.js) create only the objects each test requests. Each browser test receives a fresh page and browser context. The specs describe the journey and assert the outcome. The [page objects](src/pages) own selectors, user actions and the response waits tied to those actions.

| Fixture | Responsibility |
| --- | --- |
| [login](src/pages/LoginPage.js), [register](src/pages/RegisterPage.js) | Form input, switching between forms and signing up |
| [navbar](src/components/NavbarComponent.js), [settings](src/pages/SettingsPage.js) | Shared navigation, signed-in controls and logout |
| [feed](src/pages/FeedPage.js), [profile](src/pages/ProfilePage.js) | Tag selection, profile tabs and the shared [article list](src/components/ArticleListComponent.js) |
| [editor](src/pages/EditorPage.js), [article](src/pages/ArticlePage.js) | Drafts, publishing, Markdown, revisions, comments and deletion |

For example, the [discovery spec](tests/ui/discovery.spec.js) calls `feed.selectFirstTag()`. The page object reads the selected tag and the list component starts listening for the matching GET before clicking. The spec compares the API response with the page URL and every rendered title.

The [pagination fixture](fixtures/paginatedFeed.js) supplies a longer feed for one scenario. The [post tracking fixture](fixtures/trackPost.js) uses the browser session to verify deletion and clean up any tracked post left behind after a failure. Standalone API tests use a separate [API client](src/api/ConduitClient.js). [Data builders](src/data/builders.js) create new identities and articles per test.

The demo used for exploration had four articles, one page and session isolation. The live tests expect at least two seeded posts, an author and a populated tag. Assertions use the selected article or matching API response instead of a fixed username, title or count.

### Data and environments

The default targets are `https://demo.realworld.show` and `https://api.realworld.show/api/`. The demo isolates sessions. Each write scenario registers a fresh demo account. Tests reverse follows and favorites and remove temporary articles, including on assertion failures after creation. Account expiry is managed by the demo. This setup does not establish cross-account visibility.

Set `BASE_URL` for the browser and `API_URL` for standalone API tests. The frontend chooses its own backend. Setting either override excludes write scenarios by default. To exercise writes, point both at a disposable environment and set `ALLOW_WRITES=1`. The targets should serve the same routes and seed data as the demo.

### CI and diagnostics

[GitHub Actions](.github/workflows/tests.yml) runs on pushes, pull requests and manual dispatch. One worker limits traffic to the shared demo. Retries are disabled. The workflow uploads an HTML report and JUnit XML for seven days. After extracting the artifact, run `npx playwright show-report path/to/playwright-report`.

Failed read-only tests retain traces and browser screenshots. Authenticated specs disable traces to avoid recording session tokens. The writer test also disables screenshots and uses named steps to identify the failure stage.
