const { test, expect } = require('../../fixtures/conduit');

test('login requires all fields and lets the visitor switch forms', async ({ page, login, register }) => {
  await login.open();
  await expect(login.submit).toBeDisabled();
  await login.enterEmail('reader@example.com');
  await expect(login.submit).toBeDisabled();
  await login.enterPassword('example-only');
  await expect(login.submit).toBeEnabled();

  await login.openRegistration();
  await expect(page).toHaveURL('/register');
  await expect(register.password).toHaveValue('');
});

test('register requires all fields and lets the visitor switch forms', async ({ page, login, register }) => {
  await register.open();
  await expect(register.submit).toBeDisabled();
  await register.enterEmail('reader@example.com');
  await expect(register.submit).toBeDisabled();
  await register.enterPassword('example-only');
  await expect(register.submit).toBeDisabled();
  await register.enterUsername('reader');
  await expect(register.submit).toBeEnabled();

  await register.openLogin();
  await expect(page).toHaveURL('/login');
  await expect(login.password).toHaveValue('');
});
