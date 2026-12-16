const { randomUUID } = require('node:crypto');
const { test, expect } = require('../../fixtures/conduit');

// Keep generated account credentials out of uploaded traces.
test.use({ trace: 'off' });

test('author publishes, edits and removes an article', async ({ api, request }) => {
  const author = await api.register();
  const draft = {
    title: 'Regression test ' + randomUUID(),
    description: 'Temporary article for the publishing workflow',
    body: 'First revision', tagList: ['testing'],
  };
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
