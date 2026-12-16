class ArticleListComponent {
  constructor(page) {
    this.page = page;
    this.previews = page.locator('a[href^="/article/"]');
    this.titles = this.previews.getByRole('heading');
    this.authors = page.locator('.article-preview a[href^="/profile/"]').filter({ hasText: /\S/ });
    this.empty = page.getByText('No articles are here... yet.', { exact: true });
    this.pagination = page.locator('.pagination');
  }
  
  goToPage(number) {
    return this.pagination.getByRole('button', { name: String(number), exact: true }).click();
  }

  async selectFilter(control, key, value) {
    const [response] = await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return response.request().method() === 'GET' &&
          url.pathname.endsWith('/articles') && url.searchParams.get(key) === value;
      }),
      control.click(),
    ]);
    return response;
  }
}

module.exports = { ArticleListComponent };
