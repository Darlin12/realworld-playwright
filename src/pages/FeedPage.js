const { ArticleListComponent } = require('../components/ArticleListComponent');

class FeedPage {
  constructor(page) {
    this.page = page;
    this.posts = new ArticleListComponent(page);
    this.tags = page.locator('.sidebar a[href^="/tag/"]');
    this.global = page.getByText('Global Feed', { exact: true });
  }

  openTag(tag) { return this.page.goto('/tag/' + encodeURIComponent(tag)); }
  showGlobalFeed() { return this.global.click(); }

  async selectFirstTag() {
    const link = this.tags.first();
    const tag = (await link.innerText()).trim();
    const response = await this.posts.selectFilter(link, 'tag', tag);
    return { tag, response };
  }

  async open() {
    await this.page.goto('/');
    await this.posts.previews.first().waitFor();
  }

  async openFirstArticle() {
    const link = this.posts.previews.first();
    const title = await link.getByRole('heading').innerText();
    await link.click();
    return title;
  }

  async openFirstAuthor() {
    const author = this.posts.authors.first();
    const username = await author.innerText();
    await author.click();
    return username;
  }
}

module.exports = { FeedPage };
