import { expect, type Locator, type Page } from '@playwright/test';

export class ToastComponent {
  readonly root: Locator;
  readonly alerts: Locator;
  readonly errorAlerts: Locator;

  constructor(page: Page) {
    this.root = page.locator('app-toasts');

    this.alerts = this.root.getByRole('alert');

    this.errorAlerts = this.alerts.and(this.root.locator('.bg-danger'));
  }

  getMessage(message: string): Locator {
    return this.alerts
      .filter({
        has: this.root.page().getByText(message, {
          exact: true,
        }),
      })
      .or(
        this.alerts.and(
          this.root.page().getByText(message, {
            exact: true,
          }),
        ),
      );
  }

  async waitForMessage(message: string): Promise<void> {
    await expect(this.getMessage(message)).toBeVisible();
  }

  async waitForMessageToDisappear(message: string): Promise<void> {
    await expect(this.getMessage(message)).toBeHidden();
  }

  async waitForAllToastsToDisappear(): Promise<void> {
    await expect(this.alerts).toHaveCount(0);
  }

  async getVisibleMessages(): Promise<string[]> {
    return this.alerts.filter({ visible: true }).allTextContents();
  }
}
