const { expect } = require('@playwright/test');

function checkArticle(article) {
  expect(article).toMatchObject({
    slug: expect.any(String),
    title: expect.any(String),
    description: expect.any(String),
    tagList: expect.any(Array),
    favorited: false,
    author: { username: expect.any(String), following: false },
  });
  for (const value of [article.slug, article.title, article.author.username, ...article.tagList]) {
    expect(value).toMatch(/\S/);
  }
  expect(Number.isInteger(article.favoritesCount)).toBe(true);
  expect(article.favoritesCount).toBeGreaterThanOrEqual(0);
  expect(Date.parse(article.updatedAt)).toBeGreaterThanOrEqual(Date.parse(article.createdAt));
}

module.exports = { checkArticle };
