class ArticlePage {
  constructor(page) {
    this.title = page.locator('.banner h1');
    this.signIn = page.locator('.article-page a[href="/login"]').first();
    this.content = page.locator('.article-content');
    this.edit = page.locator('.banner').getByRole('link', { name: 'Edit Article' });
    this.remove = page.locator('.banner').getByRole('button', { name: 'Delete Article' });
    this.commentBox = page.getByPlaceholder('Write a comment...');
    this.post = page.getByRole('button', { name: 'Post Comment' });
    this.comments = page.locator('.card-text');
  }
}

module.exports = { ArticlePage };
