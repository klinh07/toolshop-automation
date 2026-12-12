import { expect, type Locator, type Page } from '@playwright/test';

export class HeaderComponent {
  readonly page: Page;

  readonly homeLink: Locator;
  readonly categoriesLink: Locator;
  readonly contactLink: Locator;
  readonly signInLink: Locator;
  readonly cartLink: Locator;
  readonly cartQuantity: Locator;
  readonly mobileMenuToggle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.homeLink = page.getByTestId('nav-home');
    this.categoriesLink = page.getByTestId('nav-categories');
    this.contactLink = page.getByTestId('nav-contact');
    this.signInLink = page.getByTestId('nav-sign-in');
    this.cartLink = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');

    this.mobileMenuToggle = page.getByRole('button', {
      name: 'Toggle navigation',
      exact: true,
    });
  }

  async expandMobileMenu(): Promise<void> {
    if (await this.mobileMenuToggle.isVisible()) {
      const expanded = await this.mobileMenuToggle.getAttribute('aria-expanded');

      if (expanded !== 'true') {
        await this.mobileMenuToggle.click();
      }

      await expect(this.mobileMenuToggle).toHaveAttribute('aria-expanded', 'true');
    }
  }

  private async clickNavigationLink(link: Locator): Promise<void> {
    await this.expandMobileMenu();
    await expect(link).toBeVisible();
    await link.click();
  }

  async openHome(): Promise<void> {
    await this.clickNavigationLink(this.homeLink);
  }

  async openCategories(): Promise<void> {
    await this.clickNavigationLink(this.categoriesLink);
  }

  async openContact(): Promise<void> {
    await this.clickNavigationLink(this.contactLink);
  }

  async openSignIn(): Promise<void> {
    await this.clickNavigationLink(this.signInLink);
  }

  async openCart(): Promise<void> {
    await this.clickNavigationLink(this.cartLink);
  }

  async getCartQuantity(): Promise<number> {
    await this.expandMobileMenu();
    await expect(this.cartQuantity).toBeVisible();

    const quantity = (await this.cartQuantity.innerText()).trim();

    if (!/^\d+$/.test(quantity)) {
      throw new Error(`Invalid cart quantity: ${quantity}`);
    }

    return Number(quantity);
  }
}
