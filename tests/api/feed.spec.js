const { test, expect } = require('../../fixtures/conduit');
const { checkArticle } = require('../../src/api/contracts');

test('offset skips exactly the first article', async ({ api }) => {
  const { articles, articlesCount } = await api.articles({ limit: 3 });
  expect(articles.length).toBe(Math.min(3, articlesCount));
  expect(articles.length).toBeGreaterThan(1);
  articles.forEach(checkArticle);
  const next = await api.articles({ limit: 1, offset: 1 });
  expect(next.articles.map(a => a.slug)).toEqual([articles[1].slug]);
});

test('tag filtering returns only matching articles with unique slugs', async ({ api }) => {
  const { tags } = await api.read('tags');
  const tag = tags.find(value => value.trim());
  expect(tag).toBeTruthy();
  const { articles } = await api.articles({ tag, limit: 5 });
  expect(articles.length).toBeGreaterThan(0);
  expect(articles.length).toBeLessThanOrEqual(5);
  expect(new Set(articles.map(a => a.slug)).size).toBe(articles.length);
  for (const article of articles) expect(article.tagList).toContain(tag);
});

test('author filter excludes posts by other writers', async ({ api, first }) => {
  const author = first.author.username;
  const { articles } = await api.articles({ author });
  expect(articles.map(a => a.slug)).toContain(first.slug);
  for (const article of articles) expect(article.author.username).toBe(author);
});

test('offset beyond the last result preserves the total count', async ({ api }) => {
  const { articlesCount } = await api.articles({ limit: 1 });
  expect(articlesCount).toBeGreaterThan(0);
  const end = await api.articles({ offset: articlesCount, limit: 1 });
  expect(end).toMatchObject({ articles: [], articlesCount });
});

test('an unused tag has no matches, even when the global feed has posts', async ({ api, first }) => {
  const tag = 'absent-' + first.slug;
  expect(first.tagList).not.toContain(tag);
  expect(await api.articles({ tag })).toMatchObject({ articlesCount: 0, articles: [] });
});
