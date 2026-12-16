const { test, expect } = require('../../fixtures/conduit');

test('@smoke feed title matches article and guest can reach sign-in', async ({ page, feed, article, login }) => {
  await feed.open();
  const title = await feed.openFirstArticle();
  await expect(article.title).toHaveText(title);
  await article.openLogin();
  await expect(page).toHaveURL(/\/login$/);
  await expect(login.email).toBeEditable();
});

test('comment text matches the article comments response', async ({ feed, article }) => {
  await feed.open();
  const comments = article.waitForComments();
  await feed.openFirstArticle();
  const response = await comments;
  expect(response.status()).toBe(200);
  const { comments: data } = await response.json();
  await expect(article.comments).toHaveCount(data.length);
  // Compare the entire collection, including repeated text, without assuming display order.
  const normalize = text => text.trim().replace(/\s+/g, ' ');
  const rendered = await article.comments.allTextContents();
  expect(rendered.map(normalize).sort()).toEqual(data.map(c => normalize(c.body)).sort());
});
