import { test, expect } from '../../fixtures/base.fixture';

test.describe('LoginPage architecture validation', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.waitForLoginLoaded();
  });

  test('should display the login form', async ({ loginPage }) => {
    await expect(loginPage.form.emailInput).toBeEditable();
    await expect(loginPage.form.passwordInput).toBeEditable();

    await expect(loginPage.form.passwordInput).toHaveAttribute('type', 'password');

    await expect(loginPage.form.loginButton).toBeEnabled();
    await expect(loginPage.form.registerLink).toBeVisible();

    await expect(loginPage.form.forgotPasswordLink).toBeVisible();
  });

  test('should toggle password visibility', async ({ loginPage }) => {
    const samplePassword = 'SamplePassword123!';

    await loginPage.form.enterPassword(samplePassword);

    await loginPage.togglePasswordVisibility();

    await expect(loginPage.form.passwordInput).toHaveAttribute('type', 'text');

    await expect(loginPage.form.passwordInput).toHaveValue(samplePassword);

    await loginPage.togglePasswordVisibility();

    await expect(loginPage.form.passwordInput).toHaveAttribute('type', 'password');

    await expect(loginPage.form.passwordInput).toHaveValue(samplePassword);
  });

  test('should navigate to registration', async ({ page, loginPage }) => {
    await loginPage.form.goToRegistration();

    await expect(page).toHaveURL(/#\/auth\/register$/);

    await expect(
      page.getByRole('heading', {
        name: 'Customer registration',
        exact: true,
      }),
    ).toBeVisible();
  });

  test('should navigate to forgot password', async ({ page, loginPage }) => {
    await loginPage.form.goToForgotPassword();

    await expect(page).toHaveURL(/#\/auth\/forgot-password$/);

    await expect(
      page.getByRole('heading', {
        name: 'Forgot Password',
        exact: true,
      }),
    ).toBeVisible();
  });
});
