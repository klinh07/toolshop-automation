import { test as base } from '@playwright/test';
import { HeaderComponent } from '../components/HeaderComponent';
import { ToastComponent } from '../components/ToastComponent';
import { CartPage } from '../pages/CartPage';
import { CheckoutLoginPage } from '../pages/CheckoutLoginPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';

type CustomFixtures = {
  homePage: HomePage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  checkoutLoginPage: CheckoutLoginPage;
  header: HeaderComponent;
  toast: ToastComponent;
};

// Playwright creates these lazily, once per test, using that test's built-in page.
// Login forms remain owned and scoped by their respective Page Objects.
export const test = base.extend<CustomFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productDetailsPage: async ({ page }, use) => {
    await use(new ProductDetailsPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  checkoutLoginPage: async ({ page }, use) => {
    await use(new CheckoutLoginPage(page));
  },
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
  toast: async ({ page }, use) => {
    await use(new ToastComponent(page));
  },
});

export { expect } from '@playwright/test';
