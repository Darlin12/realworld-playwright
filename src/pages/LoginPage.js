class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByPlaceholder('Email');
    this.password = page.getByPlaceholder('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
    this.registration = page.getByRole('link', { name: 'Need an account?' });
  }

  open() { return this.page.goto('/login'); }
  enterEmail(value) { return this.email.fill(value); }
  enterPassword(value) { return this.password.fill(value); }
  openRegistration() { return this.registration.click(); }
}

module.exports = { LoginPage };
