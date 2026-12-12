import { expect, type Locator, type Page } from '@playwright/test';
import { LoginFormComponent } from '../components/LoginFormComponent';

export class CheckoutLoginPage {
  readonly page: Page;
  readonly root: Locator;
  readonly signInStep: Locator;

  readonly form: LoginFormComponent;

  readonly customerLoginHeading: Locator;
  readonly emailRequiredError: Locator;
  readonly passwordRequiredError: Locator;
  readonly emailFormatError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator('app-checkout');

    this.signInStep = this.root.locator('aw-wizard-step[steptitle="Sign in"]');

    this.form = new LoginFormComponent(this.signInStep.locator('form'));

    this.customerLoginHeading = this.signInStep.getByRole('heading', {
      name: 'Customer login',
      exact: true,
    });

    this.emailRequiredError = this.form.root.getByText('Email is required.', { exact: true });

    this.passwordRequiredError = this.form.root.getByText('Password is required.', { exact: true });

    this.emailFormatError = this.form.root.getByText('Email format is invalid.', { exact: true });
  }

  async waitForLoginLoaded(): Promise<void> {
    await expect(this.signInStep).toBeVisible();
    await expect(this.customerLoginHeading).toBeVisible();
    await expect(this.form.root).toBeVisible();
  }
}
