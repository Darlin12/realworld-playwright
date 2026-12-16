const { test, expect } = require('../../fixtures/conduit');
const { newArticle } = require('../../src/data/builders');

test.use({ trace: 'off' });

test('@write deleting a comment preserves the other comment and its author', async ({ api }) => {
  const writer = await api.register();
  const article = await writer.publish(newArticle());
  const path = writer.path(article.slug) + '/comments';
  try {
    const first = await writer.comment(article.slug, 'First observation');
    const second = await writer.comment(article.slug, 'Revisión de la API: ¿qué cambió?');
    expect(first.id).not.toBe(second.id);
    const before = await writer.read(path);
    expect(before.comments.map(c => c.id).sort()).toEqual([first.id, second.id].sort());

    const deletion = await writer.removeComment(article.slug, first.id);
    expect(deletion.status()).toBe(204);
    const after = await writer.read(path);
    expect(after.comments).toMatchObject([{
      id: second.id,
      body: 'Revisión de la API: ¿qué cambió?',
      author: { username: article.author.username },
    }]);
  } finally {
    expect((await writer.remove(article.slug)).ok()).toBe(true);
  }
});
