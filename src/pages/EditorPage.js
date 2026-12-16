class EditorPage {
  constructor(page) {
    this.page = page;
    this.title = page.getByPlaceholder('Article Title');
    this.description = page.getByPlaceholder("What's this article about?");
    this.body = page.getByPlaceholder('Write your article (in markdown)');
    this.tags = page.getByPlaceholder('Enter tags');
    this.submit = page.getByRole('button', { name: 'Publish Article' });
    this.errors = page.locator('.error-messages li');
  }

  async publish() {
    const [response] = await Promise.all([
      this.page.waitForResponse(r => r.request().method() === 'POST' &&
        new URL(r.url()).pathname.endsWith('/articles')),
      this.submit.click(),
    ]);
    return response;
  }

  async reviseBody(text) {
    await this.body.fill(text);
    await this.submit.click();
  }

  async fill(draft) {
    await this.title.fill(draft.title);
    await this.description.fill(draft.description);
    await this.body.fill(draft.body);
    for (const tag of draft.tagList) {
      await this.tags.fill(tag);
      await this.tags.press('Enter');
    }
  }
}

module.exports = { EditorPage };
