const { test, expect } = require('../../fixtures/conduit');

test('author profile shows the selected writer and their articles', async ({ feed, page }) => {
  await feed.open();
  const author = await feed.openFirstAuthor();
  await expect(page.getByRole('heading', { name: author, exact: true })).toBeVisible();
  await expect(feed.previews.first()).toBeVisible();
  await expect(feed.authors.first()).toHaveText(author);
});

test('a profile separates favorited articles from the author’s own posts', async ({ feed, page }) => {
  await feed.open();
  const author = await feed.openFirstAuthor();
  await expect(page.getByRole('heading', { name: author, exact: true })).toBeVisible();
  await expect(feed.titles.first()).toBeVisible();
  const original = await feed.titles.allTextContents();

  const favorites = page.waitForResponse(response => {
    const url = new URL(response.url());
    return url.pathname.endsWith('/articles') && url.searchParams.get('favorited') === author;
  });
  await page.getByText('Favorited Posts', { exact: true }).click();
  const response = await favorites;
  expect(response.status()).toBe(200);
  const { articles } = await response.json();
  if (articles.length) {
    await expect(feed.titles).toHaveText(articles.map(item => item.title));
  } else {
    await expect(feed.empty).toBeVisible();
    await expect(feed.previews).toHaveCount(0);
  }
  await page.getByText('My Posts', { exact: true }).click();
  await expect(feed.titles).toHaveText(original);
});
