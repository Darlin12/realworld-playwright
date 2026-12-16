const { test, expect } = require('../../fixtures/conduit');

// The live seed fits on one page. Supply only the article list, leaving
// the Angular router, pagination controls and rendering under test.
test('@controlled readers can visit the last page and return without stale results', async ({ page, feed }, testInfo) => {
  const articles = Array.from({ length: 12 }, (_, i) => ({
    slug: 'story-' + (i + 1), title: 'Story ' + (i + 1), description: 'Preview',
    tagList: [], favorited: false, favoritesCount: 0,
    createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
    author: { username: 'writer', image: '/assets/default-avatar.svg', bio: '', following: false },
  }));
  const pages = [];
  await page.route(url => url.pathname.endsWith('/api/articles'), async route => {
    const params = new URL(route.request().url()).searchParams;
    const offset = Number(params.get('offset'));
    const limit = Number(params.get('limit'));
    pages.push({ offset, limit });
    await route.fulfill({ json: {
      articles: articles.slice(offset, offset + limit), articlesCount: articles.length,
    } });
  });

  const pagination = page.locator('.pagination');
  const firstPage = articles.slice(0, 10).map(a => a.title);
  await feed.open();
  await expect(feed.titles).toHaveText(firstPage);
  await pagination.getByRole('button', { name: '2', exact: true }).click();
  await expect(feed.titles).toHaveText(['Story 11', 'Story 12']);
  await pagination.getByRole('button', { name: '1', exact: true }).click();
  await expect(feed.titles).toHaveText(firstPage);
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
