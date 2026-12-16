const { ArticleListComponent } = require('../components/ArticleListComponent');

class ProfilePage {
  constructor(page) {
    this.heading = page.locator('.profile-page h4');
    this.posts = new ArticleListComponent(page);
    this.favorites = page.getByText('Favorited Posts', { exact: true });
    this.myPosts = page.getByText('My Posts', { exact: true });
  }

  showFavorites(username) {
    return this.posts.selectFilter(this.favorites, 'favorited', username);
  }

  showMyPosts() { return this.myPosts.click(); }
}

module.exports = { ProfilePage };
