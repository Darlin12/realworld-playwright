class FeedPage {
  constructor(page) {
    this.page = page;
    this.previews = page.locator('a[href^="/article/"]');
    this.tags = page.locator('.sidebar a[href^="/tag/"]');
    this.global = page.getByText('Global Feed', { exact: true });
    this.empty = page.getByText('No articles are here... yet.', { exact: true });
    this.titles = this.previews.getByRole('heading');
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
