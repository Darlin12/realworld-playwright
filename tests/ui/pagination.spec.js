const { test, expect } = require('../../fixtures/conduit');

// The live seed fits on one page. Supply only the article list, leaving
// the Angular router, pagination controls and rendering under test.
test('Users can navigate between pages without displaying stale articles', { tag: '@mocked' }, async ({ paginatedFeed, feed }, testInfo) => {
  const { articles, pages } = paginatedFeed;
  const firstPage = articles.slice(0, 10).map(a => a.title);
  await feed.open();
  await expect(feed.posts.titles).toHaveText(firstPage);
  await feed.posts.goToPage(2);
  await expect(feed.posts.titles).toHaveText(['Story 11', 'Story 12']);
  await feed.posts.goToPage(1);
  await expect(feed.posts.titles).toHaveText(firstPage);
  await testInfo.attach('pagination-requests.json', {
    body: JSON.stringify(pages, null, 2), contentType: 'application/json',
  });
  // The demo can dispatch consecutive identical requests during router updates.
  // Check every transition, and keep duplicate dispatches visible in the report.
  const transitions = pages.filter((p, i) =>
    !i || p.offset !== pages[i - 1].offset || p.limit !== pages[i - 1].limit);
  if (transitions.length !== pages.length) {
    testInfo.annotations.push({ type: 'observation', description: 'Repeated pagination requests (see attachment)' });
  }
  expect(transitions).toEqual([{ offset: 0, limit: 10 }, { offset: 10, limit: 10 }, { offset: 0, limit: 10 }]);
});
