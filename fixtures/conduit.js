const { test: base, expect } = require('@playwright/test');
const { ConduitClient } = require('../src/api/ConduitClient');
const { FeedPage } = require('../src/pages/FeedPage');
const { ArticlePage } = require('../src/pages/ArticlePage');
const { EditorPage } = require('../src/pages/EditorPage');
const { LoginPage } = require('../src/pages/LoginPage');
const { RegisterPage } = require('../src/pages/RegisterPage');
const { SettingsPage } = require('../src/pages/SettingsPage');
const { ProfilePage } = require('../src/pages/ProfilePage');
const { NavbarComponent } = require('../src/components/NavbarComponent');
const { trackPost } = require('./trackPost');
const { paginatedFeed } = require('./paginatedFeed');

const test = base.extend({
  paginatedFeed,
  trackPost,
  api: async ({ request }, use) => use(new ConduitClient(request)),
  first: async ({ api }, use) => {
    const { articles } = await api.articles({ limit: 1 });
    expect(articles).toHaveLength(1);
    await use(articles[0]);
  },
  login: async ({ page }, use) => use(new LoginPage(page)),
  register: async ({ page }, use) => use(new RegisterPage(page)),
  settings: async ({ page }, use) => use(new SettingsPage(page)),
  profile: async ({ page }, use) => use(new ProfilePage(page)),
  navbar: async ({ page }, use) => use(new NavbarComponent(page)),
  feed: async ({ page }, use) => use(new FeedPage(page)),
  editor: async ({ page }, use) => use(new EditorPage(page)),
  article: async ({ page }, use) => use(new ArticlePage(page)),
});

module.exports = { test, expect };
