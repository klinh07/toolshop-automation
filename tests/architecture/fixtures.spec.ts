import { test, expect } from '../../fixtures/base.fixture';

test.describe('Custom fixture architecture validation', () => {
  test('should leave page creation lazy when custom fixtures are not requested', async ({
    browser,
    context,
  }) => {
    expect(context.browser()).toBe(browser);
    expect(context.pages()).toHaveLength(0);
    expect(await context.cookies()).toEqual([]);
  });

  test('should bind every fixture to the built-in page without navigation or login', async ({
    page,
    context,
    homePage,
    productDetailsPage,
    cartPage,
    loginPage,
    checkoutLoginPage,
    header,
    toast,
  }) => {
    for (const object of [
      homePage,
      productDetailsPage,
      cartPage,
      loginPage,
      checkoutLoginPage,
      header,
    ]) {
      expect(object.page).toBe(page);
    }

    expect(loginPage.form.root.page()).toBe(page);
    expect(checkoutLoginPage.form.root.page()).toBe(page);
    expect(toast.root.page()).toBe(page);
    expect(context.pages()).toEqual([page]);
    await expect(page).toHaveURL('about:blank');
    await expect(page.locator('body')).toBeEmpty();
    expect(await context.cookies()).toEqual([]);
  });

  // Controlled markup verifies fixture wiring independently of Toolshop availability.
  // The other architecture specs continue to validate real application behavior.
  test('should operate multiple page and standalone component fixtures on the same DOM', async ({
    page,
    homePage,
    productDetailsPage,
    cartPage,
    header,
    toast,
  }) => {
    await page.setContent(`
      <app-overview>
        <input data-test="search-query">
        <button data-test="search-submit" type="button">Search</button>
      </app-overview>
      <input data-test="quantity" value="1">
      <app-checkout>
        <aw-wizard-step steptitle="Cart">
          <table><tbody><tr>
            <td data-test="product-title">Combination Pliers</td>
            <td><input data-test="product-quantity" value="1"></td>
          </tr></tbody></table>
        </aw-wizard-step>
      </app-checkout>
      <a data-test="nav-cart" href="#cart">Cart</a>
      <app-toasts><div role="alert">Fixture notification</div></app-toasts>
    `);

    await homePage.searchProduct('pliers');
    await expect(page.getByTestId('search-query')).toHaveValue('pliers');

    await productDetailsPage.setQuantity(2);
    await expect(page.getByTestId('quantity')).toHaveValue('2');

    await cartPage.updateQuantity('Combination Pliers', 3);
    await expect(page.getByTestId('product-quantity')).toHaveValue('3');

    await toast.waitForMessage('Fixture notification');
    expect(await toast.getVisibleMessages()).toEqual(['Fixture notification']);

    await header.openCart();
    await expect(page).toHaveURL('about:blank#cart');
  });

  test('should keep login forms scoped to their owning page objects', async ({
    page,
    loginPage,
    checkoutLoginPage,
  }) => {
    await page.setContent(`
      <app-login><form data-test="login-form">
        <input data-test="email"><input data-test="password" type="password">
      </form></app-login>
      <app-checkout><aw-wizard-step steptitle="Sign in"><form>
        <input data-test="email"><input data-test="password" type="password">
      </form></aw-wizard-step></app-checkout>
    `);

    expect(loginPage.form).not.toBe(checkoutLoginPage.form);
    await loginPage.form.fillCredentials('login@example.test', 'LoginPassword');
    await expect(checkoutLoginPage.form.emailInput).toBeEmpty();
    await expect(checkoutLoginPage.form.passwordInput).toBeEmpty();

    await checkoutLoginPage.form.fillCredentials('checkout@example.test', 'CheckoutPassword');
    await expect(loginPage.form.emailInput).toHaveValue('login@example.test');
    await expect(loginPage.form.passwordInput).toHaveValue('LoginPassword');
    await expect(checkoutLoginPage.form.emailInput).toHaveValue('checkout@example.test');
    await expect(checkoutLoginPage.form.passwordInput).toHaveValue('CheckoutPassword');
  });

  test.describe('Parallel test isolation', () => {
    test.describe.configure({ mode: 'parallel' });

    // All cases use the same origin and storage keys so leaks fail regardless of order.
    for (let caseNumber = 1; caseNumber <= 4; caseNumber++) {
      test(`should keep DOM, cookies and local storage private in case ${caseNumber}`, async ({
        page,
        context,
        loginPage,
      }, testInfo) => {
        expect(loginPage.page).toBe(page);
        await expect(page).toHaveURL('about:blank');
        expect(await context.cookies()).toEqual([]);

        await page.route('http://fixtures.test/**', (route) =>
          route.fulfill({
            contentType: 'text/html',
            body: `<app-login><form data-test="login-form">
              <input data-test="email"><input data-test="password" type="password">
            </form></app-login>`,
          }),
        );
        await page.goto('http://fixtures.test/');

        await expect(loginPage.form.emailInput).toBeEmpty();
        await expect(loginPage.form.passwordInput).toBeEmpty();
        expect(await page.evaluate(() => localStorage.getItem('fixture-owner'))).toBeNull();

        const owner = `${caseNumber}-${testInfo.testId}-${testInfo.repeatEachIndex}`;
        await loginPage.form.fillCredentials(`case${caseNumber}@example.test`, owner);
        await context.addCookies([
          { name: 'fixture-owner', value: owner, url: 'http://fixtures.test/' },
        ]);
        await page.evaluate((value) => localStorage.setItem('fixture-owner', value), owner);

        await expect(loginPage.form.emailInput).toHaveValue(`case${caseNumber}@example.test`);
        await expect(loginPage.form.passwordInput).toHaveValue(owner);
        expect(await page.evaluate(() => localStorage.getItem('fixture-owner'))).toBe(owner);
        expect(await context.cookies('http://fixtures.test/')).toEqual([
          expect.objectContaining({ name: 'fixture-owner', value: owner }),
        ]);
      });
    }
  });
});
