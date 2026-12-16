// Supply just the list endpoint. Angular still renders and navigates the feed.
async function paginatedFeed({ page }, use) {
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

  await use({ articles, pages });
}

module.exports = { paginatedFeed };
