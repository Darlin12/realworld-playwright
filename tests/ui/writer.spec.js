const { test, expect } = require('../../fixtures/conduit');
const { newUser, newArticle } = require('../../src/data/builders');

// Registration and authenticated responses contain a session token.
test.use({ trace: 'off', screenshot: 'off' });

test('@write a writer corrects validation errors, publishes Markdown, revises and deletes the post',
  async ({ page, editor, article }) => {
    const user = newUser();
    const draft = newArticle();
    const signUp = page.getByRole('link', { name: 'Sign up' });
    const compose = page.getByRole('link', { name: 'New Article' });
    const publishResponse = () => page.waitForResponse(r =>
      r.request().method() === 'POST' && new URL(r.url()).pathname.endsWith('/articles'));

    await test.step('Register a disposable writer and open the editor', async () => {
      await page.goto('/register');
      await page.getByPlaceholder('Username').fill(user.username);
      await page.getByPlaceholder('Email').fill(user.email);
      await page.getByPlaceholder('Password').fill(user.password);
      await page.getByRole('button', { name: 'Sign up' }).click();
      await expect(page.getByRole('link', { name: user.username })).toBeVisible();
      await compose.click();
    });

    await test.step('Show every field error without leaving the editor', async () => {
      const result = publishResponse();
      await editor.submit.click();
      expect((await result).status()).toBe(422);
      await expect(page).toHaveURL('/editor');
      for (const field of ['title', 'description', 'body']) {
        await expect(editor.errors).toContainText([field + " can't be blank"]);
      }
    });

    await editor.fill(draft);
    const pending = publishResponse();
    await editor.submit.click();
    const response = await pending;
    expect(response.status()).toBe(201);
    const { article: created } = await response.json();
    expect(created.author.username).toBe(user.username);
    const resource = response.url() + '/' + encodeURIComponent(created.slug);
    const headers = { authorization: await response.request().headerValue('authorization') };
    let removed = false;
    try {
      await test.step('Match the saved post to its rendered Markdown and tag', async () => {
        expect(created).toMatchObject(draft);
        await expect(page).toHaveURL('/article/' + created.slug);
        await expect(article.title).toHaveText(draft.title);
        await expect(article.content.locator('strong')).toHaveText('tested');
        await expect(article.content.locator('.tag-list li')).toHaveText(draft.tagList);
      });

      await test.step('Edit the body and verify the new version survives a reload', async () => {
        await article.edit.click();
        await expect(editor.body).toHaveValue(draft.body);
        await editor.body.fill('The revised article.');
        await editor.submit.click();
        await expect(article.content).toContainText('The revised article.');
        await page.reload();
        await expect(article.content).toContainText('The revised article.');
        await expect(article.content.locator('strong')).toHaveCount(0);
      });

      await test.step('Remove the post and verify its absence through the API', async () => {
        const deletion = page.waitForResponse(r => r.url() === resource && r.request().method() === 'DELETE');
        await article.remove.click();
        expect((await deletion).status()).toBe(204);
        removed = true;
        await expect(page).toHaveURL('/');
        expect((await page.request.get(resource, { headers })).status()).toBe(404);
      });
    } finally {
      if (!removed) {
        const cleanup = await page.request.delete(resource, { headers });
        expect([200, 204, 404], 'Clean up the disposable article').toContain(cleanup.status());
      }
    }

    await test.step('Logging out removes the writer controls', async () => {
      await page.getByRole('link', { name: 'Settings' }).click();
      await page.getByRole('button', { name: /logout/i }).click();
      await expect(signUp).toBeVisible();
      await expect(compose).toHaveCount(0);
    });
  });
