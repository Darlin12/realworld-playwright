# Investigation · repeated article requests on page changes

**Observed in the Angular demo with a controlled article list, desktop Chromium.** The live seed fit on one page. To reach the second page, the [pagination spec](../tests/ui/pagination.spec.js) supplies twelve articles through Playwright routing. The application still generates the requests, drives navigation and renders each page.

## Reproduce

1. Run `npm run test:controlled` and then `npm run report`.
2. Open the desktop test and inspect the attachment `pagination-requests.json`.
3. Compare the offsets with the rendered titles for each navigation.

| Action | Expected titles | Observed request offsets, limit 10 |
| --- | --- | --- |
| Open the global feed | Story 1 through Story 10 | 0 |
| Select page 2 | Story 11 and Story 12 | 10, 10 |
| Return to page 1 | Story 1 through Story 10 | 0, 0 |

The browser dispatched five requests for three page states in the exploratory run. The correct titles rendered in order. Repeated dispatches could add traffic. Interception means this run cannot establish whether both requests would reach a live server or whether the client would cancel one.

The regression test checks every title and every change in offset and limit. Consecutive identical requests generate a report annotation and remain visible in the attachment. A missing, extra or out-of-order page transition still fails the test.

To investigate further, seed a disposable backend with more than ten posts, repeat the navigation without interception and compare browser completion events with server access logs.
