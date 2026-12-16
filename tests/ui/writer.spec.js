const { test, expect } = require('../../fixtures/conduit');
const { newUser, newArticle } = require('../../src/data/builders');

// Registration and authenticated responses contain a session token.
test.use({ trace: 'off', screenshot: 'off' });

test('@write a writer corrects validation errors, publishes Markdown, revises and deletes the post',
  async ({ page, editor, article, register, navbar, settings, trackPost }) => {
    const user = newUser();
    const draft = newArticle();

    await test.step('Register a disposable writer and open the editor', async () => {
      await register.open();
      await register.signUp(user);
      await expect(navbar.profileLink(user.username)).toBeVisible();
      await navbar.openEditor();
    });

    await test.step('Show every field error without leaving the editor', async () => {
      const result = await editor.publish();
      expect(result.status()).toBe(422);
      await expect(page).toHaveURL('/editor');
      for (const field of ['title', 'description', 'body']) {
        await expect(editor.errors).toContainText([field + " can't be blank"]);
      }
    });

    await editor.fill(draft);
    const response = await editor.publish();
    expect(response.status()).toBe(201);
    const { article: created } = await response.json();
    expect(created.author.username).toBe(user.username);
    const post = await trackPost(response, created);

    await test.step('Match the saved post to its rendered Markdown and tag', async () => {
      expect(created).toMatchObject(draft);
      await expect(page).toHaveURL('/article/' + created.slug);
      await expect(article.title).toHaveText(draft.title);
      await expect(article.boldText).toHaveText('tested');
      await expect(article.tags).toHaveText(draft.tagList);
    });

    await test.step('Edit the body and verify the new version survives a reload', async () => {
      await article.openEditor();
      await expect(editor.body).toHaveValue(draft.body);
      await editor.reviseBody('The revised article.');
      await expect(article.content).toContainText('The revised article.');
      await article.reload();
      await expect(article.content).toContainText('The revised article.');
      await expect(article.boldText).toHaveCount(0);
    });

    await test.step('Remove the post and verify its absence through the API', async () => {
      const deletion = await article.deleteArticle(post.url);
      expect(deletion.status()).toBe(204);
      await expect(page).toHaveURL('/');
      expect(await post.readStatus()).toBe(404);
    });

    await test.step('Logging out removes the writer controls', async () => {
      await navbar.openSettings();
      await settings.logout();
      await expect(navbar.signUp).toBeVisible();
      await expect(navbar.newArticle).toHaveCount(0);
    });
  });
