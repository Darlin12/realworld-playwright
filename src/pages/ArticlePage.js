class ArticlePage {
  constructor(page) {
    this.page = page;
    this.title = page.locator('.banner h1');
    this.signIn = page.locator('.article-page a[href="/login"]').first();
    this.content = page.locator('.article-content');
    this.boldText = this.content.locator('strong');
    this.tags = this.content.locator('.tag-list li');
    this.edit = page.locator('.banner').getByRole('link', { name: 'Edit Article' });
    this.remove = page.locator('.banner').getByRole('button', { name: 'Delete Article' });
    this.commentBox = page.getByPlaceholder('Write a comment...');
    this.post = page.getByRole('button', { name: 'Post Comment' });
    this.comments = page.locator('.card-text');
  }

  openLogin() { return this.signIn.click(); }
  openEditor() { return this.edit.click(); }
  reload() { return this.page.reload(); }

  waitForComments() {
    return this.page.waitForResponse(r => r.request().method() === 'GET' &&
      new URL(r.url()).pathname.endsWith('/comments'));
  }

  async deleteArticle(resource) {
    const [response] = await Promise.all([
      this.page.waitForResponse(r => r.url() === resource && r.request().method() === 'DELETE'),
      this.remove.click(),
    ]);
    return response;
  }
}

module.exports = { ArticlePage };
