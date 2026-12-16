const { test, expect } = require('@playwright/test');

async function read(request, path, params) {
  const response = await request.get(path, { params });
  expect(response.status(), path).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  return response.json();
}

function checkArticle(article) {
  expect(article).toMatchObject({
    slug: expect.any(String),
    title: expect.any(String),
    description: expect.any(String),
    tagList: expect.any(Array),
    favorited: false,
    author: { username: expect.any(String), following: false },
  });
  expect(Number.isInteger(article.favoritesCount)).toBe(true);
  expect(article.favoritesCount).toBeGreaterThanOrEqual(0);
  expect(Date.parse(article.updatedAt)).toBeGreaterThanOrEqual(Date.parse(article.createdAt));
}

test('article summaries agree with the detail and author endpoints', async ({ request }) => {
  const { articles, articlesCount } = await read(request, 'articles', { limit: 3 });
  expect(articles.length).toBe(Math.min(3, articlesCount));
  expect(articles.length).toBeGreaterThan(0);
  articles.forEach(checkArticle);
  const first = articles[0];
  const { article } = await read(request, 'articles/' + encodeURIComponent(first.slug));
  checkArticle(article);
  expect(article).toMatchObject({
    slug: first.slug, title: first.title, body: expect.any(String),
    author: { username: first.author.username },
  });
  const { profile } = await read(request, 'profiles/' + encodeURIComponent(first.author.username));
  expect(profile.username).toBe(article.author.username);
});

test('tag filter returns matching articles without duplicate slugs', async ({ request }) => {
  const { tags } = await read(request, 'tags');
  const tag = tags.find(value => value.trim());
  expect(tag).toBeTruthy();
  const { articles } = await read(request, 'articles', { tag, limit: 5 });
  expect(articles.length).toBeGreaterThan(0);
  expect(articles.length).toBeLessThanOrEqual(5);
  expect(new Set(articles.map(a => a.slug)).size).toBe(articles.length);
  for (const article of articles) expect(article.tagList).toContain(tag);
});
