class FeedPage {
  constructor(page) {
    this.page = page;
    this.previews = page.locator('a[href^="/article/"]');
    this.authors = page.locator('.article-preview a[href^="/profile/"]').filter({ hasText: /\S/ });
  }

  async open() {
    await this.page.goto('/');
    await this.previews.first().waitFor();
  }

  async openFirstArticle() {
    const link = this.previews.first();
    const title = await link.getByRole('heading').innerText();
    await link.click();
    return title;
  }

  async openFirstAuthor() {
    const author = this.authors.first();
    const username = await author.innerText();
    await author.click();
    return username;
  }
}

module.exports = { FeedPage };
