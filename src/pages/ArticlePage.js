class ArticlePage {
  constructor(page) {
    this.title = page.locator('.banner h1');
    this.signIn = page.locator('.article-page a[href="/login"]').first();
    this.comments = page.locator('.card-text');
  }
}

module.exports = { ArticlePage };
