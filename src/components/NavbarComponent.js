class NavbarComponent {
  constructor(page) {
    this.nav = page.locator('nav.navbar');
    this.signUp = this.nav.getByRole('link', { name: 'Sign up' });
    this.newArticle = this.nav.getByRole('link', { name: 'New Article' });
    this.settings = this.nav.getByRole('link', { name: 'Settings' });
  }

  profileLink(username) {
    return this.nav.getByRole('link', { name: username, exact: true });
  }

  openEditor() { return this.newArticle.click(); }
  openSettings() { return this.settings.click(); }
}

module.exports = { NavbarComponent };
