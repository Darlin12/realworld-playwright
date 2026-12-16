const { test, expect } = require('../../fixtures/conduit');

test.use({ trace: 'off' });
test.describe('Personalized reading', { tag: '@write' }, () => {
  test('following an author adds their posts to the personal feed and unfollowing removes them', async ({ api }) => {
    const reader = await api.register();
    const { articles: [post] } = await reader.articles({ limit: 1 });
    const { username } = post.author;
    const personalFeed = () => reader.read('articles/feed');
    expect((await personalFeed()).articles).toEqual([]);

    try {
      const { profile } = await reader.follow(username, true);
      expect(profile).toMatchObject({ username, following: true });
      const { articles } = await personalFeed();
      expect(articles.map(a => a.slug)).toContain(post.slug);
      for (const item of articles) expect(item.author.username).toBe(username);
    } finally {
      const { profile } = await reader.follow(username, false);
      expect(profile).toMatchObject({ username, following: false });
    }
    expect((await personalFeed()).articles).toEqual([]);
  });

  test('a favorite updates the count and the saved list, then reverses both', async ({ api }) => {
    const reader = await api.register();
    const { user } = await reader.read('user');
    const { articles: [post] } = await reader.articles({ limit: 1 });
    const saved = () => reader.articles({ favorited: user.username });
    const original = { slug: post.slug, favorited: false, favoritesCount: post.favoritesCount };
    expect(post.favorited).toBe(false);
    expect((await saved()).articles).toEqual([]);

    try {
      const { article } = await reader.favorite(post.slug, true);
      expect(article).toMatchObject({ slug: post.slug, favorited: true, favoritesCount: post.favoritesCount + 1 });
      expect((await saved()).articles.map(a => a.slug)).toEqual([post.slug]);
    } finally {
      const { article } = await reader.favorite(post.slug, false);
      expect(article).toMatchObject(original);
    }
    expect((await saved()).articles).toEqual([]);
  });
});
