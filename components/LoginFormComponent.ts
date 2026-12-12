import { type Locator } from '@playwright/test';

export class LoginFormComponent {
  readonly root: Locator;

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(root: Locator) {
    this.root = root;

    this.emailInput = root.getByTestId('email');
    this.passwordInput = root.getByTestId('password');
    this.loginButton = root.getByTestId('login-submit');
    this.registerLink = root.getByTestId('register-link');
    this.forgotPasswordLink = root.getByTestId('forgot-password-link');
  }

  async enterEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async fillCredentials(email: string, password: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
  }

  async submit(): Promise<void> {
    await this.loginButton.click();
  }

  async login(email: string, password: string): Promise<void> {
    await this.fillCredentials(email, password);
    await this.submit();
  }

  async goToRegistration(): Promise<void> {
    await this.registerLink.click();
  }

  async goToForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
  }
}
