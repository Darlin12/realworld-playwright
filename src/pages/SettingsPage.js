class SettingsPage {
  constructor(page) {
    this.logoutButton = page.getByRole('button', { name: /logout/i });
  }

  logout() { return this.logoutButton.click(); }
}

module.exports = { SettingsPage };
