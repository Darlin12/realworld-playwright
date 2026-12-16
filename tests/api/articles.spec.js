const { test, expect } = require('../../fixtures/conduit');
const { checkArticle } = require('../../src/api/contracts');

test('@smoke summaries match article detail and author identity', async ({ api, first }) => {
  checkArticle(first);
  const { article } = await api.read(api.path(first.slug));
  checkArticle(article);
  expect(article).toMatchObject({
    slug: first.slug, title: first.title, body: expect.any(String),
    author: { username: first.author.username },
  });
  const { profile } = await api.read('profiles/' + encodeURIComponent(first.author.username));
  expect(profile.username).toBe(article.author.username);
});

test('unknown article returns not found', async ({ request }) => {
  const response = await request.get('articles/nonexistent-regression-article-193724');
  expect(response.status()).toBe(404);
});

test('comment IDs are unique and each comment identifies a writer', async ({ api, first }) => {
  const { comments } = await api.read(api.path(first.slug) + '/comments');
  expect(new Set(comments.map(c => c.id)).size).toBe(comments.length);
  for (const comment of comments) {
    expect(comment.body).toMatch(/\S/);
    expect(comment.author.username).toMatch(/\S/);
  }
});
