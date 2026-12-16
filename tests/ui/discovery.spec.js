const { test, expect } = require('../../fixtures/conduit');

test('@smoke selecting a popular tag shows exactly the matching API results', async ({ page, feed }) => {
  await feed.open();
  const { tag, response } = await feed.selectFirstTag();
  expect(response.status()).toBe(200);
  const { articles } = await response.json();
  expect(articles.length).toBeGreaterThan(0);
  for (const item of articles) expect(item.tagList).toContain(tag);
  await expect(page).toHaveURL('/tag/' + encodeURIComponent(tag));
  await expect(feed.posts.titles).toHaveText(articles.map(item => item.title));
});

test('a reader can recover from an empty tag by switching to the global feed', async ({ page, feed }) => {
  await feed.openTag('no-posts-qa-fixture');
  await expect(feed.posts.empty).toBeVisible();
  await expect(feed.posts.previews).toHaveCount(0);
  await feed.showGlobalFeed();
  await expect(page).toHaveURL('/');
  await expect(feed.posts.previews.first()).toBeVisible();
  await expect(feed.posts.empty).toHaveCount(0);
});
