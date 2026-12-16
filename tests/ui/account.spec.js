const { test, expect } = require('../../fixtures/conduit');

for (const form of ['login', 'register']) {
  test(form + ' requires all fields and lets the visitor switch forms', async ({ page }) => {
    const registering = form === 'register';
    await page.goto('/' + form);
    const submit = page.getByRole('button', { name: registering ? 'Sign up' : 'Sign in' });
    await expect(submit).toBeDisabled();
    await page.getByPlaceholder('Email').fill('reader@example.com');
    await expect(submit).toBeDisabled();
    await page.getByPlaceholder('Password').fill('example-only');
    if (registering) {
      await expect(submit).toBeDisabled();
      await page.getByPlaceholder('Username').fill('reader');
    }
    await expect(submit).toBeEnabled();
    await page.getByRole('link', { name: registering ? 'Have an account?' : 'Need an account?' }).click();
    await expect(page).toHaveURL(registering ? '/login' : '/register');
    await expect(page.getByPlaceholder('Password')).toHaveValue('');
  });
}
