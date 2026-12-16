const { test: base, expect } = require('@playwright/test');
const { ConduitClient } = require('../src/api/ConduitClient');
const { FeedPage } = require('../src/pages/FeedPage');
const { ArticlePage } = require('../src/pages/ArticlePage');
const { EditorPage } = require('../src/pages/EditorPage');

const test = base.extend({
  api: async ({ request }, use) => use(new ConduitClient(request)),
  first: async ({ api }, use) => {
    const { articles } = await api.articles({ limit: 1 });
    expect(articles).toHaveLength(1);
    await use(articles[0]);
  },
  feed: async ({ page }, use) => use(new FeedPage(page)),
  editor: async ({ page }, use) => use(new EditorPage(page)),
  article: async ({ page }, use) => use(new ArticlePage(page)),
});

module.exports = { test, expect };
