import { expect, type Locator, type Page } from '@playwright/test';
import { LoginFormComponent } from '../components/LoginFormComponent';

export class LoginPage {
  readonly page: Page;
  readonly root: Locator;

  readonly form: LoginFormComponent;

  readonly passwordVisibilityButton: Locator;
  readonly loginError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator('app-login');

    this.form = new LoginFormComponent(this.root.getByTestId('login-form'));

    this.passwordVisibilityButton = this.form.root.locator('button[type="button"]');

    this.loginError = this.form.root.getByTestId('login-error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/auth/login');
  }

  async waitForLoginLoaded(): Promise<void> {
    await expect(this.form.root).toBeVisible();
    await expect(this.form.emailInput).toBeVisible();
    await expect(this.form.passwordInput).toBeVisible();
    await expect(this.form.loginButton).toBeVisible();
  }

  async togglePasswordVisibility(): Promise<void> {
    await this.passwordVisibilityButton.click();
  }
}
