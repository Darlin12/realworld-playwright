const { test, expect } = require('../../fixtures/conduit');

test('@smoke selecting a popular tag shows exactly the matching API results', async ({ page, feed }) => {
  await feed.open();
  const link = feed.tags.first();
  const tag = (await link.innerText()).trim();
  const filtered = page.waitForResponse(response => {
    const url = new URL(response.url());
    return url.pathname.endsWith('/articles') && url.searchParams.get('tag') === tag;
  });
  await link.click();
  const response = await filtered;
  expect(response.status()).toBe(200);
  const { articles } = await response.json();
  expect(articles.length).toBeGreaterThan(0);
  for (const item of articles) expect(item.tagList).toContain(tag);
  await expect(page).toHaveURL('/tag/' + encodeURIComponent(tag));
  await expect(feed.titles).toHaveText(articles.map(item => item.title));
});

test('a reader can recover from an empty tag by switching to the global feed', async ({ page, feed }) => {
  await page.goto('/tag/no-posts-qa-fixture');
  await expect(feed.empty).toBeVisible();
  await expect(feed.previews).toHaveCount(0);
  await feed.global.click();
  await expect(page).toHaveURL('/');
  await expect(feed.previews.first()).toBeVisible();
  await expect(feed.empty).toHaveCount(0);
});
