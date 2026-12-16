const { test, expect } = require('../../fixtures/conduit');

test('@smoke feed title matches article and guest can reach sign-in', async ({ page, feed, article }) => {
  await feed.open();
  const title = await feed.openFirstArticle();
  await expect(article.title).toHaveText(title);
  await article.signIn.click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByPlaceholder('Email')).toBeEditable();
});

test('comment text matches the article comments response', async ({ page, feed, article }) => {
  await feed.open();
  const comments = page.waitForResponse(r => r.url().endsWith('/comments'));
  await feed.openFirstArticle();
  const response = await comments;
  expect(response.status()).toBe(200);
  const { comments: data } = await response.json();
  await expect(article.comments).toHaveCount(data.length);
  for (const { body } of data) await expect(article.comments.filter({ hasText: body }).first()).toBeVisible();
});
