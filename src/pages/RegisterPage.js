class RegisterPage {
  constructor(page) {
    this.page = page;
    this.username = page.getByPlaceholder('Username');
    this.email = page.getByPlaceholder('Email');
    this.password = page.getByPlaceholder('Password');
    this.submit = page.getByRole('button', { name: 'Sign up' });
    this.login = page.getByRole('link', { name: 'Have an account?' });
  }

  open() { return this.page.goto('/register'); }
  enterUsername(value) { return this.username.fill(value); }
  enterEmail(value) { return this.email.fill(value); }
  enterPassword(value) { return this.password.fill(value); }
  openLogin() { return this.login.click(); }

  async signUp({ username, email, password }) {
    await this.enterUsername(username);
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.submit.click();
  }
}

module.exports = { RegisterPage };
