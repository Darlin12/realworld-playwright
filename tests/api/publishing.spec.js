const { newArticle } = require('../../src/data/builders');
const { test, expect } = require('../../fixtures/conduit');

// Keep generated account credentials out of uploaded traces.
test.use({ trace: 'off' });

test('@write author publishes, edits and removes an article', async ({ api, request }) => {
  const author = await api.register();
  const draft = newArticle();
  const { slug } = await author.publish(draft);
  const path = api.path(slug);
  try {
    expect((await author.read(path)).article).toMatchObject(draft);
    const update = await author.edit(slug, { body: 'Second revision' });
    expect(update.status()).toBe(200);
    expect((await author.read(path)).article).toMatchObject({ ...draft, body: 'Second revision' });
  } finally {
    expect((await author.remove(slug)).ok()).toBe(true);
  }
  expect((await request.get(path, { headers: author.headers })).status()).toBe(404);
});

test('@write invalid draft reports all required fields without creating an article', async ({ api, request }) => {
  const author = await api.register();
  const { user } = await author.read('user');
  const result = await request.post('articles', {
    headers: author.headers,
    data: { article: { title: '', description: '', body: '' } },
  });
  expect(result.status()).toBe(422);
  const { errors } = await result.json();
  for (const field of ['title', 'description', 'body']) {
    expect(errors[field], field).toContain("can't be blank");
  }
  expect((await author.articles({ author: user.username })).articles).toEqual([]);
});
