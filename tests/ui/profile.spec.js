const { test, expect } = require('../../fixtures/conduit');

test('author profile shows the selected writer and their articles', async ({ feed, profile }) => {
  await feed.open();
  const author = await feed.openFirstAuthor();
  await expect(profile.heading).toHaveText(author);
  await expect(profile.posts.previews.first()).toBeVisible();
  await expect(profile.posts.authors.first()).toHaveText(author);
});

test('a profile separates favorited articles from the author’s own posts', async ({ feed, profile }) => {
  await feed.open();
  const author = await feed.openFirstAuthor();
  await expect(profile.heading).toHaveText(author);
  await expect(profile.posts.titles.first()).toBeVisible();
  const original = await profile.posts.titles.allTextContents();

  const response = await profile.showFavorites(author);
  expect(response.status()).toBe(200);
  const { articles } = await response.json();
  if (articles.length) {
    await expect(profile.posts.titles).toHaveText(articles.map(item => item.title));
  } else {
    await expect(profile.posts.empty).toBeVisible();
    await expect(profile.posts.previews).toHaveCount(0);
  }
  await profile.showMyPosts();
  await expect(profile.posts.titles).toHaveText(original);
});
