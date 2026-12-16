const { test, expect } = require('../../fixtures/conduit');

test('author profile shows the selected writer and their articles', async ({ feed, page }) => {
  await feed.open();
  const author = await feed.openFirstAuthor();
  await expect(page.getByRole('heading', { name: author, exact: true })).toBeVisible();
  await expect(feed.previews.first()).toBeVisible();
  await expect(feed.authors.first()).toHaveText(author);
});
